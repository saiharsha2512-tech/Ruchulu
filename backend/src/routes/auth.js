import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { getDbMode } from '../config/db.js';
import { getConfig } from '../config/env.js';
import { Customer } from '../models/Customer.js';
import { Order } from '../models/Order.js';
import { Reservation } from '../models/Reservation.js';
import { memoryStore } from '../data/memoryStore.js';
import {
  clearCustomerCookie,
  requireCustomer,
  setCustomerCookie,
} from '../middleware/auth.js';
import { authLimiter } from '../middleware/security.js';
import {
  cleanString,
  isValidEmail,
  isValidPhone,
  publicCustomer,
  safeEqualHex,
  sha256,
  validateStrongPassword,
} from '../utils/validation.js';
import { sendPasswordResetEmail } from '../utils/mailer.js';

const router = Router();

router.post('/register', authLimiter, async (req, res) => {
  try {
    const name = cleanString(req.body?.name, 100);
    const email = cleanString(req.body?.email, 160).toLowerCase();
    const phone = cleanString(req.body?.phone, 24);
    const password = String(req.body?.password || '');
    const confirmPassword = String(req.body?.confirmPassword || '');
    const termsAccepted = Boolean(req.body?.termsAccepted);

    if (!name || name.length < 2) {
      return res.status(400).json({ error: 'Please enter your full name.' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (!isValidPhone(phone)) {
      return res.status(400).json({ error: 'Please enter a valid phone number.' });
    }
    const pwdErr = validateStrongPassword(password);
    if (pwdErr) {
      return res.status(400).json({ error: pwdErr });
    }
    if (password !== confirmPassword) {
      return res.status(400).json({ error: 'Passwords do not match.' });
    }
    if (!termsAccepted) {
      return res.status(400).json({ error: 'Please accept the Terms and Conditions.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const mode = getDbMode();

    if (mode === 'mongodb') {
      const existing = await Customer.findOne({ email }).lean();
      if (existing) {
        return res.status(409).json({ error: 'An account with this email already exists.' });
      }
      const customer = await Customer.create({
        name,
        email,
        phone,
        passwordHash,
        role: 'customer',
        termsAcceptedAt: new Date(),
      });
      setCustomerCookie(res, customer, false);
      return res.status(201).json({ mode, customer: publicCustomer(customer) });
    }

    const existing = memoryStore.customers.find((c) => c.email === email);
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }
    const customer = {
      _id: memoryStore.makeId('cust'),
      name,
      email,
      phone,
      passwordHash,
      role: 'customer',
      savedAddress: '',
      termsAcceptedAt: new Date().toISOString(),
      passwordResetTokenHash: null,
      passwordResetExpiresAt: null,
      createdAt: new Date().toISOString(),
    };
    memoryStore.customers.unshift(customer);
    setCustomerCookie(res, customer, false);
    return res.status(201).json({ mode, customer: publicCustomer(customer) });
  } catch (err) {
    if (err?.code === 11000) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }
    return res.status(500).json({ error: 'Could not create account.' });
  }
});

router.post('/login', authLimiter, async (req, res) => {
  try {
    const email = cleanString(req.body?.email, 160).toLowerCase();
    const password = String(req.body?.password || '');
    const rememberMe = Boolean(req.body?.rememberMe);

    if (!isValidEmail(email) || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const mode = getDbMode();
    let customer = null;
    if (mode === 'mongodb') {
      customer = await Customer.findOne({ email }).select('+passwordHash').lean();
    } else {
      customer = memoryStore.customers.find((c) => c.email === email) || null;
    }

    if (!customer || !customer.passwordHash) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const match = await bcrypt.compare(password, customer.passwordHash);
    if (!match) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    setCustomerCookie(res, customer, rememberMe);
    return res.json({ mode, customer: publicCustomer(customer) });
  } catch {
    return res.status(500).json({ error: 'Could not complete sign in.' });
  }
});

router.post('/logout', (_req, res) => {
  clearCustomerCookie(res);
  return res.json({ ok: true });
});

router.get('/me', requireCustomer, async (req, res) => {
  try {
    const mode = getDbMode();
    const customer =
      mode === 'mongodb'
        ? await Customer.findById(req.customer.sub).lean()
        : memoryStore.customers.find((c) => c._id === req.customer.sub);

    if (!customer) {
      clearCustomerCookie(res);
      return res.status(401).json({ error: 'Account session is no longer valid.' });
    }
    return res.json({ mode, customer: publicCustomer(customer) });
  } catch {
    return res.status(500).json({ error: 'Could not load profile.' });
  }
});

router.patch('/me', requireCustomer, async (req, res) => {
  try {
    const updates = {};
    if (req.body?.name !== undefined) {
      const name = cleanString(req.body.name, 100);
      if (name.length < 2) return res.status(400).json({ error: 'Name is too short.' });
      updates.name = name;
    }
    if (req.body?.phone !== undefined) {
      const phone = cleanString(req.body.phone, 24);
      if (!isValidPhone(phone)) return res.status(400).json({ error: 'Invalid phone number.' });
      updates.phone = phone;
    }
    if (req.body?.savedAddress !== undefined) {
      updates.savedAddress = cleanString(req.body.savedAddress, 500);
    }

    const mode = getDbMode();
    if (mode === 'mongodb') {
      const customer = await Customer.findByIdAndUpdate(req.customer.sub, updates, {
        new: true,
        runValidators: true,
      }).lean();
      if (!customer) return res.status(404).json({ error: 'Account not found.' });
      return res.json({ mode, customer: publicCustomer(customer) });
    }
    const idx = memoryStore.customers.findIndex((c) => c._id === req.customer.sub);
    if (idx === -1) return res.status(404).json({ error: 'Account not found.' });
    memoryStore.customers[idx] = { ...memoryStore.customers[idx], ...updates };
    return res.json({ mode, customer: publicCustomer(memoryStore.customers[idx]) });
  } catch {
    return res.status(400).json({ error: 'Could not update profile.' });
  }
});

router.post('/forgot-password', authLimiter, async (req, res) => {
  try {
    const email = cleanString(req.body?.email, 160).toLowerCase();
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    const cfg = getConfig();
    const mode = getDbMode();
    const rawToken = crypto.randomBytes(24).toString('base64url');
    const tokenHash = sha256(rawToken);
    const expiresAt = new Date(Date.now() + 1000 * 60 * 30); // 30 minutes
    let found = false;

    if (mode === 'mongodb') {
      const doc = await Customer.findOneAndUpdate(
        { email },
        { passwordResetTokenHash: tokenHash, passwordResetExpiresAt: expiresAt }
      );
      found = Boolean(doc);
    } else {
      const cust = memoryStore.customers.find((c) => c.email === email);
      if (cust) {
        cust.passwordResetTokenHash = tokenHash;
        cust.passwordResetExpiresAt = expiresAt.toISOString();
        found = true;
      }
    }

    // Never reveal whether an email exists in production or expose reset tokens in production
    const payload = {
      ok: true,
      message:
        'If an account exists for that email, password reset instructions have been sent.',
    };

    if (found) {
      const resetUrl = `${cfg.frontendUrl}/forgot-password?email=${encodeURIComponent(email)}&token=${encodeURIComponent(rawToken)}`;
      const emailResult = await sendPasswordResetEmail({ toEmail: email, resetUrl });
      if (!emailResult.sent && !cfg.isProduction) {
        payload.devResetNotice =
          'Resend email delivery is not configured in local dev mode. Use the temporary reset code below to test recovery.';
        payload.devResetToken = rawToken;
      }
    }
    return res.json(payload);
  } catch {
    return res.status(500).json({ error: 'Could not process password recovery request.' });
  }
});

router.post('/reset-password', authLimiter, async (req, res) => {
  try {
    const email = cleanString(req.body?.email, 160).toLowerCase();
    const token = cleanString(req.body?.token, 128);
    const newPassword = String(req.body?.newPassword || '');
    const confirmPassword = String(req.body?.confirmPassword || '');

    if (!isValidEmail(email) || !token) {
      return res.status(400).json({ error: 'Email and reset token are required.' });
    }
    const pwdErr = validateStrongPassword(newPassword);
    if (pwdErr) return res.status(400).json({ error: pwdErr });
    if (newPassword !== confirmPassword) {
      return res.status(400).json({ error: 'Passwords do not match.' });
    }

    const tokenHash = sha256(token);
    const mode = getDbMode();
    let customer = null;
    if (mode === 'mongodb') {
      customer = await Customer.findOne({ email }).select(
        '+passwordResetTokenHash +passwordResetExpiresAt'
      );
    } else {
      customer = memoryStore.customers.find((c) => c.email === email) || null;
    }

    if (
      !customer ||
      !customer.passwordResetTokenHash ||
      !safeEqualHex(customer.passwordResetTokenHash, tokenHash) ||
      new Date(customer.passwordResetExpiresAt).getTime() < Date.now()
    ) {
      return res.status(400).json({ error: 'Invalid or expired reset token.' });
    }

    const newHash = await bcrypt.hash(newPassword, 10);
    if (mode === 'mongodb') {
      customer.passwordHash = newHash;
      customer.passwordResetTokenHash = null;
      customer.passwordResetExpiresAt = null;
      await customer.save();
    } else {
      customer.passwordHash = newHash;
      customer.passwordResetTokenHash = null;
      customer.passwordResetExpiresAt = null;
    }

    return res.json({ ok: true, message: 'Password updated successfully. You may now sign in.' });
  } catch {
    return res.status(500).json({ error: 'Could not reset password.' });
  }
});

// Authenticated customer's own orders ONLY
router.get('/orders', requireCustomer, async (req, res) => {
  try {
    const mode = getDbMode();
    const orders =
      mode === 'mongodb'
        ? await Order.find({ customerId: req.customer.sub }).sort({ createdAt: -1 }).lean()
        : memoryStore.orders
            .filter((o) => o.customerId === req.customer.sub)
            .map(({ trackingTokenHash: _t, ...rest }) => rest);

    return res.json({ mode, orders });
  } catch {
    return res.status(500).json({ error: 'Could not load your orders.' });
  }
});

// Claim a guest order ONLY after verifying both orderNumber AND trackingToken
router.post('/orders/claim', requireCustomer, authLimiter, async (req, res) => {
  try {
    const orderNumber = cleanString(req.body?.orderNumber, 32).toUpperCase();
    const trackingToken = cleanString(req.body?.trackingToken, 128);
    if (!orderNumber || !trackingToken) {
      return res.status(400).json({ error: 'Order number and tracking token are required.' });
    }

    const tokenHash = sha256(trackingToken);
    const mode = getDbMode();

    if (mode === 'mongodb') {
      const order = await Order.findOne({ orderNumber }).select('+trackingTokenHash');
      if (!order || !safeEqualHex(order.trackingTokenHash, tokenHash)) {
        return res.status(403).json({ error: 'Order ownership could not be verified.' });
      }
      if (order.customerId && order.customerId !== req.customer.sub) {
        return res.status(409).json({ error: 'This order is already linked to another account.' });
      }
      order.customerId = req.customer.sub;
      await order.save();
      const safeOrder = await Order.findById(order._id).lean();
      return res.json({ ok: true, order: safeOrder });
    }

    const order = memoryStore.orders.find((o) => o.orderNumber.toUpperCase() === orderNumber);
    if (!order || !safeEqualHex(order.trackingTokenHash, tokenHash)) {
      return res.status(403).json({ error: 'Order ownership could not be verified.' });
    }
    if (order.customerId && order.customerId !== req.customer.sub) {
      return res.status(409).json({ error: 'This order is already linked to another account.' });
    }
    order.customerId = req.customer.sub;
    const { trackingTokenHash: _t, ...safeOrder } = order;
    return res.json({ ok: true, order: safeOrder });
  } catch {
    return res.status(500).json({ error: 'Could not link order.' });
  }
});

// Authenticated customer's own reservations ONLY
router.get('/reservations', requireCustomer, async (req, res) => {
  try {
    const mode = getDbMode();
    const reservations =
      mode === 'mongodb'
        ? await Reservation.find({ customerId: req.customer.sub }).sort({ createdAt: -1 }).lean()
        : memoryStore.reservations.filter((r) => r.customerId === req.customer.sub);

    return res.json({ mode, reservations });
  } catch {
    return res.status(500).json({ error: 'Could not load your reservations.' });
  }
});

export default router;
