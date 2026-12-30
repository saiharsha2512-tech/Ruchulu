import { Router } from 'express';
import { getDbMode } from '../config/db.js';
import { ContactMessage } from '../models/ContactMessage.js';
import { memoryStore } from '../data/memoryStore.js';
import { cleanString, isValidEmail, isValidPhone } from '../utils/validation.js';

const router = Router();

router.post('/', async (req, res) => {
  try {
    const name = cleanString(req.body?.name, 100);
    const email = cleanString(req.body?.email, 160).toLowerCase();
    const phone = cleanString(req.body?.phone, 24);
    const subject = cleanString(req.body?.subject || 'General Enquiry', 140);
    const message = cleanString(req.body?.message, 2000);

    if (!name || name.length < 2 || !isValidEmail(email) || message.length < 5) {
      return res.status(400).json({
        error: 'Valid name, email address, and message (min 5 characters) are required.',
      });
    }
    if (phone && !isValidPhone(phone)) {
      return res.status(400).json({ error: 'Please provide a valid phone number.' });
    }

    const payload = { name, email, phone, subject, message, status: 'unread', adminNotes: '' };
    const mode = getDbMode();

    if (mode === 'mongodb') {
      const entry = await ContactMessage.create(payload);
      return res.status(201).json({
        mode,
        contact: entry,
        notice: 'Thank you — your message has been stored and sent to our team.',
      });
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
      notice:
        'Local dev mode: message recorded in temporary server memory and visible in the Admin Inbox.',
    });
  } catch {
    return res.status(400).json({ error: 'Failed to send message.' });
  }
});

export default router;
