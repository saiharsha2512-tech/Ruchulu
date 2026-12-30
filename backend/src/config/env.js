import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';

const isProduction = process.env.NODE_ENV === 'production';

// Ephemeral dev-only secrets (NEVER reused across restarts in production; production enforces explicit env vars)
const DEV_ADMIN_SECRET = crypto.randomBytes(32).toString('hex');
const DEV_CUSTOMER_SECRET = crypto.randomBytes(32).toString('hex');

export function loadConfig() {
  const env = process.env.NODE_ENV || 'development';
  const prod = env === 'production';

  const requiredInProd = [];
  if (prod) {
    if (!process.env.MONGODB_URI?.trim()) requiredInProd.push('MONGODB_URI');
    if (!process.env.ADMIN_EMAIL?.trim()) requiredInProd.push('ADMIN_EMAIL');
    if (!process.env.ADMIN_PASSWORD_HASH?.trim() && !process.env.ADMIN_PASSWORD?.trim()) {
      requiredInProd.push('ADMIN_PASSWORD_HASH (or ADMIN_PASSWORD)');
    }
    if (!process.env.ADMIN_TOKEN_SECRET?.trim() || process.env.ADMIN_TOKEN_SECRET.length < 32) {
      requiredInProd.push('ADMIN_TOKEN_SECRET (min 32 chars)');
    }
    if (!process.env.CUSTOMER_TOKEN_SECRET?.trim() || process.env.CUSTOMER_TOKEN_SECRET.length < 32) {
      requiredInProd.push('CUSTOMER_TOKEN_SECRET (min 32 chars)');
    }
    if (!process.env.FRONTEND_ORIGIN?.trim()) {
      requiredInProd.push('FRONTEND_ORIGIN');
    }

    if (requiredInProd.length > 0) {
      throw new Error(
        `[SECURITY] Refusing to start in production mode. Missing or weak required env vars:\n  - ${requiredInProd.join('\n  - ')}`
      );
    }
  }

  const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const rawAdminPass = process.env.ADMIN_PASSWORD || '';
  const adminPasswordHash = process.env.ADMIN_PASSWORD_HASH?.trim()
    ? process.env.ADMIN_PASSWORD_HASH.trim()
    : rawAdminPass
    ? bcrypt.hashSync(rawAdminPass, 10)
    : '';

  const allowedOrigins = process.env.FRONTEND_ORIGIN
    ? process.env.FRONTEND_ORIGIN.split(',').map((s) => s.trim()).filter(Boolean)
    : ['http://localhost:3000', 'http://127.0.0.1:3000'];

  const rawSameSite = (process.env.COOKIE_SAMESITE || (prod ? 'strict' : 'lax')).toLowerCase();
  const cookieSameSite = ['strict', 'lax', 'none'].includes(rawSameSite) ? rawSameSite : 'lax';
  // Browsers require Secure=true whenever SameSite=None
  const cookieSecure =
    prod || cookieSameSite === 'none' || process.env.COOKIE_SECURE === 'true';

  return {
    env,
    isProduction: prod,
    port: Number(process.env.PORT) || 5001,
    mongoUri: process.env.MONGODB_URI?.trim() || '',
    mongoDbName: process.env.MONGODB_DB_NAME?.trim() || 'ruchulu',
    allowedOrigins,
    frontendUrl: process.env.FRONTEND_URL?.trim() || allowedOrigins[0] || 'http://localhost:3000',
    admin: {
      email: adminEmail,
      passwordHash: adminPasswordHash,
      tokenSecret: process.env.ADMIN_TOKEN_SECRET?.trim() || DEV_ADMIN_SECRET,
      configured: Boolean(adminEmail && adminPasswordHash),
      cookieName: 'ruchulu_admin_session',
    },
    customer: {
      tokenSecret: process.env.CUSTOMER_TOKEN_SECRET?.trim() || DEV_CUSTOMER_SECRET,
      cookieName: 'ruchulu_customer_session',
    },
    cookieSameSite,
    cookieSecure,
    email: {
      resendApiKey: process.env.RESEND_API_KEY?.trim() || '',
      from: process.env.EMAIL_FROM?.trim() || '',
      configured: Boolean(process.env.RESEND_API_KEY?.trim() && process.env.EMAIL_FROM?.trim()),
    },
    razorpay: {
      keyId: process.env.RAZORPAY_KEY_ID?.trim() || '',
      keySecret: process.env.RAZORPAY_KEY_SECRET?.trim() || '',
      webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET?.trim() || '',
      configured: Boolean(
        process.env.RAZORPAY_KEY_ID?.trim() && process.env.RAZORPAY_KEY_SECRET?.trim()
      ),
    },
    reservations: {
      capacityPerSlot: Math.max(4, Number(process.env.TABLE_CAPACITY_PER_SLOT) || 40),
      timezone: 'Asia/Kolkata',
    },
  };
}

let cachedConfig = null;
export function getConfig() {
  if (!cachedConfig) {
    cachedConfig = loadConfig();
  }
  return cachedConfig;
}

export function resetConfigCache() {
  cachedConfig = null;
}

export { isProduction };
