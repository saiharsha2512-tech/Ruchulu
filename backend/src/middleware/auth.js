import crypto from 'node:crypto';

// Production deployments MUST configure ADMIN_EMAIL, ADMIN_PASSWORD, and ADMIN_TOKEN_SECRET in backend/.env
const DEV_EPHEMERAL_SECRET = crypto.randomBytes(32).toString('hex');

export function getAdminConfig() {
  const email = (process.env.ADMIN_EMAIL || 'admin@ruchulu.local').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || 'ruchulu-admin-2026';
  const secret = process.env.ADMIN_TOKEN_SECRET || DEV_EPHEMERAL_SECRET;
  const usingDefaultCredentials = !process.env.ADMIN_PASSWORD;
  return { email, password, secret, usingDefaultCredentials };
}

function b64url(input) {
  return Buffer.from(input).toString('base64url');
}

export function createAdminToken(email) {
  const { secret } = getAdminConfig();
  const header = b64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = b64url(
    JSON.stringify({
      sub: email,
      role: 'admin',
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 60 * 60 * 12, // 12 hours
    })
  );
  const signature = crypto
    .createHmac('sha256', secret)
    .update(`${header}.${payload}`)
    .digest('base64url');
  return `${header}.${payload}.${signature}`;
}

export function verifyAdminToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [header, payload, signature] = parts;
  const { secret } = getAdminConfig();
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
    if (decoded.role !== 'admin') return null;
    if (decoded.exp && decoded.exp < Math.floor(Date.now() / 1000)) return null;
    return decoded;
  } catch {
    return null;
  }
}

export function requireAdmin(req, res, next) {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Admin authentication required.' });
  }
  const token = auth.slice(7).trim();
  const decoded = verifyAdminToken(token);
  if (!decoded) {
    return res.status(401).json({ error: 'Invalid or expired admin session.' });
  }
  req.admin = decoded;
  return next();
}
