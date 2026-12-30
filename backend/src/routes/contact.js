import { Router } from 'express';
import { getDbMode } from '../config/db.js';
import { ContactMessage } from '../models/ContactMessage.js';
import { memoryStore } from '../data/memoryStore.js';

const router = Router();

router.post('/', async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Name, email, and message are required.' });
    }
    const payload = {
      name: String(name).trim(),
      email: String(email).trim(),
      phone: String(phone || '').trim(),
      subject: String(subject || 'General Enquiry').trim(),
      message: String(message).trim(),
    };

    const mode = getDbMode();
    if (mode === 'mongodb') {
      const entry = await ContactMessage.create(payload);
      return res.status(201).json({ mode, contact: entry });
    }

    const entry = {
      _id: memoryStore.makeId('msg'),
      ...payload,
      createdAt: new Date().toISOString(),
    };
    memoryStore.messages.unshift(entry);
    return res.status(201).json({
      mode,
      contact: entry,
      notice: 'Test mode: message recorded in temporary server memory.',
    });
  } catch (err) {
    return res.status(400).json({ error: 'Failed to send message', details: err.message });
  }
});

export default router;
