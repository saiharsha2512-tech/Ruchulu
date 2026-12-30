'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Lock,
  LogOut,
  Mail,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Users,
  UtensilsCrossed,
} from 'lucide-react';
import {
  adminLogin,
  adminLogout,
  createDish,
  deleteDish,
  fetchAdminCustomers,
  fetchAdminMessages,
  fetchAdminSession,
  fetchAdminSummary,
  fetchDishes,
  fetchOrders,
  fetchReservations,
  updateAdminMessage,
  updateDish,
  updateOrderStatus,
  updateReservationStatus,
} from '@/lib/api';
import { ANDHRA_REGIONS, DISH_CATEGORIES } from '@/lib/sampleData';
import type {
  AdminSummary,
  AndhraRegion,
  ContactMessageRecord,
  CustomerProfile,
  Dish,
  DishCategory,
  OrderRecord,
  ReservationRecord,
} from '@/lib/types';
import { SampleModeBanner } from '@/components/SampleModeBanner';

const ORDER_STATUSES: OrderRecord['status'][] = [
  'pending',
  'confirmed',
  'preparing',
  'ready',
  'delivered',
  'cancelled',
];

const RES_STATUSES = ['requested', 'confirmed', 'seated', 'cancelled'];

type AdminTab = 'dishes' | 'orders' | 'reservations' | 'customers' | 'messages';

export default function AdminPage() {
  const [adminUser, setAdminUser] = useState<{ email: string; role: string } | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  // Login form (NO dev credentials displayed on public page!)
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  // Dashboard state
  const [tab, setTab] = useState<AdminTab>('dishes');
  const [searchQuery, setSearchQuery] = useState('');
  const [summary, setSummary] = useState<AdminSummary | null>(null);
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [reservations, setReservations] = useState<ReservationRecord[]>([]);
  const [customers, setCustomers] = useState<CustomerProfile[]>([]);
  const [messages, setMessages] = useState<ContactMessageRecord[]>([]);
  const [mode, setMode] = useState<string>('checking');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Inline price edit
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [editingPriceValue, setEditingPriceValue] = useState<string>('');

  // Add dish form
  const [name, setName] = useState('');
  const [teluguName, setTeluguName] = useState('');
  const [category, setCategory] = useState<DishCategory>('Vegetarian');
  const [region, setRegion] = useState<AndhraRegion>('Coastal Andhra');
  const [price, setPrice] = useState('250');
  const [spiceLevel, setSpiceLevel] = useState('3');
  const [isVeg, setIsVeg] = useState(true);
  const [description, setDescription] = useState('');

  useEffect(() => {
    fetchAdminSession().then((session) => {
      setAdminUser(session);
      setAuthChecked(true);
    });
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const [sumRes, dishRes, orderRes, resRes, custRes, msgRes] = await Promise.all([
        fetchAdminSummary(),
        fetchDishes(),
        fetchOrders(),
        fetchReservations(),
        fetchAdminCustomers(),
        fetchAdminMessages(),
      ]);
      setSummary(sumRes.summary);
      setMode(sumRes.mode);
      setDishes(dishRes.dishes);
      setOrders(orderRes.orders);
      setReservations(resRes.reservations);
      setCustomers(custRes.customers);
      setMessages(msgRes.messages);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Could not load admin dashboard data.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (adminUser) loadData();
  }, [adminUser, loadData]);

  const q = searchQuery.trim().toLowerCase();
  const filteredDishes = useMemo(
    () => (q ? dishes.filter((d) => `${d.name} ${d.category} ${d.region}`.toLowerCase().includes(q)) : dishes),
    [dishes, q]
  );
  const filteredOrders = useMemo(
    () => (q ? orders.filter((o) => `${o.orderNumber} ${o.customerName} ${o.status}`.toLowerCase().includes(q)) : orders),
    [orders, q]
  );

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError(null);
    setLoggingIn(true);
    try {
      const data = await adminLogin(loginEmail, loginPassword);
      setAdminUser(data.admin);
      setLoginPassword('');
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleLogout() {
    await adminLogout();
    setAdminUser(null);
    setOrders([]);
    setReservations([]);
    setCustomers([]);
    setMessages([]);
    setSummary(null);
  }

  async function handleAddDish(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      await createDish({
        name,
        teluguName,
        category,
        region,
        price: Number(price),
        spiceLevel: Number(spiceLevel),
        isVeg,
        isSeafood: category === 'Seafood',
        description,
        available: true,
        image:
          category === 'Seafood'
            ? '/images/chepala-pulusu.jpg'
            : category === 'Sweets'
            ? '/images/andhra-sweets.jpg'
            : category === 'Drinks'
            ? '/images/traditional-drinks.jpg'
            : category === 'Breakfast'
            ? '/images/pesarattu.jpg'
            : category === 'Snacks'
            ? '/images/snacks-platter.jpg'
            : isVeg
            ? '/images/andhra-meals.jpg'
            : '/images/kodi-vepudu.jpg',
      });
      setStatusMsg(`Added "${name}" to the menu catalogue.`);
      setName('');
      setTeluguName('');
      setDescription('');
      await loadData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to add dish.');
    }
  }

  async function saveDishPrice(dish: Dish) {
    const parsed = Number(editingPriceValue);
    if (Number.isNaN(parsed) || parsed <= 0) {
      setErrorMsg('Please enter a valid positive price.');
      return;
    }
    try {
      await updateDish(dish._id, { price: parsed, isSamplePrice: false });
      setStatusMsg(`Updated price for ${dish.name} to ₹${parsed}.`);
      setEditingPriceId(null);
      await loadData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not update price.');
    }
  }

  if (!authChecked) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#E5E8CE] pt-28 text-sm text-[#4C5649]">
        Verifying administrator session...
      </div>
    );
  }

  if (!adminUser) {
    return (
      <div className="bg-[#E5E8CE] px-6 pt-32 pb-24 text-[#292E27]">
        <div className="mx-auto max-w-md rounded-3xl border border-[#354A35]/15 bg-[#FFFFFF] p-8 shadow-[0_20px_50px_rgba(53,74,53,0.1)]">
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-[#354A35] text-[#E5E8CE]">
            <Lock className="h-5 w-5" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.26em] text-[#789575]">
            Restricted Portal
          </p>
          <h1 className="font-display mt-1 text-4xl font-semibold text-[#354A35]">
            Administrator Sign In
          </h1>
          <p className="mt-2 text-sm text-[#4C5649]">
            Authorized restaurant staff only. Protected with HTTP-only session cookies and rate
            limiting.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label htmlFor="adm-email" className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#4C5649]">
                Admin Email
              </label>
              <input
                id="adm-email"
                type="email"
                required
                autoComplete="username"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full rounded-xl border border-[#354A35]/20 bg-[#E5E8CE]/35 px-4 py-3 text-sm focus:border-[#354A35] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="adm-pass" className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#4C5649]">
                Password
              </label>
              <input
                id="adm-pass"
                type="password"
                required
                autoComplete="current-password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Enter administrator password"
                className="w-full rounded-xl border border-[#354A35]/20 bg-[#E5E8CE]/35 px-4 py-3 text-sm focus:border-[#354A35] focus:outline-none"
              />
            </div>

            {loginError && (
              <div role="alert" className="flex items-center gap-2 rounded-xl bg-[#E5E8CE] px-3 py-2.5 text-xs font-medium text-[#292E27]">
                <AlertCircle className="h-4 w-4 shrink-0 text-[#354A35]" />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full rounded-full bg-[#354A35] py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-[#E5E8CE] transition hover:bg-[#789575] hover:text-[#FFFFFF] disabled:opacity-55"
            >
              {loggingIn ? 'Verifying...' : 'Sign In to Dashboard'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#E5E8CE] pt-28 pb-24 text-[#292E27]">
      <section className="mx-auto max-w-7xl px-6 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.28em] text-[#789575]">
              Signed in as {adminUser.email}
            </p>
            <h1 className="font-display text-5xl font-semibold text-[#354A35]">
              Admin Dashboard
            </h1>
            <p className="mt-1 text-sm text-[#4C5649]">
              Backend storage mode: <strong className="uppercase text-[#354A35]">{mode}</strong>
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={loadData}
              className="inline-flex items-center gap-2 rounded-full border border-[#354A35]/20 bg-[#FFFFFF] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#354A35] transition hover:bg-[#354A35] hover:text-[#E5E8CE]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-full bg-[#354A35] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#E5E8CE] transition hover:bg-[#789575] hover:text-[#FFFFFF]"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>

        <div className="mt-6">
          <SampleModeBanner compact />
        </div>

        {/* Summary KPI Strip */}
        {summary && (
          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            {[
              { label: 'Dishes', value: summary.dishesCount },
              { label: 'Total Orders', value: summary.ordersCount },
              { label: 'Active Orders', value: summary.activeOrders },
              { label: 'Revenue (INR)', value: `₹${summary.revenue}` },
              { label: 'Bookings', value: summary.reservationsCount },
              { label: 'Unread Msgs', value: summary.unreadMessagesCount },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-[#354A35]/12 bg-[#FFFFFF] p-4"
              >
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#4C5649]">
                  {stat.label}
                </p>
                <p className="font-display mt-1 text-3xl font-semibold text-[#354A35]">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>
        )}

        {statusMsg && (
          <div role="status" className="mt-5 flex items-center gap-2 rounded-2xl bg-[#FFFFFF] px-4 py-3 text-sm text-[#354A35]">
            <CheckCircle2 className="h-4 w-4 text-[#789575]" />
            <span>{statusMsg}</span>
          </div>
        )}
        {errorMsg && (
          <div role="alert" className="mt-5 flex items-center gap-2 rounded-2xl border border-[#354A35]/25 bg-[#FFFFFF] px-4 py-3 text-sm text-[#292E27]">
            <AlertCircle className="h-4 w-4 text-[#354A35]" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Tabs + Search */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#354A35]/15 pb-4">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'dishes', label: `Dishes (${dishes.length})`, icon: UtensilsCrossed },
              { id: 'orders', label: `Orders (${orders.length})`, icon: ClipboardList },
              { id: 'reservations', label: `Bookings (${reservations.length})`, icon: Calendar },
              { id: 'customers', label: `Customers (${customers.length})`, icon: Users },
              { id: 'messages', label: `Inbox (${messages.filter((m) => m.status === 'unread').length})`, icon: Mail },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id as AdminTab)}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition ${
                  tab === id
                    ? 'bg-[#354A35] text-[#E5E8CE]'
                    : 'border border-[#354A35]/18 bg-[#FFFFFF] text-[#354A35] hover:border-[#354A35]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-[#4C5649]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter current view..."
              className="w-full rounded-full border border-[#354A35]/18 bg-[#FFFFFF] py-2 pr-3 pl-9 text-xs focus:border-[#354A35] focus:outline-none"
            />
          </div>
        </div>

        {/* Dishes */}
        {tab === 'dishes' && (
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            <form
              onSubmit={handleAddDish}
              className="space-y-4 self-start rounded-3xl border border-[#354A35]/12 bg-[#FFFFFF] p-6 lg:col-span-4"
            >
              <h2 className="font-display flex items-center gap-2 text-2xl font-semibold text-[#354A35]">
                <Plus className="h-5 w-5 text-[#789575]" /> Add New Dish
              </h2>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Dish name *"
                className="w-full rounded-xl border border-[#354A35]/18 bg-[#E5E8CE]/35 px-3.5 py-2.5 text-sm"
              />
              <input
                type="text"
                value={teluguName}
                onChange={(e) => setTeluguName(e.target.value)}
                placeholder="Telugu name (optional)"
                className="w-full rounded-xl border border-[#354A35]/18 bg-[#E5E8CE]/35 px-3.5 py-2.5 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as DishCategory)}
                  aria-label="Category"
                  className="rounded-xl border border-[#354A35]/18 bg-[#E5E8CE]/35 px-3 py-2.5 text-sm"
                >
                  {DISH_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <select
                  value={region}
                  onChange={(e) => setRegion(e.target.value as AndhraRegion)}
                  aria-label="Region"
                  className="rounded-xl border border-[#354A35]/18 bg-[#E5E8CE]/35 px-3 py-2.5 text-sm"
                >
                  {ANDHRA_REGIONS.filter((r) => r !== 'All').map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  required
                  min={1}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="rounded-xl border border-[#354A35]/18 bg-[#E5E8CE]/35 px-3.5 py-2.5 text-sm"
                />
                <select
                  value={spiceLevel}
                  onChange={(e) => setSpiceLevel(e.target.value)}
                  aria-label="Spice level"
                  className="rounded-xl border border-[#354A35]/18 bg-[#E5E8CE]/35 px-3 py-2.5 text-sm"
                >
                  {[0, 1, 2, 3, 4, 5].map((l) => (
                    <option key={l} value={l}>Spice: {l} / 5</option>
                  ))}
                </select>
              </div>
              <label className="flex items-center gap-2 text-sm text-[#4C5649]">
                <input
                  type="checkbox"
                  checked={isVeg}
                  onChange={(e) => setIsVeg(e.target.checked)}
                  className="accent-[#354A35]"
                />
                Vegetarian dish
              </label>
              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Description *"
                className="w-full rounded-xl border border-[#354A35]/18 bg-[#E5E8CE]/35 px-3.5 py-2.5 text-sm"
              />
              <button
                type="submit"
                className="w-full rounded-full bg-[#354A35] py-3 text-xs font-bold uppercase tracking-[0.16em] text-[#E5E8CE] transition hover:bg-[#789575] hover:text-[#FFFFFF]"
              >
                Create Dish
              </button>
            </form>

            <div className="overflow-x-auto rounded-3xl border border-[#354A35]/12 bg-[#FFFFFF] lg:col-span-8">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#354A35]/12 bg-[#E5E8CE]/60 text-[11px] uppercase tracking-wider text-[#354A35]">
                  <tr>
                    <th className="px-4 py-3">Dish</th>
                    <th className="px-4 py-3">Region</th>
                    <th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Delete</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#354A35]/10">
                  {filteredDishes.map((dish) => (
                    <tr key={dish._id} className="hover:bg-[#E5E8CE]/25">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#354A35]">{dish.name}</p>
                        <p className="text-xs text-[#4C5649]">{dish.category}</p>
                      </td>
                      <td className="px-4 py-3 text-xs text-[#4C5649]">{dish.region}</td>
                      <td className="px-4 py-3 font-medium">
                        {editingPriceId === dish._id ? (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              min={1}
                              value={editingPriceValue}
                              onChange={(e) => setEditingPriceValue(e.target.value)}
                              className="w-20 rounded-lg border border-[#354A35] px-2 py-1 text-xs"
                            />
                            <button
                              type="button"
                              onClick={() => saveDishPrice(dish)}
                              className="rounded-lg bg-[#354A35] px-2 py-1 text-[11px] font-semibold text-[#E5E8CE]"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingPriceId(null)}
                              className="text-[11px] text-[#4C5649]"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingPriceId(dish._id);
                              setEditingPriceValue(String(dish.price));
                            }}
                            className="rounded px-1.5 py-0.5 hover:bg-[#E5E8CE]"
                          >
                            &#8377;{dish.price}
                            {dish.isSamplePrice && (
                              <span className="ml-1 text-[10px] text-[#4C5649]">(sample)</span>
                            )}
                          </button>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={async () => {
                            await updateDish(dish._id, { available: !dish.available });
                            await loadData();
                          }}
                          className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                            dish.available
                              ? 'bg-[#789575]/20 text-[#354A35]'
                              : 'bg-[#292E27]/12 text-[#292E27]'
                          }`}
                        >
                          {dish.available ? 'Available' : 'Sold Out'}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteDish(dish._id);
                            await loadData();
                          }}
                          aria-label={`Delete ${dish.name}`}
                          className="rounded-full p-2 text-[#4C5649] hover:bg-[#E5E8CE]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Orders */}
        {tab === 'orders' && (
          <div className="mt-8 space-y-4">
            {filteredOrders.length === 0 ? (
              <div className="rounded-3xl border border-[#354A35]/12 bg-[#FFFFFF] py-14 text-center text-sm text-[#4C5649]">
                No orders match this view.
              </div>
            ) : (
              filteredOrders.map((order) => (
                <div
                  key={order._id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-[#354A35]/12 bg-[#FFFFFF] p-5 md:flex-row md:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-2xl font-semibold text-[#354A35]">
                        {order.orderNumber}
                      </span>
                      <span className="rounded-full bg-[#E5E8CE] px-3 py-0.5 text-[11px] font-semibold uppercase text-[#354A35]">
                        {order.orderType}
                      </span>
                      <span className="rounded-full bg-[#789575]/20 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-[#354A35]">
                        {order.paymentStatus}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-[#4C5649]">
                      <strong className="text-[#292E27]">{order.customerName}</strong> &bull; {order.phone} &bull;{' '}
                      <strong className="text-[#354A35]">&#8377;{order.total}</strong>
                    </p>
                    <p className="mt-1 text-xs text-[#4C5649]">
                      {order.items.map((i) => `${i.name} ×${i.quantity}`).join(', ')}
                    </p>
                  </div>
                  <select
                    aria-label={`Status for ${order.orderNumber}`}
                    value={order.status}
                    onChange={async (e) => {
                      await updateOrderStatus(order._id, e.target.value as OrderRecord['status']);
                      setStatusMsg(`Order ${order.orderNumber} updated to ${e.target.value}.`);
                      await loadData();
                    }}
                    className="rounded-full border border-[#354A35]/25 bg-[#E5E8CE]/50 px-4 py-2 text-xs font-semibold uppercase text-[#354A35]"
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              ))
            )}
          </div>
        )}

        {/* Reservations */}
        {tab === 'reservations' && (
          <div className="mt-8 space-y-4">
            {reservations.length === 0 ? (
              <div className="rounded-3xl border border-[#354A35]/12 bg-[#FFFFFF] py-14 text-center text-sm text-[#4C5649]">
                No table reservations yet.
              </div>
            ) : (
              reservations.map((r) => (
                <div
                  key={r._id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-[#354A35]/12 bg-[#FFFFFF] p-5 md:flex-row md:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-2xl font-semibold text-[#354A35]">
                        {r.confirmationCode}
                      </span>
                      <span className="rounded-full bg-[#E5E8CE] px-3 py-0.5 text-[11px] font-semibold text-[#354A35]">
                        {r.partySize} guests &bull; {r.seatingZone}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-[#4C5649]">
                      <strong className="text-[#292E27]">{r.guestName}</strong> &bull; {r.phone} &bull; {r.date} at {r.time}
                    </p>
                  </div>
                  <select
                    aria-label={`Reservation status for ${r.confirmationCode}`}
                    value={r.status}
                    onChange={async (e) => {
                      await updateReservationStatus(r._id, e.target.value);
                      setStatusMsg(`Booking ${r.confirmationCode} updated to ${e.target.value}.`);
                      await loadData();
                    }}
                    className="rounded-full border border-[#354A35]/25 bg-[#E5E8CE]/50 px-4 py-2 text-xs font-semibold uppercase text-[#354A35]"
                  >
                    {RES_STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              ))
            )}
          </div>
        )}

        {/* Customers */}
        {tab === 'customers' && (
          <div className="mt-8 overflow-x-auto rounded-3xl border border-[#354A35]/12 bg-[#FFFFFF]">
            {customers.length === 0 ? (
              <div className="py-14 text-center text-sm text-[#4C5649]">
                No registered customers yet.
              </div>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#354A35]/12 bg-[#E5E8CE]/60 text-[11px] uppercase tracking-wider text-[#354A35]">
                  <tr>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Phone</th>
                    <th className="px-4 py-3">Orders</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#354A35]/10">
                  {customers.map((c) => {
                    const count = orders.filter((o) => o.customerId === c._id).length;
                    return (
                      <tr key={c._id} className="hover:bg-[#E5E8CE]/20">
                        <td className="px-4 py-3 font-semibold text-[#354A35]">{c.name}</td>
                        <td className="px-4 py-3 text-[#4C5649]">{c.email}</td>
                        <td className="px-4 py-3 text-[#4C5649]">{c.phone}</td>
                        <td className="px-4 py-3 font-medium text-[#354A35]">{count}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Messages Inbox */}
        {tab === 'messages' && (
          <div className="mt-8 space-y-4">
            {messages.length === 0 ? (
              <div className="rounded-3xl border border-[#354A35]/12 bg-[#FFFFFF] py-14 text-center text-sm text-[#4C5649]">
                Contact inbox is empty.
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg._id}
                  className="rounded-2xl border border-[#354A35]/12 bg-[#FFFFFF] p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-2xl font-semibold text-[#354A35]">
                          {msg.subject}
                        </span>
                        <span
                          className={`rounded-full px-3 py-0.5 text-[10px] font-semibold uppercase ${
                            msg.status === 'unread'
                              ? 'bg-[#354A35] text-[#E5E8CE]'
                              : 'bg-[#E5E8CE] text-[#354A35]'
                          }`}
                        >
                          {msg.status}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#4C5649]">
                        <strong>{msg.name}</strong> &bull; {msg.email} {msg.phone ? `• ${msg.phone}` : ''}
                      </p>
                    </div>
                    <select
                      aria-label={`Message status for ${msg.name}`}
                      value={msg.status}
                      onChange={async (e) => {
                        await updateAdminMessage(msg._id, {
                          status: e.target.value as ContactMessageRecord['status'],
                        });
                        setStatusMsg(`Marked message from ${msg.name} as ${e.target.value}.`);
                        await loadData();
                      }}
                      className="rounded-full border border-[#354A35]/25 bg-[#E5E8CE]/50 px-4 py-1.5 text-xs font-semibold uppercase text-[#354A35]"
                    >
                      <option value="unread">Unread</option>
                      <option value="read">Read</option>
                      <option value="resolved">Resolved</option>
                    </select>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#292E27]">{msg.message}</p>
                </div>
              ))
            )}
          </div>
        )}
      </section>
    </div>
  );
}
