import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { getDbMode } from '../config/db.js';
import { getConfig } from '../config/env.js';
import { ContactMessage } from '../models/ContactMessage.js';
import { Customer } from '../models/Customer.js';
import { Dish } from '../models/Dish.js';
import { Order } from '../models/Order.js';
import { Reservation } from '../models/Reservation.js';
import { memoryStore } from '../data/memoryStore.js';
import {
  clearAdminCookie,
  requireAdmin,
  setAdminCookie,
} from '../middleware/auth.js';
import { authLimiter } from '../middleware/security.js';
import { cleanString, publicCustomer } from '../utils/validation.js';

const router = Router();

router.post('/login', authLimiter, async (req, res) => {
  const email = cleanString(req.body?.email, 160).toLowerCase();
  const password = String(req.body?.password || '');

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const cfg = getConfig();
  if (!cfg.admin.configured) {
    return res.status(503).json({
      error:
        'Admin credentials are not configured. Set ADMIN_EMAIL and ADMIN_PASSWORD_HASH (or ADMIN_PASSWORD) in backend/.env.',
    });
  }

  const emailMatch = email === cfg.admin.email;
  const passwordMatch = await bcrypt.compare(password, cfg.admin.passwordHash);

  if (!emailMatch || !passwordMatch) {
    return res.status(401).json({ error: 'Invalid admin credentials.' });
  }

  setAdminCookie(res, cfg.admin.email);
  return res.json({
    admin: { email: cfg.admin.email, role: 'admin' },
  });
});

router.post('/logout', (_req, res) => {
  clearAdminCookie(res);
  return res.json({ ok: true });
});

router.get('/me', requireAdmin, (req, res) => {
  res.json({ admin: { email: req.admin.sub, role: req.admin.role } });
});

router.get('/summary', requireAdmin, async (_req, res) => {
  try {
    const mode = getDbMode();
    if (mode === 'mongodb') {
      const [dishesCount, orders, reservationsCount, customersCount, unreadMessagesCount] =
        await Promise.all([
          Dish.countDocuments(),
          Order.find().select('status total paymentStatus').lean(),
          Reservation.countDocuments({ status: { $ne: 'cancelled' } }),
          Customer.countDocuments(),
          ContactMessage.countDocuments({ status: 'unread' }),
        ]);

      const revenue = orders
        .filter((o) => o.status !== 'cancelled')
        .reduce((sum, o) => sum + Number(o.total || 0), 0);
      const activeOrders = orders.filter((o) =>
        ['pending', 'confirmed', 'preparing', 'ready'].includes(o.status)
      ).length;

      return res.json({
        mode,
        summary: {
          dishesCount,
          ordersCount: orders.length,
          activeOrders,
          revenue,
          reservationsCount,
          customersCount,
          unreadMessagesCount,
        },
      });
    }

    const revenue = memoryStore.orders
      .filter((o) => o.status !== 'cancelled')
      .reduce((sum, o) => sum + Number(o.total || 0), 0);
    const activeOrders = memoryStore.orders.filter((o) =>
      ['pending', 'confirmed', 'preparing', 'ready'].includes(o.status)
    ).length;

    return res.json({
      mode,
      summary: {
        dishesCount: memoryStore.dishes.length,
        ordersCount: memoryStore.orders.length,
        activeOrders,
        revenue,
        reservationsCount: memoryStore.reservations.filter((r) => r.status !== 'cancelled').length,
        customersCount: memoryStore.customers.length,
        unreadMessagesCount: memoryStore.messages.filter((m) => m.status === 'unread').length,
      },
    });
  } catch {
    return res.status(500).json({ error: 'Could not load dashboard summary.' });
  }
});

// Admin customer management — strictly excludes passwordHashes and reset tokens
router.get('/customers', requireAdmin, async (_req, res) => {
  try {
    const mode = getDbMode();
    if (mode === 'mongodb') {
      const customers = await Customer.find().sort({ createdAt: -1 }).lean();
      return res.json({ mode, customers: customers.map(publicCustomer) });
    }
    return res.json({ mode, customers: memoryStore.customers.map(publicCustomer) });
  } catch {
    return res.status(500).json({ error: 'Could not load customers.' });
  }
});

router.get('/customers/:id/orders', requireAdmin, async (req, res) => {
  try {
    const id = req.params.id;
    const mode = getDbMode();
    const orders =
      mode === 'mongodb'
        ? await Order.find({ customerId: id }).sort({ createdAt: -1 }).lean()
        : memoryStore.orders
            .filter((o) => o.customerId === id)
            .map(({ trackingTokenHash: _t, ...rest }) => rest);
    return res.json({ mode, orders });
  } catch {
    return res.status(500).json({ error: 'Could not load customer orders.' });
  }
});

// Admin contact message inbox
router.get('/messages', requireAdmin, async (_req, res) => {
  try {
    const mode = getDbMode();
    const messages =
      mode === 'mongodb'
        ? await ContactMessage.find().sort({ createdAt: -1 }).lean()
        : memoryStore.messages;
    return res.json({ mode, messages });
  } catch {
    return res.status(500).json({ error: 'Could not load messages.' });
  }
});

router.patch('/messages/:id', requireAdmin, async (req, res) => {
  try {
    const valid = ['unread', 'read', 'resolved'];
    const updates = {};
    if (req.body?.status !== undefined) {
      if (!valid.includes(req.body.status)) {
        return res.status(400).json({ error: 'Invalid message status.' });
      }
      updates.status = req.body.status;
    }
    if (req.body?.adminNotes !== undefined) {
      updates.adminNotes = cleanString(req.body.adminNotes, 1000);
    }

    const mode = getDbMode();
    if (mode === 'mongodb') {
      const msg = await ContactMessage.findByIdAndUpdate(req.params.id, updates, { new: true }).lean();
      if (!msg) return res.status(404).json({ error: 'Message not found.' });
      return res.json({ mode, message: msg });
    }
    const idx = memoryStore.messages.findIndex((m) => m._id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Message not found.' });
    memoryStore.messages[idx] = { ...memoryStore.messages[idx], ...updates };
    return res.json({ mode, message: memoryStore.messages[idx] });
  } catch {
    return res.status(400).json({ error: 'Could not update message.' });
  }
});

export default router;
