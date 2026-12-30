import { Router } from 'express';
import { getDbMode } from '../config/db.js';
import { Reservation } from '../models/Reservation.js';
import { memoryStore } from '../data/memoryStore.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();

router.get('/', requireAdmin, async (_req, res) => {
  try {
    const mode = getDbMode();
    if (mode === 'mongodb') {
      const reservations = await Reservation.find().sort({ createdAt: -1 }).lean();
      return res.json({ mode, reservations });
    }
    return res.json({ mode, reservations: memoryStore.reservations });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch reservations' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { guestName, email, phone, date, time, partySize, seatingZone, occasion, specialRequests } = req.body;
    if (!guestName || !email || !phone || !date || !time) {
      return res.status(400).json({ error: 'Guest name, email, phone, date, and time are required.' });
    }
    const confirmationCode = `TBL-${Math.floor(10000 + Math.random() * 90000)}`;
    const mode = getDbMode();

    const payload = {
      confirmationCode,
      guestName: String(guestName).trim(),
      email: String(email).trim(),
      phone: String(phone).trim(),
      date: String(date),
      time: String(time),
      partySize: Math.max(1, Math.min(20, Number(partySize || 2))),
      seatingZone: seatingZone || 'Main Dining Hall',
      occasion: String(occasion || '').trim(),
      specialRequests: String(specialRequests || '').trim(),
      status: 'requested',
      isTestReservation: mode !== 'mongodb',
    };

    if (mode === 'mongodb') {
      const reservation = await Reservation.create(payload);
      return res.status(201).json({ mode, reservation });
    }

    const newRes = {
      _id: memoryStore.makeId('res'),
      ...payload,
      createdAt: new Date().toISOString(),
    };
    memoryStore.reservations.unshift(newRes);
    return res.status(201).json({
      mode,
      reservation: newRes,
      notice: 'Test mode: reservation request stored in temporary memory (not yet persisted to MongoDB).',
    });
  } catch (err) {
    return res.status(400).json({ error: 'Failed to create reservation', details: err.message });
  }
});

router.patch('/:id', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const valid = ['requested', 'confirmed', 'seated', 'cancelled'];
    if (!valid.includes(status)) {
      return res.status(400).json({ error: 'Invalid reservation status.' });
    }
    const mode = getDbMode();
    if (mode === 'mongodb') {
      const reservation = await Reservation.findByIdAndUpdate(id, { status }, { new: true }).lean();
      if (!reservation) return res.status(404).json({ error: 'Reservation not found.' });
      return res.json({ mode, reservation });
    }
    const idx = memoryStore.reservations.findIndex((r) => r._id === id || r.confirmationCode === id);
    if (idx === -1) return res.status(404).json({ error: 'Reservation not found.' });
    memoryStore.reservations[idx] = { ...memoryStore.reservations[idx], status };
    return res.json({ mode, reservation: memoryStore.reservations[idx] });
  } catch (err) {
    return res.status(400).json({ error: 'Failed to update reservation status' });
  }
});

export default router;
