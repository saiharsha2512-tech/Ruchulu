import crypto from 'node:crypto';
import Razorpay from 'razorpay';
import { Router } from 'express';
import { getDbMode } from '../config/db.js';
import { getConfig } from '../config/env.js';
import { Dish } from '../models/Dish.js';
import { Order } from '../models/Order.js';
import { memoryStore } from '../data/memoryStore.js';
import { optionalCustomer, requireAdmin } from '../middleware/auth.js';
import { trackingLimiter } from '../middleware/security.js';
import {
  cleanString,
  generateOrderNumber,
  generateTrackingToken,
  isValidEmail,
  isValidPhone,
  publicTrackingPayload,
  safeEqualHex,
  sha256,
} from '../utils/validation.js';

const router = Router();

function getRazorpayClient() {
  const cfg = getConfig();
  if (!cfg.razorpay.configured) return null;
  return new Razorpay({
    key_id: cfg.razorpay.keyId,
    key_secret: cfg.razorpay.keySecret,
  });
}

// Public order tracking — requires BOTH orderNumber AND cryptographic trackingToken, returns minimal payload
router.get('/track/:orderNumber', trackingLimiter, async (req, res) => {
  try {
    const code = cleanString(req.params.orderNumber, 32).toUpperCase();
    const token = cleanString(req.query?.token, 128);
    if (!code || !token) {
      return res.status(400).json({
        error: 'Both order number and secure tracking token are required.',
      });
    }

    const tokenHash = sha256(token);
    const mode = getDbMode();
    const order =
      mode === 'mongodb'
        ? await Order.findOne({ orderNumber: code }).select('+trackingTokenHash').lean()
        : memoryStore.orders.find((o) => o.orderNumber.toUpperCase() === code);

    if (!order || !safeEqualHex(order.trackingTokenHash, tokenHash)) {
      return res.status(404).json({ error: 'Order not found or invalid tracking token.' });
    }

    return res.json({ mode, order: publicTrackingPayload(order) });
  } catch {
    return res.status(500).json({ error: 'Failed to look up order status.' });
  }
});

// Admin-only full order list
router.get('/', requireAdmin, async (_req, res) => {
  try {
    const mode = getDbMode();
    if (mode === 'mongodb') {
      const orders = await Order.find().sort({ createdAt: -1 }).lean();
      return res.json({ mode, orders });
    }
    const safe = memoryStore.orders.map(({ trackingTokenHash: _t, ...rest }) => rest);
    return res.json({ mode, orders: safe });
  } catch {
    return res.status(500).json({ error: 'Failed to fetch orders.' });
  }
});

// Create order — ALWAYS calculates authoritative prices server-side from catalogue
router.post('/', optionalCustomer, async (req, res) => {
  try {
    const customerName = cleanString(req.body?.customerName, 100);
    const phone = cleanString(req.body?.phone, 24);
    const email = cleanString(req.body?.email, 160).toLowerCase();
    const orderType = req.body?.orderType === 'pickup' ? 'pickup' : 'delivery';
    const address = cleanString(req.body?.address, 500);
    const notes = cleanString(req.body?.notes, 400);
    const items = req.body?.items;

    if (!customerName || customerName.length < 2 || !isValidPhone(phone) || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Valid name, phone number, and at least one dish are required.' });
    }
    if (email && !isValidEmail(email)) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }
    if (orderType === 'delivery' && address.length < 6) {
      return res.status(400).json({ error: 'A complete delivery address is required for delivery orders.' });
    }

    const mode = getDbMode();
    const catalogue = mode === 'mongodb' ? await Dish.find().lean() : memoryStore.dishes;

    const validatedItems = [];
    for (const entry of items.slice(0, 30)) {
      const dish = catalogue.find(
        (d) =>
          String(d._id) === String(entry.dishId) ||
          d.slug === entry.slug ||
          d.slug === entry.dishId
      );
      if (!dish) {
        return res.status(400).json({ error: `Dish not found in catalogue: ${cleanString(entry.name || entry.dishId, 60)}` });
      }
      if (!dish.available) {
        return res.status(400).json({ error: `${dish.name} is currently sold out.` });
      }
      const quantity = Math.max(1, Math.min(25, Math.floor(Number(entry.quantity || 1))));
      // Authoritative price strictly from database/catalogue — NEVER trust req.body.price or req.body.total!
      validatedItems.push({
        dishId: String(dish._id),
        slug: dish.slug,
        name: dish.name,
        price: Number(dish.price),
        quantity,
        isVeg: Boolean(dish.isVeg),
      });
    }

    const subtotal = validatedItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const tax = Math.round(subtotal * 0.05);
    const deliveryFee = orderType === 'delivery' && subtotal < 800 ? 60 : 0;
    const total = subtotal + tax + deliveryFee;

    const orderNumber = generateOrderNumber();
    const trackingToken = generateTrackingToken();
    const trackingTokenHash = sha256(trackingToken);

    const cfg = getConfig();
    const rawMethod = req.body?.paymentMethod;
    const paymentMethod = ['pay_at_restaurant', 'cod', 'razorpay'].includes(rawMethod)
      ? rawMethod
      : 'pay_at_restaurant';

    let paymentStatus = 'unpaid';
    if (paymentMethod === 'razorpay') {
      paymentStatus = cfg.razorpay.configured ? 'pending_gateway' : 'unavailable_test_mode';
    }

    const nowIso = new Date().toISOString();
    const payload = {
      orderNumber,
      trackingTokenHash,
      customerId: req.customer?.sub || null,
      customerName,
      phone,
      email,
      orderType,
      address: orderType === 'delivery' ? address : '',
      notes,
      items: validatedItems,
      subtotal,
      tax,
      deliveryFee,
      total,
      status: 'pending',
      statusHistory: [{ status: 'pending', note: 'Order received by server', at: nowIso }],
      paymentMethod,
      paymentStatus,
      razorpayOrderId: '',
      razorpayPaymentId: '',
      razorpaySignatureVerified: false,
      processedWebhookEventIds: [],
      cancelledAt: null,
      isTestOrder: mode !== 'mongodb' || !cfg.razorpay.configured,
    };

    let saved;
    if (mode === 'mongodb') {
      const created = await Order.create(payload);
      saved = await Order.findById(created._id).lean();
    } else {
      const mem = { _id: memoryStore.makeId('order'), ...payload, createdAt: nowIso };
      memoryStore.orders.unshift(mem);
      const { trackingTokenHash: _t, ...safe } = mem;
      saved = safe;
    }

    return res.status(201).json({
      mode,
      order: saved,
      trackingToken, // Returned ONCE to the customer who placed the order
      razorpayConfigured: cfg.razorpay.configured,
      paymentNotice:
        paymentMethod === 'razorpay'
          ? cfg.razorpay.configured
            ? 'Complete payment via Razorpay checkout to verify your order.'
            : 'Razorpay credentials are not configured — order saved in test/unavailable payment mode. No card was charged.'
          : 'No online payment was charged.',
    });
  } catch {
    return res.status(400).json({ error: 'Failed to place order.' });
  }
});

// Create Razorpay order on the server (uses authoritative DB order total!)
router.post('/razorpay/create', optionalCustomer, async (req, res) => {
  try {
    const cfg = getConfig();
    const rzp = getRazorpayClient();
    if (!rzp) {
      return res.status(503).json({
        error: 'Razorpay is not configured on this server. Running in test/unavailable mode.',
        razorpayConfigured: false,
      });
    }

    const orderNumber = cleanString(req.body?.orderNumber, 32).toUpperCase();
    const trackingToken = cleanString(req.body?.trackingToken, 128);
    const mode = getDbMode();
    const order =
      mode === 'mongodb'
        ? await Order.findOne({ orderNumber }).select('+trackingTokenHash')
        : memoryStore.orders.find((o) => o.orderNumber.toUpperCase() === orderNumber);

    if (!order) return res.status(404).json({ error: 'Order not found.' });
    const isOwner = req.customer?.sub && order.customerId === req.customer.sub;
    const hasToken = trackingToken && safeEqualHex(order.trackingTokenHash, sha256(trackingToken));
    if (!isOwner && !hasToken) {
      return res.status(403).json({ error: 'Order ownership verification failed.' });
    }
    if (order.paymentStatus === 'paid') {
      return res.status(400).json({ error: 'Order is already paid.' });
    }

    const rzpOrder = await rzp.orders.create({
      amount: Math.round(Number(order.total) * 100), // paise
      currency: 'INR',
      receipt: order.orderNumber,
      notes: { orderNumber: order.orderNumber },
    });

    order.razorpayOrderId = rzpOrder.id;
    order.paymentStatus = 'pending_gateway';
    if (mode === 'mongodb') await order.save();

    return res.json({
      keyId: cfg.razorpay.keyId, // Public key ID only — NEVER expose keySecret!
      razorpayOrderId: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
      orderNumber: order.orderNumber,
    });
  } catch {
    return res.status(500).json({ error: 'Failed to initialize Razorpay payment.' });
  }
});

// Verify Razorpay payment signature strictly server-side using HMAC-SHA256
router.post('/razorpay/verify', optionalCustomer, async (req, res) => {
  try {
    const cfg = getConfig();
    if (!cfg.razorpay.configured) {
      return res.status(503).json({ error: 'Razorpay is not configured on this server.' });
    }

    const orderNumber = cleanString(req.body?.orderNumber, 32).toUpperCase();
    const razorpayOrderId = cleanString(req.body?.razorpay_order_id, 128);
    const razorpayPaymentId = cleanString(req.body?.razorpay_payment_id, 128);
    const razorpaySignature = cleanString(req.body?.razorpay_signature, 256);

    if (!orderNumber || !razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return res.status(400).json({ error: 'Missing payment verification parameters.' });
    }

    const expected = crypto
      .createHmac('sha256', cfg.razorpay.keySecret)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest('hex');

    if (!safeEqualHex(expected, razorpaySignature)) {
      return res.status(400).json({ error: 'Invalid payment signature. Order was NOT marked paid.' });
    }

    const mode = getDbMode();
    const order =
      mode === 'mongodb'
        ? await Order.findOne({ orderNumber, razorpayOrderId })
        : memoryStore.orders.find(
            (o) => o.orderNumber.toUpperCase() === orderNumber && o.razorpayOrderId === razorpayOrderId
          );

    if (!order) return res.status(404).json({ error: 'Matching order not found.' });

    // Authoritatively verify payment amount, currency, order ID, and status with Razorpay API
    const rzp = getRazorpayClient();
    const payment = await rzp.payments.fetch(razorpayPaymentId);
    const expectedAmountPaise = Math.round(Number(order.total) * 100);
    if (
      !payment ||
      payment.order_id !== razorpayOrderId ||
      Number(payment.amount) !== expectedAmountPaise ||
      String(payment.currency || '').toUpperCase() !== 'INR' ||
      !['captured', 'authorized'].includes(String(payment.status || '').toLowerCase())
    ) {
      return res.status(400).json({
        error: 'Payment verification mismatch (status, amount, currency, or order ID). Order was NOT marked paid.',
      });
    }

    order.paymentStatus = 'paid';
    order.razorpayPaymentId = razorpayPaymentId;
    order.razorpaySignatureVerified = true;
    order.isTestOrder = false;
    if (order.status === 'pending') {
      order.status = 'confirmed';
      order.statusHistory.push({
        status: 'confirmed',
        note: 'Payment verified via Razorpay',
        at: new Date().toISOString(),
      });
    }
    if (mode === 'mongodb') await order.save();

    return res.json({ ok: true, paymentStatus: 'paid', orderNumber: order.orderNumber });
  } catch {
    return res.status(500).json({ error: 'Payment verification failed.' });
  }
});

// Razorpay Webhook with HMAC verification & duplicate event protection
router.post('/razorpay/webhook', async (req, res) => {
  try {
    const cfg = getConfig();
    if (!cfg.razorpay.webhookSecret) {
      return res.status(503).json({ error: 'Webhook secret not configured.' });
    }

    const sig = String(req.headers['x-razorpay-signature'] || '');
    const rawBody = req.rawBody;
    if (!rawBody || !sig) {
      return res.status(400).json({ error: 'Missing webhook signature or payload.' });
    }

    const expected = crypto
      .createHmac('sha256', cfg.razorpay.webhookSecret)
      .update(rawBody)
      .digest('hex');

    if (!safeEqualHex(expected, sig)) {
      return res.status(400).json({ error: 'Invalid webhook signature.' });
    }

    const eventId = cleanString(req.headers['x-razorpay-event-id'] || '', 128);
    const event = req.body?.event;
    const entity = req.body?.payload?.payment?.entity;
    const rzpOrderId = cleanString(entity?.order_id || '', 128);

    if (!rzpOrderId) return res.json({ ok: true, ignored: true });

    const mode = getDbMode();
    const order =
      mode === 'mongodb'
        ? await Order.findOne({ razorpayOrderId: rzpOrderId })
        : memoryStore.orders.find((o) => o.razorpayOrderId === rzpOrderId);

    if (!order) return res.json({ ok: true, ignored: true });

    // Idempotency guard against duplicate webhooks
    if (eventId && order.processedWebhookEventIds.includes(eventId)) {
      return res.json({ ok: true, duplicate: true });
    }
    if (eventId) order.processedWebhookEventIds.push(eventId);

    if (event === 'payment.captured') {
      const expectedAmountPaise = Math.round(Number(order.total) * 100);
      const amountMatches = Number(entity?.amount) === expectedAmountPaise;
      const currencyMatches = String(entity?.currency || '').toUpperCase() === 'INR';
      if (!amountMatches || !currencyMatches) {
        return res.status(400).json({ error: 'Webhook payment amount or currency mismatch.' });
      }
      order.paymentStatus = 'paid';
      order.razorpayPaymentId = cleanString(entity?.id || '', 128);
      order.razorpaySignatureVerified = true;
      order.statusHistory.push({
        status: order.status,
        note: 'Payment captured webhook confirmed',
        at: new Date().toISOString(),
      });
    } else if (event === 'payment.failed') {
      if (order.paymentStatus !== 'paid') {
        order.paymentStatus = 'failed';
      }
    }

    if (mode === 'mongodb') await order.save();
    return res.json({ ok: true });
  } catch {
    return res.status(500).json({ error: 'Webhook handling failed.' });
  }
});

// Cancellation rule: customer/token holder or admin can cancel pending/confirmed orders
router.post('/:id/cancel', optionalCustomer, async (req, res) => {
  try {
    const id = req.params.id;
    const trackingToken = cleanString(req.body?.trackingToken, 128);
    const mode = getDbMode();
    const order =
      mode === 'mongodb'
        ? await Order.findOne({
            $or: [{ orderNumber: id.toUpperCase() }, ...(id.match(/^[a-f0-9]{24}$/i) ? [{ _id: id }] : [])],
          }).select('+trackingTokenHash')
        : memoryStore.orders.find((o) => o._id === id || o.orderNumber.toUpperCase() === id.toUpperCase());

    if (!order) return res.status(404).json({ error: 'Order not found.' });

    const isOwner = req.customer?.sub && order.customerId === req.customer.sub;
    const hasToken = trackingToken && safeEqualHex(order.trackingTokenHash, sha256(trackingToken));
    if (!isOwner && !hasToken) {
      return res.status(403).json({ error: 'You are not authorized to cancel this order.' });
    }
    if (!['pending', 'confirmed'].includes(order.status)) {
      return res.status(400).json({
        error: `Orders in "${order.status}" status can no longer be cancelled online.`,
      });
    }

    order.status = 'cancelled';
    order.cancelledAt = new Date().toISOString();
    order.statusHistory.push({
      status: 'cancelled',
      note: 'Cancelled by customer',
      at: new Date().toISOString(),
    });
    if (mode === 'mongodb') await order.save();

    return res.json({ ok: true, status: 'cancelled', orderNumber: order.orderNumber });
  } catch {
    return res.status(400).json({ error: 'Could not cancel order.' });
  }
});

// Admin-only order status transition
router.patch('/:id', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const status = req.body?.status;
    const note = cleanString(req.body?.note || `Updated to ${status}`, 200);
    const valid = ['pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled'];
    if (!valid.includes(status)) {
      return res.status(400).json({ error: 'Invalid order status.' });
    }

    const mode = getDbMode();
    if (mode === 'mongodb') {
      const order = await Order.findById(id);
      if (!order) return res.status(404).json({ error: 'Order not found.' });
      order.status = status;
      order.statusHistory.push({ status, note, at: new Date() });
      await order.save();
      return res.json({ mode, order });
    }

    const idx = memoryStore.orders.findIndex((o) => o._id === id || o.orderNumber === id);
    if (idx === -1) return res.status(404).json({ error: 'Order not found.' });
    memoryStore.orders[idx].status = status;
    memoryStore.orders[idx].statusHistory.push({ status, note, at: new Date().toISOString() });
    const { trackingTokenHash: _t, ...safe } = memoryStore.orders[idx];
    return res.json({ mode, order: safe });
  } catch {
    return res.status(400).json({ error: 'Failed to update order status.' });
  }
});

export default router;
