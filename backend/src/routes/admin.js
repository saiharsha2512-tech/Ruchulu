import crypto from 'node:crypto';
import { Router } from 'express';
import { createAdminToken, getAdminConfig, requireAdmin } from '../middleware/auth.js';

const router = Router();

router.get('/config', (_req, res) => {
  const { usingDefaultCredentials } = getAdminConfig();
  res.json({ usingDefaultCredentials });
});

router.post('/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }
  const cfg = getAdminConfig();
  const emailMatch = String(email).trim().toLowerCase() === cfg.email;

  const providedBuf = Buffer.from(String(password));
  const expectedBuf = Buffer.from(String(cfg.password));
  const passwordMatch =
    providedBuf.length === expectedBuf.length &&
    crypto.timingSafeEqual(providedBuf, expectedBuf);

  if (!emailMatch || !passwordMatch) {
    return res.status(401).json({ error: 'Invalid admin credentials.' });
  }

  const token = createAdminToken(cfg.email);
  return res.json({
    token,
    admin: { email: cfg.email, role: 'admin' },
    usingDefaultCredentials: cfg.usingDefaultCredentials,
  });
});

router.get('/me', requireAdmin, (req, res) => {
  res.json({ admin: { email: req.admin.sub, role: req.admin.role } });
});

export default router;
