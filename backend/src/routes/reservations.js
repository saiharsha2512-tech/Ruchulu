import { Router } from 'express';
import { getDbMode } from '../config/db.js';
import { getConfig } from '../config/env.js';
import { Reservation } from '../models/Reservation.js';
import { memoryStore } from '../data/memoryStore.js';
import { optionalCustomer, requireAdmin } from '../middleware/auth.js';
import {
  cleanString,
  generateConfirmationCode,
  isValidEmail,
  isValidPhone,
  validateReservationDateTime,
} from '../utils/validation.js';

const router = Router();

const TIME_SLOTS = [
  '12:00 PM',
  '12:30 PM',
  '1:00 PM',
  '1:30 PM',
  '7:00 PM',
  '7:30 PM',
  '8:00 PM',
  '8:30 PM',
  '9:00 PM',
  '9:30 PM',
];

const SEATING_ZONES = [
  'Main Dining Hall',
  'Banana-Leaf Courtyard',
  'Private Alcove (6–12 guests)',
  'Coastal Chef Counter',
  'Godavari Verandah',
  'Brass Alcove (Private)',
  'Courtyard Terrace',
];

// Per-(date, time) mutex to serialize concurrent reservation bookings and prevent race overbooking
const slotLocks = new Map();
async function withSlotLock(key, fn) {
  const previous = slotLocks.get(key) || Promise.resolve();
  let release;
  const next = new Promise((resolve) => {
    release = resolve;
  });
  slotLocks.set(key, previous.then(() => next));
  await previous;
  try {
    return await fn();
  } finally {
    release();
    if (slotLocks.get(key) === next) {
      slotLocks.delete(key);
    }
  }
}

async function getBookedSeats(date, time) {
  const mode = getDbMode();
  const rows =
    mode === 'mongodb'
      ? await Reservation.find({ date, time, status: { $ne: 'cancelled' } })
          .select('partySize')
          .lean()
      : memoryStore.reservations.filter(
          (r) => r.date === date && r.time === time && r.status !== 'cancelled'
        );
  return rows.reduce((sum, r) => sum + Number(r.partySize || 0), 0);
}

// Public availability check for a date
router.get('/availability', async (req, res) => {
  try {
    const date = cleanString(req.query?.date, 12);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ error: 'Valid date (YYYY-MM-DD) is required.' });
    }
    const capacity = getConfig().reservations.capacityPerSlot;
    const slots = [];
    for (const time of TIME_SLOTS) {
      const booked = await getBookedSeats(date, time);
      const pastErr = validateReservationDateTime(date, time);
      slots.push({
        time,
        capacity,
        booked,
        remaining: Math.max(0, capacity - booked),
        available: !pastErr && booked < capacity,
        reason: pastErr ? 'past' : booked >= capacity ? 'full' : null,
      });
    }
    return res.json({ date, timezone: 'Asia/Kolkata', capacityPerSlot: capacity, slots });
  } catch {
    return res.status(500).json({ error: 'Failed to check table availability.' });
  }
});

// Admin-only full list
router.get('/', requireAdmin, async (_req, res) => {
  try {
    const mode = getDbMode();
    if (mode === 'mongodb') {
      const reservations = await Reservation.find().sort({ createdAt: -1 }).lean();
      return res.json({ mode, reservations });
    }
    return res.json({ mode, reservations: memoryStore.reservations });
  } catch {
    return res.status(500).json({ error: 'Failed to fetch reservations.' });
  }
});

router.post('/', optionalCustomer, async (req, res) => {
  try {
    const guestName = cleanString(req.body?.guestName, 100);
    const email = cleanString(req.body?.email, 160).toLowerCase();
    const phone = cleanString(req.body?.phone, 24);
    const date = cleanString(req.body?.date, 12);
    const time = cleanString(req.body?.time, 16);
    const partySize = Math.floor(Number(req.body?.partySize || 2));
    const seatingZone = SEATING_ZONES.includes(req.body?.seatingZone)
      ? req.body.seatingZone
      : 'Main Dining Hall';
    const occasion = cleanString(req.body?.occasion, 120);
    const specialRequests = cleanString(req.body?.specialRequests, 400);

    if (!guestName || !isValidEmail(email) || !isValidPhone(phone)) {
      return res.status(400).json({ error: 'Valid guest name, email, and phone number are required.' });
    }
    if (partySize < 1 || partySize > 20) {
      return res.status(400).json({ error: 'Party size must be between 1 and 20 guests.' });
    }

    const dtErr = validateReservationDateTime(date, time);
    if (dtErr) {
      return res.status(400).json({ error: dtErr });
    }

    const capacity = getConfig().reservations.capacityPerSlot;
    return await withSlotLock(`${date}::${time}`, async () => {
      const booked = await getBookedSeats(date, time);
      if (booked + partySize > capacity) {
        return res.status(409).json({
          error: `Only ${Math.max(0, capacity - booked)} seats remain for ${time} on ${date}. Please choose another slot.`,
        });
      }

      const confirmationCode = generateConfirmationCode();
      const mode = getDbMode();
      const nowIso = new Date().toISOString();

      const payload = {
        confirmationCode,
        customerId: req.customer?.sub || null,
        guestName,
        email,
        phone,
        date,
        time,
        partySize,
        seatingZone,
        occasion,
        specialRequests,
        status: 'requested',
        statusHistory: [{ status: 'requested', note: 'Booking requested', at: nowIso }],
        isTestReservation: mode !== 'mongodb',
      };

      if (mode === 'mongodb') {
        const reservation = await Reservation.create(payload);
        return res.status(201).json({ mode, reservation });
      }

      const newRes = {
        _id: memoryStore.makeId('res'),
        ...payload,
        createdAt: nowIso,
      };
      memoryStore.reservations.unshift(newRes);
      return res.status(201).json({
        mode,
        reservation: newRes,
        notice:
          'Local dev mode: reservation stored in temporary server memory (configure MONGODB_URI for Atlas persistence).',
      });
    });
  } catch {
    return res.status(400).json({ error: 'Failed to create reservation.' });
  }
});

router.patch('/:id', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const status = req.body?.status;
    const valid = ['requested', 'confirmed', 'seated', 'cancelled'];
    if (!valid.includes(status)) {
      return res.status(400).json({ error: 'Invalid reservation status.' });
    }
    const mode = getDbMode();
    if (mode === 'mongodb') {
      const reservation = await Reservation.findById(id);
      if (!reservation) return res.status(404).json({ error: 'Reservation not found.' });
      reservation.status = status;
      reservation.statusHistory.push({ status, note: `Updated to ${status}`, at: new Date() });
      await reservation.save();
      return res.json({ mode, reservation });
    }
    const idx = memoryStore.reservations.findIndex((r) => r._id === id || r.confirmationCode === id);
    if (idx === -1) return res.status(404).json({ error: 'Reservation not found.' });
    memoryStore.reservations[idx].status = status;
    memoryStore.reservations[idx].statusHistory.push({
      status,
      note: `Updated to ${status}`,
      at: new Date().toISOString(),
    });
    return res.json({ mode, reservation: memoryStore.reservations[idx] });
  } catch {
    return res.status(400).json({ error: 'Failed to update reservation status.' });
  }
});

export default router;
