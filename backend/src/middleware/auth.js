import crypto from 'node:crypto';
import { getConfig } from '../config/env.js';

function b64url(input) {
  return Buffer.from(input).toString('base64url');
}

function signToken(payloadObj, secret, expiresInSeconds) {
  const header = b64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const now = Math.floor(Date.now() / 1000);
  const payload = b64url(
    JSON.stringify({
      ...payloadObj,
      iat: now,
      exp: now + expiresInSeconds,
    })
  );
  const signature = crypto
    .createHmac('sha256', secret)
    .update(`${header}.${payload}`)
    .digest('base64url');
  return `${header}.${payload}.${signature}`;
}

function verifyToken(token, secret, expectedRole) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [header, payload, signature] = parts;
  const expected = crypto
    .createHmac('sha256', secret)
    .update(`${header}.${payload}`)
    .digest('base64url');

  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (decoded.role !== expectedRole) return null;
    if (!decoded.exp || decoded.exp < Math.floor(Date.now() / 1000)) return null;
    return decoded;
  } catch {
    return null;
  }
}

export function getCookieOptions(maxAgeMs) {
  const cfg = getConfig();
  return {
    httpOnly: true,
    secure: cfg.cookieSecure,
    sameSite: cfg.cookieSameSite,
    path: '/',
    maxAge: maxAgeMs,
  };
}

export function setAdminCookie(res, email) {
  const cfg = getConfig();
  const ttlSec = 60 * 60 * 8; // 8 hours
  const token = signToken({ sub: email, role: 'admin' }, cfg.admin.tokenSecret, ttlSec);
  res.cookie(cfg.admin.cookieName, token, getCookieOptions(ttlSec * 1000));
  return token;
}

export function clearAdminCookie(res) {
  const cfg = getConfig();
  res.clearCookie(cfg.admin.cookieName, getCookieOptions(0));
}

export function setCustomerCookie(res, customer, rememberMe = false) {
  const cfg = getConfig();
  const ttlSec = rememberMe ? 60 * 60 * 24 * 30 : 60 * 60 * 24; // 30d vs 24h
  const token = signToken(
    { sub: String(customer._id), email: customer.email, role: 'customer' },
    cfg.customer.tokenSecret,
    ttlSec
  );
  res.cookie(cfg.customer.cookieName, token, getCookieOptions(ttlSec * 1000));
  return token;
}

export function clearCustomerCookie(res) {
  const cfg = getConfig();
  res.clearCookie(cfg.customer.cookieName, getCookieOptions(0));
}

function readAdminToken(req) {
  const cfg = getConfig();
  if (req.cookies?.[cfg.admin.cookieName]) {
    return req.cookies[cfg.admin.cookieName];
  }
  const auth = req.headers.authorization || '';
  if (auth.startsWith('Bearer ')) {
    return auth.slice(7).trim();
  }
  return null;
}

function readCustomerToken(req) {
  const cfg = getConfig();
  if (req.cookies?.[cfg.customer.cookieName]) {
    return req.cookies[cfg.customer.cookieName];
  }
  const auth = req.headers.authorization || '';
  if (auth.startsWith('Bearer ')) {
    return auth.slice(7).trim();
  }
  return null;
}

export function requireAdmin(req, res, next) {
  const cfg = getConfig();
  const token = readAdminToken(req);
  const decoded = verifyToken(token, cfg.admin.tokenSecret, 'admin');
  if (!decoded) {
    return res.status(401).json({ error: 'Admin authentication required.' });
  }
  req.admin = decoded;
  return next();
}

export function requireCustomer(req, res, next) {
  const cfg = getConfig();
  const token = readCustomerToken(req);
  const decoded = verifyToken(token, cfg.customer.tokenSecret, 'customer');
  if (!decoded) {
    return res.status(401).json({ error: 'Please sign in to access your account.' });
  }
  req.customer = decoded;
  return next();
}

export function optionalCustomer(req, _res, next) {
  const cfg = getConfig();
  const token = readCustomerToken(req);
  const decoded = verifyToken(token, cfg.customer.tokenSecret, 'customer');
  if (decoded) {
    req.customer = decoded;
  }
  return next();
}
