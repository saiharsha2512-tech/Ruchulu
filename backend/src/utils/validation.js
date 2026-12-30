import crypto from 'node:crypto';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[+]?[\d\s\-()]{8,20}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function sha256(value) {
  return crypto.createHash('sha256').update(String(value)).digest('hex');
}

export function safeEqualHex(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function generateOrderNumber() {
  const num = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `RCH-${num}`;
}

export function generateTrackingToken() {
  return crypto.randomBytes(24).toString('base64url');
}

export function generateConfirmationCode() {
  const code = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `TBL-${code}`;
}

export function cleanString(value, maxLen = 200) {
  if (value === null || value === undefined) return '';
  return String(value).replace(/\u0000/g, '').trim().slice(0, maxLen);
}

export function isValidEmail(email) {
  return EMAIL_RE.test(String(email || '').trim().toLowerCase());
}

export function isValidPhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  return PHONE_RE.test(String(phone || '').trim()) && digits.length >= 8 && digits.length <= 15;
}

export function validateStrongPassword(password) {
  const p = String(password || '');
  if (p.length < 8) return 'Password must be at least 8 characters long.';
  if (p.length > 128) return 'Password must be fewer than 128 characters.';
  if (!/[a-z]/.test(p)) return 'Password must include a lowercase letter.';
  if (!/[A-Z]/.test(p)) return 'Password must include an uppercase letter.';
  if (!/\d/.test(p)) return 'Password must include at least one number.';
  return null;
}

/**
 * Returns today's date (YYYY-MM-DD) and current minutes-since-midnight in Asia/Kolkata (IST)
 */
export function getKolkataNow() {
  const now = new Date();
  const dateFmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const timeFmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const todayStr = dateFmt.format(now);
  const [hh, mm] = timeFmt.format(now).split(':').map(Number);
  return { todayStr, minutesNow: hh * 60 + mm };
}

export function parseTimeSlotMinutes(slot) {
  const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(String(slot || '').trim());
  if (!match) return null;
  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const meridiem = match[3].toUpperCase();
  if (hours < 1 || hours > 12 || minutes > 59) return null;
  if (meridiem === 'PM' && hours !== 12) hours += 12;
  if (meridiem === 'AM' && hours === 12) hours = 0;
  return hours * 60 + minutes;
}

export function validateReservationDateTime(dateStr, timeSlot) {
  if (!DATE_RE.test(String(dateStr || ''))) {
    return 'Please select a valid date (YYYY-MM-DD).';
  }
  const slotMinutes = parseTimeSlotMinutes(timeSlot);
  if (slotMinutes === null) {
    return 'Please select a valid time slot.';
  }
  const { todayStr, minutesNow } = getKolkataNow();
  if (dateStr < todayStr) {
    return 'Reservations cannot be made for past dates (Asia/Kolkata time).';
  }
  if (dateStr === todayStr && slotMinutes <= minutesNow + 30) {
    return 'Please select a time slot at least 30 minutes from now (Asia/Kolkata time).';
  }
  return null;
}

export function publicCustomer(customerDoc) {
  return {
    _id: String(customerDoc._id),
    name: customerDoc.name,
    email: customerDoc.email,
    phone: customerDoc.phone,
    savedAddress: customerDoc.savedAddress || '',
    role: 'customer',
    createdAt: customerDoc.createdAt,
  };
}

export function publicTrackingPayload(order) {
  // Strictly minimal public payload — NO phone, email, customerName, or full address!
  return {
    orderNumber: order.orderNumber,
    orderType: order.orderType,
    status: order.status,
    statusHistory: (order.statusHistory || []).map((h) => ({
      status: h.status,
      note: h.note,
      at: h.at,
    })),
    items: (order.items || []).map((i) => ({
      name: i.name,
      quantity: i.quantity,
    })),
    total: order.total,
    paymentStatus: order.paymentStatus,
    createdAt: order.createdAt,
    isTestOrder: Boolean(order.isTestOrder),
  };
}
