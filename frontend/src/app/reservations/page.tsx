'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, Calendar, Clock, Sparkles, Users } from 'lucide-react';
import { fetchReservationAvailability, submitReservation } from '@/lib/api';
import { useCustomerAuth } from '@/context/CustomerAuthContext';
import { FadeUp, ParallaxImage, TextReveal } from '@/components/MotionPrimitives';
import type { AvailabilitySlot, ReservationRecord } from '@/lib/types';

const SEATING_ZONES = [
  'Main Dining Hall',
  'Banana-Leaf Courtyard',
  'Private Alcove (6–12 guests)',
  'Coastal Chef Counter',
];

function getKolkataToday() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

export default function ReservationsPage() {
  const { customer } = useCustomerAuth();
  const today = getKolkataToday();

  const [guestName, setGuestName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [date, setDate] = useState(today);
  const [time, setTime] = useState('7:30 PM');
  const [partySize, setPartySize] = useState(4);
  const [seatingZone, setSeatingZone] = useState(SEATING_ZONES[0]);
  const [occasion, setOccasion] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');

  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<{
    reservation: ReservationRecord;
    mode: string;
    notice?: string;
  } | null>(null);

  useEffect(() => {
    if (customer) {
      setGuestName((v) => v || customer.name);
      setEmail((v) => v || customer.email);
      setPhone((v) => v || customer.phone);
    }
  }, [customer]);

  useEffect(() => {
    setLoadingSlots(true);
    fetchReservationAvailability(date)
      .then((res) => {
        setSlots(res.slots);
        setTime((currentTime) => {
          const currentOk = res.slots.find((s) => s.time === currentTime && s.available);
          if (currentOk) return currentTime;
          const firstAvail = res.slots.find((s) => s.available);
          return firstAvail ? firstAvail.time : currentTime;
        });
      })
      .catch(() => setSlots([]))
      .finally(() => setLoadingSlots(false));
  }, [date]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await submitReservation({
        guestName: guestName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        date,
        time,
        partySize,
        seatingZone,
        occasion: occasion.trim(),
        specialRequests: specialRequests.trim(),
      });
      setConfirmation(res);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not submit reservation.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-[#E5E8CE] pt-28 pb-24 text-[#292E27]">
      <section className="mx-auto max-w-6xl px-6 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <FadeUp>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-[#789575]">
              Table Reservations (IST)
            </p>
          </FadeUp>
          <TextReveal
            as="h1"
            text="Reservations"
            className="font-display text-5xl font-semibold text-[#354A35] sm:text-6xl"
          />
          <FadeUp delay={0.12}>
            <p className="mt-4 text-sm text-[#4C5649] sm:text-base">
              Real-time seat capacity checks in the <strong>Asia/Kolkata</strong> timezone prevent
              past-date bookings and overbooking.
            </p>
          </FadeUp>
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="space-y-6 lg:col-span-5">
            <ParallaxImage
              src="/images/andhra-meals.jpg"
              alt="Banana-leaf dining table prepared at RUCHULU"
              className="aspect-[4/3] rounded-3xl border border-[#354A35]/12 shadow-lg"
              imgClassName="food-photo"
              offset={18}
            />
            <div className="rounded-3xl bg-[#354A35] p-7 text-[#E5E8CE]">
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-[#E5E8CE]/80">
                <Sparkles className="h-3.5 w-3.5" /> Dining Hours (IST)
              </p>
              <dl className="mt-4 space-y-3 text-sm text-[#E5E8CE]/85">
                <div className="flex justify-between border-b border-[#E5E8CE]/15 pb-2">
                  <dt>Morning Tiffins</dt>
                  <dd>7:30 AM – 10:30 AM</dd>
                </div>
                <div className="flex justify-between border-b border-[#E5E8CE]/15 pb-2">
                  <dt>Banana-Leaf Lunch</dt>
                  <dd>12:00 PM – 3:30 PM</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Dinner Service</dt>
                  <dd>6:30 PM – 10:30 PM</dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
            {confirmation ? (
              <motion.div
                key="confirmation"
                initial={{ opacity: 0, scale: 0.96, y: 14 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                className="rounded-3xl border border-[#354A35]/20 bg-[#FFFFFF] p-8 text-center shadow-lg sm:p-10"
              >
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#E5E8CE]">
                  <svg viewBox="0 0 40 40" className="h-10 w-10" fill="none" aria-hidden="true">
                    <motion.path
                      d="M9 21L16.5 28.5L31 12"
                      stroke="#354A35"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.6, delay: 0.15, ease: 'easeOut' }}
                    />
                  </svg>
                </div>
                <p className="mt-4 text-xs font-semibold uppercase tracking-[0.24em] text-[#789575]">
                  Reservation Recorded ({confirmation.mode})
                </p>
                <h2 className="font-display mt-2 text-4xl font-semibold text-[#354A35]">
                  {confirmation.reservation.confirmationCode}
                </h2>
                <div className="mx-auto mt-5 grid max-w-md grid-cols-3 gap-3 rounded-2xl bg-[#E5E8CE]/60 p-4 text-xs">
                  <div>
                    <p className="uppercase tracking-wider text-[#4C5649]">Date</p>
                    <p className="mt-1 font-semibold text-[#354A35]">{confirmation.reservation.date}</p>
                  </div>
                  <div>
                    <p className="uppercase tracking-wider text-[#4C5649]">Time</p>
                    <p className="mt-1 font-semibold text-[#354A35]">{confirmation.reservation.time}</p>
                  </div>
                  <div>
                    <p className="uppercase tracking-wider text-[#4C5649]">Guests</p>
                    <p className="mt-1 font-semibold text-[#354A35]">{confirmation.reservation.partySize}</p>
                  </div>
                </div>
                <p className="mt-4 text-sm text-[#4C5649]">
                  We look forward to hosting <strong>{confirmation.reservation.guestName}</strong> in our{' '}
                  <strong>{confirmation.reservation.seatingZone}</strong>.
                </p>
                {confirmation.notice && (
                  <p className="mt-4 rounded-xl bg-[#E5E8CE] p-3 text-xs text-[#292E27]">
                    {confirmation.notice}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => setConfirmation(null)}
                  className="mt-7 rounded-full bg-[#354A35] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#E5E8CE] transition hover:bg-[#789575] hover:text-[#FFFFFF]"
                >
                  Make Another Reservation
                </button>
              </motion.div>
            ) : (
              <motion.form
                key="form"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.32 }}
                onSubmit={handleSubmit}
                className="space-y-5 rounded-3xl border border-[#354A35]/12 bg-[#FFFFFF] p-6 shadow-sm sm:p-8"
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="res-name" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#4C5649]">
                      Guest Name *
                    </label>
                    <input
                      id="res-name"
                      type="text"
                      required
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder="Karthikeya Rao"
                      className="w-full rounded-xl border border-[#354A35]/18 bg-[#E5E8CE]/35 px-4 py-3 text-sm focus:border-[#354A35] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="res-phone" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#4C5649]">
                      Phone Number *
                    </label>
                    <input
                      id="res-phone"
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
                  <label htmlFor="res-email" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#4C5649]">
                    Email Address *
                  </label>
                  <input
                    id="res-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="guest@example.com"
                    className="w-full rounded-xl border border-[#354A35]/18 bg-[#E5E8CE]/35 px-4 py-3 text-sm focus:border-[#354A35] focus:outline-none"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="res-date" className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#4C5649]">
                      <Calendar className="h-3.5 w-3.5 text-[#789575]" /> Date (IST) *
                    </label>
                    <input
                      id="res-date"
                      type="date"
                      required
                      min={today}
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full rounded-xl border border-[#354A35]/18 bg-[#E5E8CE]/35 px-3 py-3 text-sm focus:border-[#354A35] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="res-size" className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#4C5649]">
                      <Users className="h-3.5 w-3.5 text-[#789575]" /> Guests *
                    </label>
                    <select
                      id="res-size"
                      value={partySize}
                      onChange={(e) => setPartySize(Number(e.target.value))}
                      className="w-full rounded-xl border border-[#354A35]/18 bg-[#E5E8CE]/35 px-3 py-3 text-sm focus:border-[#354A35] focus:outline-none"
                    >
                      {[1, 2, 3, 4, 5, 6, 8, 10, 12, 16].map((n) => (
                        <option key={n} value={n}>
                          {n} {n === 1 ? 'Guest' : 'Guests'}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Live available time slots */}
                <div>
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#4C5649]">
                    <Clock className="h-3.5 w-3.5 text-[#789575]" /> Available Time Slots
                    {loadingSlots && <span className="text-[10px] font-normal">(checking...)</span>}
                  </p>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {slots.map((slot) => {
                      const active = time === slot.time;
                      const disabled = !slot.available || slot.remaining < partySize;
                      return (
                        <button
                          key={slot.time}
                          type="button"
                          disabled={disabled}
                          onClick={() => setTime(slot.time)}
                          className={`rounded-xl border px-3 py-2 text-left text-xs transition ${
                            active
                              ? 'border-[#354A35] bg-[#354A35] text-[#E5E8CE]'
                              : disabled
                              ? 'cursor-not-allowed border-[#354A35]/10 bg-[#E5E8CE]/30 text-[#4C5649]/50 line-through'
                              : 'border-[#354A35]/18 bg-[#E5E8CE]/35 text-[#354A35] hover:border-[#354A35]'
                          }`}
                        >
                          <p className="font-semibold">{slot.time}</p>
                          <p className="text-[10px] opacity-80">
                            {slot.reason === 'past'
                              ? 'Passed'
                              : slot.remaining < partySize
                              ? 'Full'
                              : `${slot.remaining} seats left`}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="res-zone" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#4C5649]">
                      Preferred Seating
                    </label>
                    <select
                      id="res-zone"
                      value={seatingZone}
                      onChange={(e) => setSeatingZone(e.target.value)}
                      className="w-full rounded-xl border border-[#354A35]/18 bg-[#E5E8CE]/35 px-3 py-3 text-sm focus:border-[#354A35] focus:outline-none"
                    >
                      {SEATING_ZONES.map((z) => (
                        <option key={z} value={z}>{z}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="res-occasion" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#4C5649]">
                      Occasion (optional)
                    </label>
                    <input
                      id="res-occasion"
                      type="text"
                      value={occasion}
                      onChange={(e) => setOccasion(e.target.value)}
                      placeholder="Birthday, Family Lunch..."
                      className="w-full rounded-xl border border-[#354A35]/18 bg-[#E5E8CE]/35 px-4 py-3 text-sm focus:border-[#354A35] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="res-requests" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#4C5649]">
                    Special Requests / Dietary Notes
                  </label>
                  <textarea
                    id="res-requests"
                    rows={3}
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    placeholder="Banana-leaf group feast, mild spice..."
                    className="w-full rounded-xl border border-[#354A35]/18 bg-[#E5E8CE]/35 px-4 py-3 text-sm focus:border-[#354A35] focus:outline-none"
                  />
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
                  className="w-full rounded-full bg-[#354A35] px-6 py-4 text-xs font-bold uppercase tracking-[0.18em] text-[#E5E8CE] transition hover:bg-[#789575] hover:text-[#FFFFFF] disabled:opacity-55"
                >
                  {submitting ? 'Confirming Availability...' : 'Request Table Reservation'}
                </button>
              </motion.form>
            )}
            </AnimatePresence>
          </div>
        </div>
      </section>
    </div>
  );
}
