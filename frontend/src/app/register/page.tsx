'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import { AlertCircle, ArrowRight, CheckCircle2, Eye, EyeOff, UserPlus } from 'lucide-react';
import { useCustomerAuth } from '@/context/CustomerAuthContext';
import { LUXURY_EASE } from '@/components/MotionPrimitives';

function getStrength(pw: string) {
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score += 1;
  if (/\d/.test(pw)) score += 1;
  if (/[^a-zA-Z0-9]/.test(pw)) score += 1;
  return score;
}

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useCustomerAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const strength = getStrength(password);
  const strengthLabels = ['Too weak', 'Weak', 'Fair', 'Strong', 'Very strong'];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 8) {
      setError('Please enter a valid phone number.');
      return;
    }
    if (password.length < 8 || !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/\d/.test(password)) {
      setError('Password must be 8+ characters with uppercase, lowercase, and a number.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!termsAccepted) {
      setError('Please accept the Terms and Conditions to create your account.');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
        confirmPassword,
        termsAccepted,
      });
      setSuccess(true);
      setTimeout(() => router.push('/account'), 750);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create account.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-[#E5E8CE] px-6 pt-30 pb-24 text-[#292E27]">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: LUXURY_EASE }}
        className="mx-auto max-w-lg rounded-3xl border border-[#354A35]/14 bg-[#FFFFFF] p-8 shadow-[0_24px_60px_rgba(53,74,53,0.1)] sm:p-10"
      >
        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-[#354A35] text-[#E5E8CE]">
          <UserPlus className="h-5 w-5" />
        </div>
        <p className="text-xs font-semibold uppercase tracking-[0.26em] text-[#789575]">
          Join RUCHULU
        </p>
        <h1 className="font-display mt-1 text-4xl font-semibold text-[#354A35]">
          Create Account
        </h1>
        <p className="mt-2 text-sm text-[#4C5649]">
          Save your address, track every order securely, and manage table reservations effortlessly.
        </p>

        {success && (
          <div role="status" className="mt-5 flex items-center gap-2 rounded-xl bg-[#E5E8CE] px-4 py-3 text-sm font-medium text-[#354A35]">
            <CheckCircle2 className="h-4 w-4 text-[#789575]" />
            <span>Account created! Opening your dashboard...</span>
          </div>
        )}

        {error && (
          <div role="alert" className="mt-5 flex items-start gap-2 rounded-xl border border-[#354A35]/25 bg-[#E5E8CE] px-4 py-3 text-sm text-[#292E27]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#354A35]" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          <div>
            <label htmlFor="reg-name" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#4C5649]">
              Full Name *
            </label>
            <input
              id="reg-name"
              type="text"
              required
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Sravani Reddy"
              className="w-full rounded-xl border border-[#354A35]/20 bg-[#E5E8CE]/35 px-4 py-3 text-sm focus:border-[#354A35] focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="reg-email" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#4C5649]">
                Email Address *
              </label>
              <input
                id="reg-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-[#354A35]/20 bg-[#E5E8CE]/35 px-4 py-3 text-sm focus:border-[#354A35] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="reg-phone" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#4C5649]">
                Phone Number *
              </label>
              <input
                id="reg-phone"
                type="tel"
                required
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98480 00000"
                className="w-full rounded-xl border border-[#354A35]/20 bg-[#E5E8CE]/35 px-4 py-3 text-sm focus:border-[#354A35] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-password" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#4C5649]">
              Password *
            </label>
            <div className="relative">
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="8+ chars, upper, lower & number"
                className="w-full rounded-xl border border-[#354A35]/20 bg-[#E5E8CE]/35 py-3 pr-11 pl-4 text-sm focus:border-[#354A35] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute top-1/2 right-3 -translate-y-1/2 p-1 text-[#4C5649] hover:text-[#354A35]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {password.length > 0 && (
              <div className="mt-2">
                <div className="flex gap-1">
                  {[1, 2, 3, 4].map((level) => (
                    <span
                      key={level}
                      className={`h-1.5 flex-1 rounded-full transition-colors ${
                        strength >= level ? 'bg-[#354A35]' : 'bg-[#E5E8CE]'
                      }`}
                    />
                  ))}
                </div>
                <p className="mt-1 text-[11px] text-[#4C5649]">
                  Strength: <strong>{strengthLabels[strength]}</strong>
                </p>
              </div>
            )}
          </div>

          <div>
            <label htmlFor="reg-confirm" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#4C5649]">
              Confirm Password *
            </label>
            <input
              id="reg-confirm"
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter password"
              className="w-full rounded-xl border border-[#354A35]/20 bg-[#E5E8CE]/35 px-4 py-3 text-sm focus:border-[#354A35] focus:outline-none"
            />
          </div>

          <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-[#4C5649]">
            <input
              type="checkbox"
              checked={termsAccepted}
              onChange={(e) => setTermsAccepted(e.target.checked)}
              className="mt-0.5 accent-[#354A35]"
            />
            <span>
              I accept the RUCHULU Terms and Conditions and acknowledge my account is protected via
              encrypted HTTP-only session cookies.
            </span>
          </label>

          <button
            type="submit"
            disabled={submitting || success}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#354A35] py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-[#E5E8CE] transition hover:bg-[#789575] hover:text-[#FFFFFF] disabled:opacity-55"
          >
            {submitting ? 'Creating Account...' : 'Create Account'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="sage-divider my-6" />

        <p className="text-center text-sm text-[#4C5649]">
          Already have an account?{' '}
          <Link href="/login" className="font-semibold text-[#354A35] underline-offset-4 hover:underline">
            Sign in
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
