import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { getConfig } from '../config/env.js';

export const securityHeaders = helmet({
  contentSecurityPolicy: false,
  crossOriginResourcePolicy: { policy: 'cross-origin' },
});

export const generalApiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 400,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many requests. Please try again shortly.' },
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === 'test' ? 1000 : 25,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many authentication attempts. Please wait 15 minutes and try again.' },
});

export const trackingLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === 'test' ? 1000 : 40,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many tracking requests. Please try again shortly.' },
});

/**
 * CSRF protection for cookie-authenticated state-changing browser requests.
 * Checks exact Origin (or Referer origin) against the configured CORS allowlist.
 * Skips safe methods (GET/HEAD/OPTIONS) and signed Razorpay webhooks.
 */
export function csrfProtection(req, res, next) {
  const safeMethods = new Set(['GET', 'HEAD', 'OPTIONS']);
  if (safeMethods.has(req.method)) return next();
  if (req.path === '/orders/razorpay/webhook' || req.originalUrl?.includes('/razorpay/webhook')) {
    return next();
  }

  const originHeader = req.headers.origin;
  const refererHeader = req.headers.referer;
  if (!originHeader && !refererHeader) {
    // Allow non-browser server-to-server / supertest calls without Origin header
    return next();
  }

  const cfg = getConfig();
  let candidateOrigin = originHeader || '';
  if (!candidateOrigin && refererHeader) {
    try {
      candidateOrigin = new URL(refererHeader).origin;
    } catch {
      return res.status(403).json({ error: 'Invalid request origin.' });
    }
  }

  if (!cfg.allowedOrigins.includes(candidateOrigin)) {
    return res.status(403).json({ error: 'Cross-site request blocked by CSRF policy.' });
  }
  return next();
}

export function safeRequestLogger(req, res, next) {
  if (process.env.NODE_ENV === 'test') return next();
  const start = Date.now();
  res.on('finish', () => {
    const ms = Date.now() - start;
    // Never log request bodies, cookies, authorization headers, or query tokens
    console.log(`[API] ${req.method} ${req.path} ${res.statusCode} ${ms}ms`);
  });
  return next();
}
