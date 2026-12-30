import { Router } from 'express';
import { getDbMode } from '../config/db.js';
import { Dish } from '../models/Dish.js';
import { Order } from '../models/Order.js';
import { memoryStore } from '../data/memoryStore.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();

// Public order status lookup by order number (e.g. RCH-1001)
router.get('/track/:orderNumber', async (req, res) => {
  try {
    const code = String(req.params.orderNumber || '').trim().toUpperCase();
    const mode = getDbMode();
    const order =
      mode === 'mongodb'
        ? await Order.findOne({ orderNumber: code }).lean()
        : memoryStore.orders.find((o) => o.orderNumber.toUpperCase() === code);
    if (!order) {
      return res.status(404).json({ error: `No order found matching "${code}".` });
    }
    return res.json({ mode, order });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to look up order status' });
  }
});

router.get('/', requireAdmin, async (_req, res) => {
  try {
    const mode = getDbMode();
    if (mode === 'mongodb') {
      const orders = await Order.find().sort({ createdAt: -1 }).lean();
      return res.json({ mode, orders });
    }
    return res.json({ mode, orders: memoryStore.orders });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch orders', details: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { customerName, phone, email, orderType, address, notes, items, paymentMethod } = req.body;
    if (!customerName || !phone || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Customer name, phone, and at least one cart item are required.' });
    }
    if (orderType === 'delivery' && !String(address || '').trim()) {
      return res.status(400).json({ error: 'Delivery address is required for delivery orders.' });
    }

    const mode = getDbMode();
    const catalogue =
      mode === 'mongodb' ? await Dish.find().lean() : memoryStore.dishes;

    const validatedItems = [];
    for (const entry of items) {
      const dish = catalogue.find(
        (d) => String(d._id) === String(entry.dishId) || d.slug === entry.slug || d.slug === entry.dishId
      );
      if (!dish) {
        return res.status(400).json({ error: `Dish not found in catalogue: ${entry.name || entry.dishId}` });
      }
      const quantity = Math.max(1, Math.min(25, Number(entry.quantity || 1)));
      validatedItems.push({
        dishId: String(dish._id),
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
    const orderNumber = `RCH-${Math.floor(1000 + Math.random() * 9000)}`;

    const allowedPayment = ['pay_at_restaurant', 'cod', 'razorpay_pending'];
    const safePayment = allowedPayment.includes(paymentMethod) ? paymentMethod : 'pay_at_restaurant';

    const payload = {
      orderNumber,
      customerName: String(customerName).trim(),
      phone: String(phone).trim(),
      email: String(email || '').trim(),
      orderType: orderType === 'pickup' ? 'pickup' : 'delivery',
      address: String(address || '').trim(),
      notes: String(notes || '').trim(),
      items: validatedItems,
      subtotal,
      tax,
      deliveryFee,
      total,
      status: 'pending',
      paymentMethod: safePayment,
      paymentStatus: safePayment === 'razorpay_pending' ? 'pending_gateway' : 'unpaid',
      razorpayOrderId: '',
      isTestOrder: mode !== 'mongodb' || !process.env.RAZORPAY_KEY_ID,
    };

    if (mode === 'mongodb') {
      const order = await Order.create(payload);
      return res.status(201).json({
        mode,
        order,
        paymentNotice:
          safePayment === 'razorpay_pending'
            ? 'Razorpay gateway is not yet configured. Order saved as pending payment.'
            : 'Order recorded in database. No online payment was charged.',
      });
    }

    const newOrder = {
      _id: memoryStore.makeId('order'),
      ...payload,
      createdAt: new Date().toISOString(),
    };
    memoryStore.orders.unshift(newOrder);
    return res.status(201).json({
      mode,
      order: newOrder,
      paymentNotice:
        'Test mode: order recorded in temporary server memory (no MongoDB connection or live payment charged).',
    });
  } catch (err) {
    return res.status(400).json({ error: 'Failed to place order', details: err.message });
  }
});

router.patch('/:id', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const valid = ['pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled'];
    if (!valid.includes(status)) {
      return res.status(400).json({ error: 'Invalid order status' });
    }
    const mode = getDbMode();
    if (mode === 'mongodb') {
      const order = await Order.findByIdAndUpdate(id, { status }, { new: true }).lean();
      if (!order) return res.status(404).json({ error: 'Order not found' });
      return res.json({ mode, order });
    }
    const idx = memoryStore.orders.findIndex((o) => o._id === id || o.orderNumber === id);
    if (idx === -1) return res.status(404).json({ error: 'Order not found' });
    memoryStore.orders[idx] = { ...memoryStore.orders[idx], status };
    return res.json({ mode, order: memoryStore.orders[idx] });
  } catch (err) {
    return res.status(400).json({ error: 'Failed to update order status', details: err.message });
  }
});

export default router;
