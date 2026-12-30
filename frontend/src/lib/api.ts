import type {
  AdminSummary,
  AvailabilitySlot,
  ContactMessageRecord,
  CustomerProfile,
  Dish,
  OrderRecord,
  PublicTrackingOrder,
  ReservationRecord,
} from './types';
import { SAMPLE_DISHES, SAMPLE_REGIONS } from './sampleData';

export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api';

// Always send HTTP-only session cookies with credentials: 'include' — NEVER store auth tokens in localStorage!
const CREDENTIALS: RequestCredentials = 'include';

export interface DishQueryParams {
  search?: string;
  category?: string;
  region?: string;
  diet?: string;
  spiceLevel?: string | number;
  featured?: boolean;
  availableOnly?: boolean;
}

export async function fetchHealth(): Promise<{
  status: string;
  mode: string;
  razorpayConfigured: boolean;
  adminConfigured?: boolean;
  offline?: boolean;
}> {
  try {
    const res = await fetch(`${API_BASE}/health`, { cache: 'no-store' });
    if (!res.ok) throw new Error('API unreachable');
    return await res.json();
  } catch {
    return { status: 'offline', mode: 'sample-local', razorpayConfigured: false, offline: true };
  }
}

export async function fetchDishes(
  params: DishQueryParams = {}
): Promise<{ dishes: Dish[]; mode: string }> {
  const qs = new URLSearchParams();
  if (params.search) qs.set('search', params.search);
  if (params.category && params.category !== 'All') qs.set('category', params.category);
  if (params.region && params.region !== 'All') qs.set('region', params.region);
  if (params.diet && params.diet !== 'all') qs.set('diet', params.diet);
  if (params.spiceLevel && params.spiceLevel !== 'all')
    qs.set('spiceLevel', String(params.spiceLevel));
  if (params.featured) qs.set('featured', 'true');
  if (params.availableOnly) qs.set('availableOnly', 'true');

  try {
    const res = await fetch(`${API_BASE}/dishes?${qs.toString()}`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to fetch dishes');
    return await res.json();
  } catch {
    const filtered = SAMPLE_DISHES.filter((d) => {
      if (params.search) {
        const q = params.search.trim().toLowerCase();
        const hay = `${d.name} ${d.teluguName || ''} ${d.description} ${d.region} ${d.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (params.category && params.category !== 'All' && d.category !== params.category)
        return false;
      if (params.region && params.region !== 'All' && d.region !== params.region) return false;
      if (params.diet === 'veg' && !d.isVeg) return false;
      if (params.diet === 'nonveg' && (d.isVeg || d.isSeafood)) return false;
      if (params.diet === 'seafood' && !d.isSeafood) return false;
      if (
        params.spiceLevel &&
        params.spiceLevel !== 'all' &&
        d.spiceLevel < Number(params.spiceLevel)
      )
        return false;
      if (params.featured && !d.featured) return false;
      if (params.availableOnly && !d.available) return false;
      return true;
    });
    return { dishes: filtered, mode: 'sample-local' };
  }
}

export async function fetchRegions() {
  try {
    const res = await fetch(`${API_BASE}/regions`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to fetch regions');
    return await res.json();
  } catch {
    return { count: SAMPLE_REGIONS.length, regions: SAMPLE_REGIONS };
  }
}

/* ==================== CUSTOMER AUTH (HTTP-only cookie) ==================== */
export async function customerRegister(payload: {
  name: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  termsAccepted: boolean;
}): Promise<{ customer: CustomerProfile; mode: string }> {
  const res = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    credentials: CREDENTIALS,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Could not create account.');
  return data;
}

export async function customerLogin(payload: {
  email: string;
  password: string;
  rememberMe?: boolean;
}): Promise<{ customer: CustomerProfile; mode: string }> {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    credentials: CREDENTIALS,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Invalid email or password.');
  return data;
}

export async function customerLogout(): Promise<void> {
  await fetch(`${API_BASE}/auth/logout`, {
    method: 'POST',
    credentials: CREDENTIALS,
  });
}

export async function fetchCustomerMe(): Promise<CustomerProfile | null> {
  try {
    const res = await fetch(`${API_BASE}/auth/me`, {
      credentials: CREDENTIALS,
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.customer || null;
  } catch {
    return null;
  }
}

export async function updateCustomerProfile(payload: {
  name?: string;
  phone?: string;
  savedAddress?: string;
}): Promise<{ customer: CustomerProfile }> {
  const res = await fetch(`${API_BASE}/auth/me`, {
    method: 'PATCH',
    credentials: CREDENTIALS,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Could not update profile.');
  return data;
}

export async function requestPasswordReset(email: string): Promise<{
  ok: boolean;
  message: string;
  devResetToken?: string;
  devResetNotice?: string;
}> {
  const res = await fetch(`${API_BASE}/auth/forgot-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed.');
  return data;
}

export async function resetPassword(payload: {
  email: string;
  token: string;
  newPassword: string;
  confirmPassword: string;
}): Promise<{ ok: boolean; message: string }> {
  const res = await fetch(`${API_BASE}/auth/reset-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Could not reset password.');
  return data;
}

export async function fetchCustomerOrders(): Promise<{ orders: OrderRecord[] }> {
  const res = await fetch(`${API_BASE}/auth/orders`, {
    credentials: CREDENTIALS,
    cache: 'no-store',
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to load orders.');
  return data;
}

export async function claimGuestOrder(orderNumber: string, trackingToken: string) {
  const res = await fetch(`${API_BASE}/auth/orders/claim`, {
    method: 'POST',
    credentials: CREDENTIALS,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ orderNumber, trackingToken }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Could not claim order.');
  return data;
}

export async function fetchCustomerReservations(): Promise<{ reservations: ReservationRecord[] }> {
  const res = await fetch(`${API_BASE}/auth/reservations`, {
    credentials: CREDENTIALS,
    cache: 'no-store',
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to load reservations.');
  return data;
}

/* ==================== ADMIN AUTH (Separate HTTP-only cookie) ==================== */
export async function adminLogin(email: string, password: string) {
  const res = await fetch(`${API_BASE}/admin/login`, {
    method: 'POST',
    credentials: CREDENTIALS,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Admin sign-in failed.');
  return data;
}

export async function fetchAdminSession(): Promise<{ email: string; role: string } | null> {
  try {
    const res = await fetch(`${API_BASE}/admin/me`, {
      credentials: CREDENTIALS,
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.admin || null;
  } catch {
    return null;
  }
}

export async function adminLogout() {
  await fetch(`${API_BASE}/admin/logout`, {
    method: 'POST',
    credentials: CREDENTIALS,
  });
}

export async function fetchAdminSummary(): Promise<{ summary: AdminSummary; mode: string }> {
  const res = await fetch(`${API_BASE}/admin/summary`, {
    credentials: CREDENTIALS,
    cache: 'no-store',
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to load summary.');
  return data;
}

export async function fetchAdminCustomers(): Promise<{ customers: CustomerProfile[] }> {
  const res = await fetch(`${API_BASE}/admin/customers`, {
    credentials: CREDENTIALS,
    cache: 'no-store',
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to load customers.');
  return data;
}

export async function fetchAdminCustomerOrders(customerId: string): Promise<{ orders: OrderRecord[] }> {
  const res = await fetch(`${API_BASE}/admin/customers/${encodeURIComponent(customerId)}/orders`, {
    credentials: CREDENTIALS,
    cache: 'no-store',
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to load customer orders.');
  return data;
}

export async function fetchAdminMessages(): Promise<{ messages: ContactMessageRecord[] }> {
  const res = await fetch(`${API_BASE}/admin/messages`, {
    credentials: CREDENTIALS,
    cache: 'no-store',
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to load messages.');
  return data;
}

export async function updateAdminMessage(
  id: string,
  payload: { status?: ContactMessageRecord['status']; adminNotes?: string }
) {
  const res = await fetch(`${API_BASE}/admin/messages/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    credentials: CREDENTIALS,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to update message.');
  return data;
}

/* ==================== DISH CRUD (Admin protected) ==================== */
export async function createDish(payload: Partial<Dish>) {
  const res = await fetch(`${API_BASE}/dishes`, {
    method: 'POST',
    credentials: CREDENTIALS,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Could not create dish.');
  return data;
}

export async function updateDish(id: string, payload: Partial<Dish>) {
  const res = await fetch(`${API_BASE}/dishes/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    credentials: CREDENTIALS,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Could not update dish.');
  return data;
}

export async function deleteDish(id: string) {
  const res = await fetch(`${API_BASE}/dishes/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    credentials: CREDENTIALS,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Could not delete dish.');
  return data;
}

/* ==================== ORDERS & RAZORPAY ==================== */
export async function trackOrder(
  orderNumber: string,
  token: string
): Promise<{ order: PublicTrackingOrder; mode: string }> {
  const res = await fetch(
    `${API_BASE}/orders/track/${encodeURIComponent(orderNumber)}?token=${encodeURIComponent(token)}`,
    { cache: 'no-store' }
  );
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Order not found or invalid tracking token.');
  return data;
}

export async function fetchOrders(): Promise<{ orders: OrderRecord[]; mode: string }> {
  const res = await fetch(`${API_BASE}/orders`, {
    credentials: CREDENTIALS,
    cache: 'no-store',
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to fetch orders.');
  return data;
}

export async function submitOrder(payload: {
  customerName: string;
  phone: string;
  email?: string;
  orderType: 'delivery' | 'pickup';
  address?: string;
  notes?: string;
  paymentMethod: 'pay_at_restaurant' | 'cod' | 'razorpay';
  items: { dishId: string; slug: string; name: string; quantity: number }[];
}): Promise<{
  order: OrderRecord;
  trackingToken: string;
  mode: string;
  razorpayConfigured: boolean;
  paymentNotice?: string;
}> {
  const res = await fetch(`${API_BASE}/orders`, {
    method: 'POST',
    credentials: CREDENTIALS,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Could not place order.');
  return data;
}

export async function createRazorpayOrder(orderNumber: string, trackingToken: string) {
  const res = await fetch(`${API_BASE}/orders/razorpay/create`, {
    method: 'POST',
    credentials: CREDENTIALS,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ orderNumber, trackingToken }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Could not start Razorpay checkout.');
  return data;
}

export async function verifyRazorpayPayment(payload: {
  orderNumber: string;
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}) {
  const res = await fetch(`${API_BASE}/orders/razorpay/verify`, {
    method: 'POST',
    credentials: CREDENTIALS,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Payment verification failed.');
  return data;
}

export async function cancelOrder(idOrNumber: string, trackingToken?: string) {
  const res = await fetch(`${API_BASE}/orders/${encodeURIComponent(idOrNumber)}/cancel`, {
    method: 'POST',
    credentials: CREDENTIALS,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ trackingToken: trackingToken || '' }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Could not cancel order.');
  return data;
}

export async function updateOrderStatus(id: string, status: OrderRecord['status'], note?: string) {
  const res = await fetch(`${API_BASE}/orders/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    credentials: CREDENTIALS,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status, note }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Could not update order.');
  return data;
}

/* ==================== RESERVATIONS ==================== */
export async function fetchReservationAvailability(date: string): Promise<{
  date: string;
  timezone: string;
  capacityPerSlot: number;
  slots: AvailabilitySlot[];
}> {
  const res = await fetch(`${API_BASE}/reservations/availability?date=${encodeURIComponent(date)}`, {
    cache: 'no-store',
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Could not check availability.');
  return data;
}

export async function fetchReservations(): Promise<{
  reservations: ReservationRecord[];
  mode: string;
}> {
  const res = await fetch(`${API_BASE}/reservations`, {
    credentials: CREDENTIALS,
    cache: 'no-store',
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to fetch reservations.');
  return data;
}

export async function updateReservationStatus(id: string, status: string) {
  const res = await fetch(`${API_BASE}/reservations/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    credentials: CREDENTIALS,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Could not update reservation.');
  return data;
}

export async function submitReservation(payload: {
  guestName: string;
  email: string;
  phone: string;
  date: string;
  time: string;
  partySize: number;
  seatingZone: string;
  occasion?: string;
  specialRequests?: string;
}): Promise<{ reservation: ReservationRecord; mode: string; notice?: string }> {
  const res = await fetch(`${API_BASE}/reservations`, {
    method: 'POST',
    credentials: CREDENTIALS,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Could not submit reservation.');
  return data;
}

/* ==================== CONTACT ==================== */
export async function submitContact(payload: {
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
}) {
  const res = await fetch(`${API_BASE}/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Could not send message.');
  return data;
}
