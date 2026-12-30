'use client';

import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { submitContact } from '@/lib/api';
import { SampleModeBanner } from '@/components/SampleModeBanner';
import { FadeUp, TextReveal } from '@/components/MotionPrimitives';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('General Enquiry');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await submitContact({ name, email, phone, subject, message });
      setSent(res.notice || 'Thank you for reaching out. Your message has been recorded.');
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
    } catch (err) {
      setError(
        err instanceof Error
          ? `${err.message}. Please ensure the backend server is running.`
          : 'Could not send message.'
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
              Contact &amp; Location
            </p>
          </FadeUp>
          <TextReveal
            as="h1"
            text="Contact"
            className="font-display text-5xl font-semibold text-[#354A35] sm:text-6xl"
          />
          <FadeUp delay={0.12}>
            <p className="mt-4 text-sm text-[#4C5649] sm:text-base">
              Questions about private banana-leaf feasts, catering, spice preferences, or feedback?
              Send us a note below.
            </p>
          </FadeUp>
        </div>

        <div className="mt-8">
          <SampleModeBanner />
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-3xl bg-[#354A35] p-8 text-[#E5E8CE]">
              <h2 className="font-display text-3xl font-semibold text-[#FFFFFF]">
                Find Our Dining Room
              </h2>
              <p className="mt-2 text-xs uppercase tracking-[0.2em] text-[#E5E8CE]/65">
                Sample address until launch details are finalized
              </p>

              <div className="mt-6 space-y-5 text-sm text-[#E5E8CE]/88">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#E5E8CE]" />
                  <div>
                    <p className="font-semibold text-[#FFFFFF]">RUCHULU Jubilee Hills</p>
                    <p>Road No. 36, Jubilee Hills, Hyderabad, Telangana 500033 (Sample)</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#E5E8CE]" />
                  <div>
                    <p className="font-semibold text-[#FFFFFF]">Phone</p>
                    <p>+91 40 2355 0108 (Sample)</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#E5E8CE]" />
                  <div>
                    <p className="font-semibold text-[#FFFFFF]">Email</p>
                    <p>namaskaram@ruchulu.example</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#E5E8CE]" />
                  <div>
                    <p className="font-semibold text-[#FFFFFF]">Hours</p>
                    <p>Daily: 7:30 AM – 10:30 AM &bull; 12:00 PM – 10:30 PM</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-[#354A35]/12 bg-[#FFFFFF] p-6">
              <div className="flex aspect-[16/9] flex-col items-center justify-center rounded-2xl bg-[#E5E8CE]/60 p-6 text-center">
                <MapPin className="h-9 w-9 text-[#354A35]" />
                <p className="font-display mt-2 text-2xl font-semibold text-[#354A35]">
                  Jubilee Hills, Hyderabad
                </p>
                <p className="mt-1 text-xs text-[#4C5649]">
                  Embed your live Google Maps pin once your restaurant address is finalized.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="space-y-5 rounded-3xl border border-[#354A35]/12 bg-[#FFFFFF] p-6 shadow-sm sm:p-8"
            >
              <h2 className="font-display text-3xl font-semibold text-[#354A35]">
                Send a Message
              </h2>

              {sent && (
                <div
                  role="status"
                  className="flex items-start gap-2.5 rounded-xl bg-[#E5E8CE] p-4 text-sm text-[#354A35]"
                >
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#789575]" />
                  <span>{sent}</span>
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-[#354A35]/25 bg-[#E5E8CE] p-4 text-sm text-[#292E27]"
                >
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#354A35]" />
                  <span>{error}</span>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="cnt-name" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#4C5649]">
                    Name *
                  </label>
                  <input
                    id="cnt-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full rounded-xl border border-[#354A35]/18 bg-[#E5E8CE]/35 px-4 py-3 text-sm focus:border-[#354A35] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="cnt-email" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#4C5649]">
                    Email *
                  </label>
                  <input
                    id="cnt-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-[#354A35]/18 bg-[#E5E8CE]/35 px-4 py-3 text-sm focus:border-[#354A35] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="cnt-phone" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#4C5649]">
                    Phone (optional)
                  </label>
                  <input
                    id="cnt-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98480 00000"
                    className="w-full rounded-xl border border-[#354A35]/18 bg-[#E5E8CE]/35 px-4 py-3 text-sm focus:border-[#354A35] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="cnt-subject" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#4C5649]">
                    Subject
                  </label>
                  <select
                    id="cnt-subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full rounded-xl border border-[#354A35]/18 bg-[#E5E8CE]/35 px-3 py-3 text-sm focus:border-[#354A35] focus:outline-none"
                  >
                    <option>General Enquiry</option>
                    <option>Private Event / Catering</option>
                    <option>Table Reservation Help</option>
                    <option>Feedback</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="cnt-message" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#4C5649]">
                  Message *
                </label>
                <textarea
                  id="cnt-message"
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="How can we welcome you?"
                  className="w-full rounded-xl border border-[#354A35]/18 bg-[#E5E8CE]/35 px-4 py-3 text-sm focus:border-[#354A35] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-full bg-[#354A35] px-6 py-4 text-xs font-bold uppercase tracking-[0.18em] text-[#E5E8CE] transition hover:bg-[#789575] hover:text-[#FFFFFF] disabled:opacity-55"
              >
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
