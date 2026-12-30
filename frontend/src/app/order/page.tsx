'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Copy,
  CreditCard,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useCustomerAuth } from '@/context/CustomerAuthContext';
import {
  cancelOrder,
  createRazorpayOrder,
  submitOrder,
  trackOrder,
  verifyRazorpayPayment,
} from '@/lib/api';
import { SampleModeBanner } from '@/components/SampleModeBanner';
import { FadeUp, TextReveal } from '@/components/MotionPrimitives';
import type { OrderRecord, PublicTrackingOrder } from '@/lib/types';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

export default function OrderPage() {
  const { items, subtotal, tax, updateQuantity, removeItem, clearCart } = useCart();
  const { customer } = useCustomerAuth();

  const [orderType, setOrderType] = useState<'delivery' | 'pickup'>('delivery');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'pay_at_restaurant' | 'cod' | 'razorpay'>(
    'pay_at_restaurant'
  );

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<{
    order: OrderRecord;
    trackingToken: string;
    mode: string;
    razorpayConfigured: boolean;
    paymentNotice?: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  // Secure order status lookup (requires BOTH order number AND tracking token)
  const [trackCode, setTrackCode] = useState('');
  const [trackToken, setTrackToken] = useState('');
  const [trackedOrder, setTrackedOrder] = useState<PublicTrackingOrder | null>(null);
  const [trackError, setTrackError] = useState<string | null>(null);
  const [tracking, setTracking] = useState(false);

  useEffect(() => {
    if (customer) {
      setCustomerName((v) => v || customer.name);
      setPhone((v) => v || customer.phone);
      setEmail((v) => v || customer.email);
      setAddress((v) => v || customer.savedAddress || '');
    }
  }, [customer]);

  const effectiveDeliveryFee =
    orderType === 'pickup' || subtotal === 0 || subtotal >= 800 ? 0 : 60;
  const total = subtotal + tax + effectiveDeliveryFee;

  async function launchRazorpay(orderNumber: string, trackingToken: string) {
    try {
      const rzpData = await createRazorpayOrder(orderNumber, trackingToken);
      if (!window.Razorpay) {
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement('script');
          script.src = 'https://checkout.razorpay.com/v1/checkout.js';
          script.onload = () => resolve();
          script.onerror = () => reject(new Error('Could not load Razorpay checkout script.'));
          document.body.appendChild(script);
        });
      }
      if (!window.Razorpay) throw new Error('Razorpay checkout unavailable.');

      const instance = new window.Razorpay({
        key: rzpData.keyId,
        amount: rzpData.amount,
        currency: rzpData.currency,
        name: 'RUCHULU — A Taste of Andhra',
        description: `Order ${orderNumber}`,
        order_id: rzpData.razorpayOrderId,
        prefill: { name: customerName, email, contact: phone },
        theme: { color: '#354A35' },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          await verifyRazorpayPayment({ orderNumber, ...response });
          setConfirmed((prev) =>
            prev
              ? {
                  ...prev,
                  order: { ...prev.order, paymentStatus: 'paid', status: 'confirmed' },
                  paymentNotice: 'Payment verified securely via Razorpay HMAC signature.',
                }
              : prev
          );
        },
      });
      instance.open();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Razorpay payment unavailable.');
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (items.length === 0) {
      setError('Please add at least one dish to your tray before placing an order.');
      return;
    }
    setSubmitting(true);
    try {
      const result = await submitOrder({
        customerName: customerName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        orderType,
        address: orderType === 'delivery' ? address.trim() : '',
        notes: notes.trim(),
        paymentMethod,
        items: items.map(({ dish, quantity }) => ({
          dishId: dish._id || dish.slug,
          slug: dish.slug,
          name: dish.name,
          quantity,
        })),
      });
      setConfirmed(result);
      setTrackCode(result.order.orderNumber);
      setTrackToken(result.trackingToken);
      clearCart();
      if (paymentMethod === 'razorpay' && result.razorpayConfigured) {
        await launchRazorpay(result.order.orderNumber, result.trackingToken);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? `${err.message}. Ensure the backend server is running on port 5001.`
          : 'Could not place order.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleTrack(e: React.FormEvent) {
    e.preventDefault();
    if (!trackCode.trim() || !trackToken.trim()) {
      setTrackError('Please enter both your order number and secure tracking token.');
      return;
    }
    setTrackError(null);
    setTrackedOrder(null);
    setTracking(true);
    try {
      const res = await trackOrder(trackCode.trim().toUpperCase(), trackToken.trim());
      setTrackedOrder(res.order);
    } catch (err) {
      setTrackError(err instanceof Error ? err.message : 'Order not found.');
    } finally {
      setTracking(false);
    }
  }

  async function handleCancelConfirmed() {
    if (!confirmed) return;
    try {
      await cancelOrder(confirmed.order.orderNumber, confirmed.trackingToken);
      setConfirmed({
        ...confirmed,
        order: { ...confirmed.order, status: 'cancelled' },
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not cancel order.');
    }
  }

  return (
    <div className="bg-[#E5E8CE] pt-28 pb-24 text-[#292E27]">
      <section className="mx-auto max-w-6xl px-6 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <FadeUp>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-[#789575]">
              Online Ordering
            </p>
          </FadeUp>
          <TextReveal
            as="h1"
            text="Your Feast, Ordered Direct"
            className="font-display text-5xl font-semibold text-[#354A35] sm:text-6xl"
          />
          <FadeUp delay={0.12}>
            <p className="mt-4 text-sm text-[#4C5649] sm:text-base">
              Authoritative prices are computed securely on our Express backend.{' '}
              {!customer && (
                <>
                  <Link href="/login" className="font-semibold text-[#354A35] underline underline-offset-4">
                    Sign in
                  </Link>{' '}
                  to save order history, or continue securely as a guest.
                </>
              )}
            </p>
          </FadeUp>
        </div>

        <div className="mt-8">
          <SampleModeBanner />
        </div>

        {/* Secure Token-Based Order Status Lookup */}
        <form
          onSubmit={handleTrack}
          className="mx-auto mt-8 grid max-w-4xl gap-3 rounded-3xl border border-[#354A35]/12 bg-[#FFFFFF] p-4 sm:grid-cols-12 sm:items-center sm:p-5"
        >
          <div className="relative sm:col-span-4">
            <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#4C5649]" />
            <label htmlFor="track-code" className="sr-only">Order number</label>
            <input
              id="track-code"
              type="text"
              value={trackCode}
              onChange={(e) => setTrackCode(e.target.value)}
              placeholder="Order # (e.g. RCH-XXXX)"
              className="w-full rounded-full border border-[#354A35]/18 bg-[#E5E8CE]/45 py-2.5 pr-4 pl-11 text-sm focus:border-[#354A35] focus:outline-none"
            />
          </div>
          <div className="sm:col-span-5">
            <label htmlFor="track-token" className="sr-only">Secure tracking token</label>
            <input
              id="track-token"
              type="text"
              value={trackToken}
              onChange={(e) => setTrackToken(e.target.value)}
              placeholder="Secure tracking token"
              className="w-full rounded-full border border-[#354A35]/18 bg-[#E5E8CE]/45 px-4 py-2.5 text-sm focus:border-[#354A35] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={tracking}
            className="rounded-full bg-[#354A35] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#E5E8CE] transition hover:bg-[#789575] hover:text-[#FFFFFF] sm:col-span-3"
          >
            {tracking ? 'Verifying...' : 'Track Order'}
          </button>
        </form>

        {trackError && (
          <p className="mx-auto mt-3 max-w-4xl text-center text-xs font-medium text-[#292E27]">
            {trackError}
          </p>
        )}

        {trackedOrder && (
          <div className="mx-auto mt-4 max-w-4xl rounded-2xl border border-[#354A35]/20 bg-[#FFFFFF] p-5 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-display text-2xl font-semibold text-[#354A35]">
                {trackedOrder.orderNumber}
              </p>
              <span className="rounded-full bg-[#789575] px-3.5 py-1 text-xs font-semibold uppercase text-[#FFFFFF]">
                {trackedOrder.status}
              </span>
            </div>
            <p className="mt-1 text-[#4C5649]">
              {trackedOrder.orderType} &bull; Payment: <strong>{trackedOrder.paymentStatus}</strong> &bull; Total: &#8377;{trackedOrder.total}
            </p>
            <p className="mt-1 text-xs text-[#4C5649]">
              {trackedOrder.items.map((i) => `${i.name} ×${i.quantity}`).join(', ')}
            </p>
            {trackedOrder.statusHistory.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {trackedOrder.statusHistory.map((h, i) => (
                  <span key={i} className="rounded-full bg-[#E5E8CE] px-3 py-0.5 text-[11px] text-[#354A35]">
                    <strong className="uppercase">{h.status}</strong> — {h.note}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {confirmed ? (
          <FadeUp className="mx-auto mt-12 max-w-2xl rounded-3xl border border-[#354A35]/20 bg-[#FFFFFF] p-8 text-center shadow-lg sm:p-10">
            <CheckCircle2 className="mx-auto h-14 w-14 text-[#789575]" />
            <p className="mt-4 text-xs font-semibold uppercase tracking-[0.26em] text-[#789575]">
              Order Confirmed by Backend ({confirmed.mode})
            </p>
            <h2 className="font-display mt-2 text-4xl font-semibold text-[#354A35]">
              {confirmed.order.orderNumber}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#4C5649]">
              Server-verified total: <strong>&#8377;{confirmed.order.total}</strong> &bull; Status:{' '}
              <span className="font-semibold uppercase text-[#354A35]">{confirmed.order.status}</span> &bull; Payment:{' '}
              <span className="font-semibold">{confirmed.order.paymentStatus}</span>
            </p>

            <div className="mt-5 rounded-2xl border border-[#354A35]/15 bg-[#E5E8CE]/60 p-4 text-left text-xs text-[#292E27]">
              <p className="font-semibold uppercase tracking-wider text-[#354A35]">
                Save Your Secure Tracking Token (Shown Once)
              </p>
              <div className="mt-2 flex items-center gap-2">
                <code className="flex-1 truncate rounded-lg bg-[#FFFFFF] px-3 py-2 text-[11px]">
                  {confirmed.trackingToken}
                </code>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(confirmed.trackingToken);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1800);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#354A35] px-3 py-2 text-[11px] font-semibold text-[#E5E8CE]"
                >
                  <Copy className="h-3.5 w-3.5" />
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
              <p className="mt-2 text-[#4C5649]">
                Required to track this guest order or claim it later inside your Account Dashboard.
              </p>
            </div>

            {confirmed.paymentNotice && (
              <p className="mt-4 rounded-xl bg-[#E5E8CE]/45 p-3 text-xs text-[#4C5649]">
                {confirmed.paymentNotice}
              </p>
            )}

            <div className="mt-7 flex flex-wrap justify-center gap-3">
              {['pending', 'confirmed'].includes(confirmed.order.status) && (
                <button
                  type="button"
                  onClick={handleCancelConfirmed}
                  className="rounded-full border border-[#354A35]/30 px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#354A35] transition hover:bg-[#E5E8CE]"
                >
                  Cancel Order
                </button>
              )}
              <Link
                href="/menu"
                className="rounded-full bg-[#354A35] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#E5E8CE] transition hover:bg-[#789575] hover:text-[#FFFFFF]"
              >
                Order More Dishes
              </Link>
              {customer && (
                <Link
                  href="/account"
                  className="rounded-full border border-[#354A35]/30 px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#354A35]"
                >
                  My Account
                </Link>
              )}
            </div>
          </FadeUp>
        ) : items.length === 0 ? (
          <div className="mx-auto mt-12 max-w-xl rounded-3xl border border-[#354A35]/12 bg-[#FFFFFF] px-8 py-16 text-center">
            <ShoppingBag className="mx-auto mb-4 h-12 w-12 text-[#789575]" />
            <h2 className="font-display text-3xl font-semibold text-[#354A35]">
              Your tray is currently empty
            </h2>
            <p className="mt-2 text-sm text-[#4C5649]">
              Select dishes from our Menu to begin your order.
            </p>
            <Link
              href="/menu"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#354A35] px-7 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#E5E8CE] transition hover:bg-[#789575] hover:text-[#FFFFFF]"
            >
              Browse Our Menu
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="mt-12 grid gap-10 lg:grid-cols-12">
            <form
              onSubmit={handleSubmit}
              className="space-y-6 rounded-3xl border border-[#354A35]/12 bg-[#FFFFFF] p-6 shadow-sm sm:p-8 lg:col-span-7"
            >
              <h2 className="font-display text-3xl font-semibold text-[#354A35]">
                Guest &amp; Fulfillment Details
              </h2>

              <div className="grid grid-cols-2 gap-3 rounded-full bg-[#E5E8CE] p-1.5">
                {(['delivery', 'pickup'] as const).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setOrderType(type)}
                    className={`rounded-full py-2.5 text-xs font-semibold uppercase tracking-[0.16em] transition ${
                      orderType === type
                        ? 'bg-[#354A35] text-[#E5E8CE]'
                        : 'text-[#4C5649] hover:text-[#354A35]'
                    }`}
                  >
                    {type === 'delivery' ? 'Doorstep Delivery' : 'Self Pickup'}
                  </button>
                ))}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="ord-name" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#4C5649]">
                    Full Name *
                  </label>
                  <input
                    id="ord-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Sravani Reddy"
                    className="w-full rounded-xl border border-[#354A35]/18 bg-[#E5E8CE]/35 px-4 py-3 text-sm focus:border-[#354A35] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="ord-phone" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#4C5649]">
                    Phone Number *
                  </label>
                  <input
                    id="ord-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98480 00000"
                    className="w-full rounded-xl border border-[#354A35]/18 bg-[#E5E8CE]/35 px-4 py-3 text-sm focus:border-[#354A35] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="ord-email" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#4C5649]">
                  Email (optional)
                </label>
                <input
                  id="ord-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="guest@example.com"
                  className="w-full rounded-xl border border-[#354A35]/18 bg-[#E5E8CE]/35 px-4 py-3 text-sm focus:border-[#354A35] focus:outline-none"
                />
              </div>

              {orderType === 'delivery' && (
                <div>
                  <label htmlFor="ord-address" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#4C5649]">
                    Delivery Address *
                  </label>
                  <textarea
                    id="ord-address"
                    required
                    rows={3}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House / Flat, Street, Landmark, City, PIN"
                    className="w-full rounded-xl border border-[#354A35]/18 bg-[#E5E8CE]/35 px-4 py-3 text-sm focus:border-[#354A35] focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label htmlFor="ord-notes" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#4C5649]">
                  Spice Preference / Notes
                </label>
                <input
                  id="ord-notes"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Medium spice, extra ghee"
                  className="w-full rounded-xl border border-[#354A35]/18 bg-[#E5E8CE]/35 px-4 py-3 text-sm focus:border-[#354A35] focus:outline-none"
                />
              </div>

              <div>
                <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#4C5649]">
                  <CreditCard className="h-4 w-4 text-[#789575]" /> Payment Option
                </p>
                <div className="space-y-2.5">
                  {[
                    { id: 'pay_at_restaurant', title: 'Pay at Restaurant / Pickup', desc: 'No online payment needed now.' },
                    { id: 'cod', title: 'Cash on Delivery', desc: 'Pay upon delivery.' },
                    { id: 'razorpay', title: 'Pay Online via Razorpay', desc: 'Server-verified HMAC signature checkout. Runs in labelled test/unavailable mode if keys are unset.' },
                  ].map((opt) => (
                    <label
                      key={opt.id}
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition ${
                        paymentMethod === opt.id
                          ? 'border-[#354A35] bg-[#E5E8CE]/60'
                          : 'border-[#354A35]/15 hover:border-[#789575]'
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={paymentMethod === opt.id}
                        onChange={() =>
                          setPaymentMethod(opt.id as 'pay_at_restaurant' | 'cod' | 'razorpay')
                        }
                        className="mt-1 accent-[#354A35]"
                      />
                      <div>
                        <p className="text-sm font-semibold text-[#354A35]">{opt.title}</p>
                        <p className="text-xs text-[#4C5649]">{opt.desc}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {error && (
                <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-[#354A35]/30 bg-[#E5E8CE] p-3.5 text-sm text-[#292E27]">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#354A35]" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#354A35] px-6 py-4 text-xs font-bold uppercase tracking-[0.18em] text-[#E5E8CE] transition hover:bg-[#789575] hover:text-[#FFFFFF] disabled:opacity-55"
              >
                {submitting ? 'Confirming with Server...' : `Place Order • ₹${total}`}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <aside className="lg:col-span-5">
              <div className="sticky top-28 rounded-3xl border border-[#354A35]/12 bg-[#FFFFFF] p-6 sm:p-7">
                <h2 className="font-display text-3xl font-semibold text-[#354A35]">
                  Order Summary
                </h2>
                <div className="mt-5 divide-y divide-[#354A35]/10">
                  {items.map(({ dish, quantity }) => (
                    <div key={dish.slug} className="flex items-center gap-3.5 py-3.5">
                      <img
                        src={dish.image}
                        alt={dish.name}
                        className="food-photo h-14 w-14 shrink-0 rounded-xl object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-display text-lg font-semibold text-[#354A35]">
                          {dish.name}
                        </p>
                        <p className="text-xs text-[#4C5649]">&#8377;{dish.price} &times; {quantity}</p>
                        <div className="mt-1.5 inline-flex items-center gap-2 rounded-full bg-[#E5E8CE] px-2 py-0.5">
                          <button
                            type="button"
                            onClick={() => updateQuantity(dish.slug, quantity - 1)}
                            aria-label={`Decrease ${dish.name}`}
                            className="p-0.5 hover:text-[#354A35]"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="text-xs font-semibold">{quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(dish.slug, quantity + 1)}
                            aria-label={`Increase ${dish.name}`}
                            className="p-0.5 hover:text-[#354A35]"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <span className="font-display text-lg font-semibold text-[#354A35]">
                          &#8377;{dish.price * quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeItem(dish.slug)}
                          aria-label={`Remove ${dish.name}`}
                          className="text-[#4C5649] hover:text-[#292E27]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="sage-divider my-4" />
                <div className="space-y-2 text-sm text-[#4C5649]">
                  <div className="flex justify-between">
                    <span>Subtotal (sample prices)</span>
                    <span>&#8377;{subtotal}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Estimated GST (5%)</span>
                    <span>&#8377;{tax}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>
                      {orderType === 'pickup'
                        ? 'Self Pickup'
                        : subtotal >= 800
                        ? 'Delivery (Free above ₹800)'
                        : 'Delivery'}
                    </span>
                    <span>&#8377;{effectiveDeliveryFee}</span>
                  </div>
                  <div className="sage-divider my-2" />
                  <div className="flex justify-between font-display text-2xl font-semibold text-[#354A35]">
                    <span>Total</span>
                    <span>&#8377;{total}</span>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        )}
      </section>
    </div>
  );
}
