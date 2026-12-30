import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';

export const securityHeaders = helmet({
  contentSecurityPolicy: false, // Frontend serves its own CSP headers; API returns JSON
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
