import type { Dish, OrderRecord, ReservationRecord } from './types';
import { SAMPLE_DISHES, SAMPLE_REGIONS } from './sampleData';

export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api';

const ADMIN_TOKEN_KEY = 'ruchulu_admin_token';

export function getStoredAdminToken(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(ADMIN_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredAdminToken(token: string | null) {
  if (typeof window === 'undefined') return;
  try {
    if (token) window.localStorage.setItem(ADMIN_TOKEN_KEY, token);
    else window.localStorage.removeItem(ADMIN_TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

function adminHeaders(extra: Record<string, string> = {}) {
  const token = getStoredAdminToken();
  return token ? { ...extra, Authorization: `Bearer ${token}` } : extra;
}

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

/* Admin auth */
export async function fetchAdminConfig(): Promise<{ usingDefaultCredentials: boolean }> {
  try {
    const res = await fetch(`${API_BASE}/admin/config`, { cache: 'no-store' });
    if (!res.ok) return { usingDefaultCredentials: false };
    return await res.json();
  } catch {
    return { usingDefaultCredentials: false };
  }
}

export async function adminLogin(email: string, password: string) {
  const res = await fetch(`${API_BASE}/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Login failed');
  setStoredAdminToken(data.token);
  return data;
}

export async function fetchAdminSession(): Promise<{ email: string; role: string } | null> {
  const token = getStoredAdminToken();
  if (!token) return null;
  try {
    const res = await fetch(`${API_BASE}/admin/me`, {
      headers: adminHeaders(),
      cache: 'no-store',
    });
    if (!res.ok) {
      setStoredAdminToken(null);
      return null;
    }
    const data = await res.json();
    return data.admin || null;
  } catch {
    return null;
  }
}

export function adminLogout() {
  setStoredAdminToken(null);
}

/* Admin-protected dish mutations */
export async function createDish(payload: Partial<Dish>) {
  const res = await fetch(`${API_BASE}/dishes`, {
    method: 'POST',
    headers: adminHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Could not create dish');
  return data;
}

export async function updateDish(id: string, payload: Partial<Dish>) {
  const res = await fetch(`${API_BASE}/dishes/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: adminHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Could not update dish');
  return data;
}

export async function deleteDish(id: string) {
  const res = await fetch(`${API_BASE}/dishes/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: adminHeaders(),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Could not delete dish');
  return data;
}

/* Orders */
export async function trackOrder(
  orderNumber: string
): Promise<{ order: OrderRecord; mode: string }> {
  const res = await fetch(`${API_BASE}/orders/track/${encodeURIComponent(orderNumber)}`, {
    cache: 'no-store',
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Order not found');
  return data;
}

export async function fetchOrders(): Promise<{ orders: OrderRecord[]; mode: string }> {
  const res = await fetch(`${API_BASE}/orders`, {
    headers: adminHeaders(),
    cache: 'no-store',
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to fetch orders');
  return data;
}

export async function submitOrder(payload: {
  customerName: string;
  phone: string;
  email?: string;
  orderType: 'delivery' | 'pickup';
  address?: string;
  notes?: string;
  paymentMethod: 'pay_at_restaurant' | 'cod' | 'razorpay_pending';
  items: { dishId: string; slug: string; name: string; quantity: number }[];
}) {
  const res = await fetch(`${API_BASE}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Could not place order');
  return data;
}

export async function updateOrderStatus(id: string, status: OrderRecord['status']) {
  const res = await fetch(`${API_BASE}/orders/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: adminHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ status }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Could not update order');
  return data;
}

/* Reservations */
export async function fetchReservations(): Promise<{
  reservations: ReservationRecord[];
  mode: string;
}> {
  const res = await fetch(`${API_BASE}/reservations`, {
    headers: adminHeaders(),
    cache: 'no-store',
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to fetch reservations');
  return data;
}

export async function updateReservationStatus(id: string, status: string) {
  const res = await fetch(`${API_BASE}/reservations/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: adminHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ status }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Could not update reservation');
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
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Could not submit reservation');
  return data;
}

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
  if (!res.ok) throw new Error(data.error || 'Could not send message');
  return data;
}
