'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Link2,
  LogOut,
  User,
} from 'lucide-react';
import { useCustomerAuth } from '@/context/CustomerAuthContext';
import {
  cancelOrder,
  claimGuestOrder,
  fetchCustomerOrders,
  fetchCustomerReservations,
  updateCustomerProfile,
} from '@/lib/api';
import type { OrderRecord, ReservationRecord } from '@/lib/types';

export default function AccountPage() {
  const router = useRouter();
  const { customer, loading, logout, setCustomer } = useCustomerAuth();

  const [tab, setTab] = useState<'profile' | 'orders' | 'reservations'>('orders');
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [reservations, setReservations] = useState<ReservationRecord[]>([]);
  const [dataLoading, setDataLoading] = useState(false);

  // Edit profile form
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [savedAddress, setSavedAddress] = useState('');

  // Claim guest order form
  const [claimOrderNo, setClaimOrderNo] = useState('');
  const [claimToken, setClaimToken] = useState('');

  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadAccountData = useCallback(async () => {
    setDataLoading(true);
    try {
      const [ordRes, resRes] = await Promise.all([
        fetchCustomerOrders(),
        fetchCustomerReservations(),
      ]);
      setOrders(ordRes.orders);
      setReservations(resRes.reservations);
    } catch {
      // handled via auth redirect if unauthenticated
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!loading && !customer) {
      router.replace('/login');
    }
    if (customer) {
      setName(customer.name);
      setPhone(customer.phone);
      setSavedAddress(customer.savedAddress || '');
      loadAccountData();
    }
  }, [customer, loading, router, loadAccountData]);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      const res = await updateCustomerProfile({ name, phone, savedAddress });
      setCustomer(res.customer);
      setStatusMsg('Profile updated successfully.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not save profile.');
    }
  }

  async function handleClaim(e: React.FormEvent) {
    e.preventDefault();
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      await claimGuestOrder(claimOrderNo.trim(), claimToken.trim());
      setStatusMsg(`Order ${claimOrderNo.toUpperCase()} verified and linked to your account.`);
      setClaimOrderNo('');
      setClaimToken('');
      await loadAccountData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not verify order ownership.');
    }
  }

  async function handleCancel(orderNumber: string) {
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      await cancelOrder(orderNumber);
      setStatusMsg(`Order ${orderNumber} has been cancelled.`);
      await loadAccountData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not cancel order.');
    }
  }

  async function handleLogout() {
    await logout();
    router.push('/');
  }

  if (loading || !customer) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#E5E8CE] pt-28 text-sm text-[#4C5649]">
        Loading your account...
      </div>
    );
  }

  return (
    <div className="bg-[#E5E8CE] pt-28 pb-24 text-[#292E27]">
      <section className="mx-auto max-w-6xl px-6 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.28em] text-[#789575]">
              Customer Dashboard
            </p>
            <h1 className="font-display text-5xl font-semibold text-[#354A35]">
              Namaskaram, {customer.name.split(' ')[0]}
            </h1>
            <p className="mt-1 text-sm text-[#4C5649]">{customer.email}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-full bg-[#354A35] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#E5E8CE] transition hover:bg-[#789575] hover:text-[#FFFFFF]"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign Out
          </button>
        </div>

        {statusMsg && (
          <div role="status" className="mt-6 flex items-center gap-2 rounded-2xl bg-[#FFFFFF] px-4 py-3 text-sm text-[#354A35]">
            <CheckCircle2 className="h-4 w-4 text-[#789575]" />
            <span>{statusMsg}</span>
          </div>
        )}
        {errorMsg && (
          <div role="alert" className="mt-6 flex items-center gap-2 rounded-2xl border border-[#354A35]/25 bg-[#FFFFFF] px-4 py-3 text-sm text-[#292E27]">
            <AlertCircle className="h-4 w-4 text-[#354A35]" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="mt-8 flex flex-wrap gap-3 border-b border-[#354A35]/15 pb-4">
          {[
            { id: 'orders', label: `Order History (${orders.length})`, icon: ClipboardList },
            { id: 'reservations', label: `Reservations (${reservations.length})`, icon: Calendar },
            { id: 'profile', label: 'Profile Settings', icon: User },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id as 'orders' | 'reservations' | 'profile')}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] transition ${
                tab === id
                  ? 'bg-[#354A35] text-[#E5E8CE]'
                  : 'border border-[#354A35]/18 bg-[#FFFFFF] text-[#354A35] hover:border-[#354A35]'
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>

        {tab === 'orders' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-8 space-y-6">
            {/* Link guest order card */}
            <form
              onSubmit={handleClaim}
              className="grid gap-3 rounded-3xl border border-[#354A35]/12 bg-[#FFFFFF] p-5 md:grid-cols-12 md:items-end"
            >
              <div className="md:col-span-4">
                <label htmlFor="claim-no" className="mb-1 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[#4C5649]">
                  <Link2 className="h-3.5 w-3.5 text-[#789575]" /> Link Guest Order #
                </label>
                <input
                  id="claim-no"
                  type="text"
                  required
                  value={claimOrderNo}
                  onChange={(e) => setClaimOrderNo(e.target.value)}
                  placeholder="RCH-XXXXXXXX"
                  className="w-full rounded-xl border border-[#354A35]/18 bg-[#E5E8CE]/35 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div className="md:col-span-5">
                <label htmlFor="claim-tok" className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#4C5649]">
                  Secure Tracking Token
                </label>
                <input
                  id="claim-tok"
                  type="text"
                  required
                  value={claimToken}
                  onChange={(e) => setClaimToken(e.target.value)}
                  placeholder="Paste the tracking token from checkout"
                  className="w-full rounded-xl border border-[#354A35]/18 bg-[#E5E8CE]/35 px-3.5 py-2.5 text-sm"
                />
              </div>
              <button
                type="submit"
                className="rounded-full bg-[#789575] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#FFFFFF] transition hover:bg-[#354A35] md:col-span-3"
              >
                Verify &amp; Link
              </button>
            </form>

            {dataLoading ? (
              <p className="text-sm text-[#4C5649]">Loading orders...</p>
            ) : orders.length === 0 ? (
              <div className="rounded-3xl border border-[#354A35]/12 bg-[#FFFFFF] py-16 text-center">
                <p className="font-display text-3xl text-[#354A35]">No orders yet</p>
                <p className="mt-2 text-sm text-[#4C5649]">Explore our menu to place your first Andhra feast.</p>
                <Link
                  href="/menu"
                  className="mt-5 inline-flex rounded-full bg-[#354A35] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#E5E8CE]"
                >
                  Browse Our Menu
                </Link>
              </div>
            ) : (
              orders.map((order) => (
                <div
                  key={order._id}
                  className="rounded-3xl border border-[#354A35]/12 bg-[#FFFFFF] p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-display text-2xl font-semibold text-[#354A35]">
                          {order.orderNumber}
                        </span>
                        <span className="rounded-full bg-[#E5E8CE] px-3 py-0.5 text-[11px] font-semibold uppercase text-[#354A35]">
                          {order.orderType}
                        </span>
                        <span className="rounded-full bg-[#789575] px-3 py-0.5 text-[11px] font-semibold uppercase text-[#FFFFFF]">
                          {order.status}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#4C5649]">
                        Payment: <strong>{order.paymentStatus}</strong> &bull; Total:{' '}
                        <strong className="text-[#354A35]">&#8377;{order.total}</strong>
                      </p>
                    </div>
                    {['pending', 'confirmed'].includes(order.status) && (
                      <button
                        type="button"
                        onClick={() => handleCancel(order.orderNumber)}
                        className="rounded-full border border-[#354A35]/30 px-4 py-1.5 text-xs font-semibold text-[#354A35] transition hover:bg-[#E5E8CE]"
                      >
                        Cancel Order
                      </button>
                    )}
                  </div>

                  <p className="mt-3 text-sm text-[#292E27]">
                    {order.items.map((i) => `${i.name} ×${i.quantity}`).join(', ')}
                  </p>

                  {order.statusHistory && order.statusHistory.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2 border-t border-[#354A35]/10 pt-3">
                      {order.statusHistory.map((h, i) => (
                        <span
                          key={i}
                          className="rounded-full bg-[#E5E8CE]/60 px-3 py-1 text-[11px] text-[#354A35]"
                        >
                          <strong className="uppercase">{h.status}</strong> — {h.note}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </motion.div>
        )}

        {tab === 'reservations' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-8 space-y-4">
            {reservations.length === 0 ? (
              <div className="rounded-3xl border border-[#354A35]/12 bg-[#FFFFFF] py-16 text-center">
                <p className="font-display text-3xl text-[#354A35]">No reservations yet</p>
                <Link
                  href="/reservations"
                  className="mt-5 inline-flex rounded-full bg-[#354A35] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#E5E8CE]"
                >
                  Reserve a Table
                </Link>
              </div>
            ) : (
              reservations.map((r) => (
                <div key={r._id} className="rounded-3xl border border-[#354A35]/12 bg-[#FFFFFF] p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-display text-2xl font-semibold text-[#354A35]">
                      {r.confirmationCode}
                    </span>
                    <span className="rounded-full bg-[#789575] px-3 py-0.5 text-[11px] font-semibold uppercase text-[#FFFFFF]">
                      {r.status}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-[#4C5649]">
                    {r.date} at {r.time} &bull; {r.partySize} guests &bull; {r.seatingZone}
                  </p>
                  {r.specialRequests && (
                    <p className="mt-1 text-xs text-[#4C5649]">Note: {r.specialRequests}</p>
                  )}
                </div>
              ))
            )}
          </motion.div>
        )}

        {tab === 'profile' && (
          <motion.form
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            onSubmit={handleSaveProfile}
            className="mt-8 max-w-xl space-y-4 rounded-3xl border border-[#354A35]/12 bg-[#FFFFFF] p-7"
          >
            <h2 className="font-display text-3xl font-semibold text-[#354A35]">Edit Profile</h2>
            <div>
              <label htmlFor="prof-name" className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#4C5649]">
                Full Name
              </label>
              <input
                id="prof-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-[#354A35]/20 bg-[#E5E8CE]/35 px-4 py-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="prof-phone" className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#4C5649]">
                Phone Number
              </label>
              <input
                id="prof-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-[#354A35]/20 bg-[#E5E8CE]/35 px-4 py-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="prof-addr" className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#4C5649]">
                Saved Delivery Address
              </label>
              <textarea
                id="prof-addr"
                rows={3}
                value={savedAddress}
                onChange={(e) => setSavedAddress(e.target.value)}
                placeholder="House / Flat, Street, Landmark, City, PIN"
                className="w-full rounded-xl border border-[#354A35]/20 bg-[#E5E8CE]/35 px-4 py-3 text-sm"
              />
            </div>
            <button
              type="submit"
              className="rounded-full bg-[#354A35] px-7 py-3 text-xs font-bold uppercase tracking-[0.16em] text-[#E5E8CE] transition hover:bg-[#789575] hover:text-[#FFFFFF]"
            >
              Save Changes
            </button>
          </motion.form>
        )}
      </section>
    </div>
  );
}
