'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import { AlertCircle, ArrowRight, CheckCircle2, Eye, EyeOff, Lock } from 'lucide-react';
import { useCustomerAuth } from '@/context/CustomerAuthContext';
import { LUXURY_EASE } from '@/components/MotionPrimitives';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useCustomerAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }
    setSubmitting(true);
    try {
      await login(email.trim(), password, rememberMe);
      setSuccess(true);
      setTimeout(() => router.push('/account'), 650);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-[#E5E8CE] px-6 pt-32 pb-24 text-[#292E27]">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: LUXURY_EASE }}
        className="mx-auto max-w-md rounded-3xl border border-[#354A35]/14 bg-[#FFFFFF] p-8 shadow-[0_24px_60px_rgba(53,74,53,0.1)] sm:p-10"
      >
        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-[#354A35] text-[#E5E8CE]">
          <Lock className="h-5 w-5" />
        </div>
        <p className="text-xs font-semibold uppercase tracking-[0.26em] text-[#789575]">
          Welcome Back
        </p>
        <h1 className="font-display mt-1 text-4xl font-semibold text-[#354A35]">
          Sign In
        </h1>
        <p className="mt-2 text-sm text-[#4C5649]">
          Access your saved profile, order history, tracking, and table reservations.
        </p>

        {success && (
          <div role="status" className="mt-5 flex items-center gap-2 rounded-xl bg-[#E5E8CE] px-4 py-3 text-sm font-medium text-[#354A35]">
            <CheckCircle2 className="h-4 w-4 text-[#789575]" />
            <span>Signed in! Redirecting to your account...</span>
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
            <label htmlFor="login-email" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#4C5649]">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-[#354A35]/20 bg-[#E5E8CE]/35 px-4 py-3 text-sm text-[#292E27] focus:border-[#354A35] focus:outline-none"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="login-password" className="text-xs font-semibold uppercase tracking-wider text-[#4C5649]">
                Password
              </label>
              <Link
                href="/forgot-password"
                className="text-xs font-medium text-[#789575] underline-offset-4 hover:text-[#354A35] hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-[#354A35]/20 bg-[#E5E8CE]/35 py-3 pr-11 pl-4 text-sm text-[#292E27] focus:border-[#354A35] focus:outline-none"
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
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-sm text-[#4C5649]">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="accent-[#354A35]"
            />
            Remember me for 30 days
          </label>

          <button
            type="submit"
            disabled={submitting || success}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#354A35] py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-[#E5E8CE] transition hover:bg-[#789575] hover:text-[#FFFFFF] disabled:opacity-55"
          >
            {submitting ? 'Signing In...' : 'Sign In'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="sage-divider my-6" />

        <p className="text-center text-sm text-[#4C5649]">
          New to RUCHULU?{' '}
          <Link href="/register" className="font-semibold text-[#354A35] underline-offset-4 hover:underline">
            Create an account
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
