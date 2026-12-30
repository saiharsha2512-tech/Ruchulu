'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { AlertCircle, ArrowLeft, CheckCircle2, KeyRound } from 'lucide-react';
import { requestPasswordReset, resetPassword } from '@/lib/api';
import { LUXURY_EASE } from '@/components/MotionPrimitives';

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<'request' | 'reset'>('request');
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [devToken, setDevToken] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function handleRequest(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setSubmitting(true);
    try {
      const res = await requestPasswordReset(email.trim());
      setNotice(res.message);
      if (res.devResetToken) {
        setDevToken(res.devResetToken);
        setToken(res.devResetToken);
      }
      setStep('reset');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleReset(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await resetPassword({
        email: email.trim(),
        token: token.trim(),
        newPassword,
        confirmPassword,
      });
      setNotice(res.message);
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not reset password.');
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
          <KeyRound className="h-5 w-5" />
        </div>
        <p className="text-xs font-semibold uppercase tracking-[0.26em] text-[#789575]">
          Account Recovery
        </p>
        <h1 className="font-display mt-1 text-4xl font-semibold text-[#354A35]">
          {step === 'request' ? 'Forgot Password' : 'Reset Password'}
        </h1>
        <p className="mt-2 text-sm text-[#4C5649]">
          {step === 'request'
            ? 'Enter your registered email to receive a secure password reset token.'
            : 'Enter your reset token and choose a new strong password.'}
        </p>

        {notice && (
          <div role="status" className="mt-5 flex items-start gap-2 rounded-xl bg-[#E5E8CE] px-4 py-3 text-sm text-[#354A35]">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#789575]" />
            <span>{notice}</span>
          </div>
        )}

        {devToken && !done && (
          <div className="mt-3 rounded-xl border border-[#354A35]/20 bg-[#E5E8CE]/60 p-3 text-xs text-[#292E27]">
            <strong>Local Dev Mode Token:</strong> <code className="break-all">{devToken}</code>
          </div>
        )}

        {error && (
          <div role="alert" className="mt-5 flex items-start gap-2 rounded-xl border border-[#354A35]/25 bg-[#E5E8CE] px-4 py-3 text-sm text-[#292E27]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#354A35]" />
            <span>{error}</span>
          </div>
        )}

        {done ? (
          <Link
            href="/login"
            className="mt-6 flex w-full items-center justify-center rounded-full bg-[#354A35] py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-[#E5E8CE] transition hover:bg-[#789575] hover:text-[#FFFFFF]"
          >
            Return to Sign In
          </Link>
        ) : step === 'request' ? (
          <form onSubmit={handleRequest} className="mt-6 space-y-4">
            <div>
              <label htmlFor="fp-email" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#4C5649]">
                Email Address
              </label>
              <input
                id="fp-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-[#354A35]/20 bg-[#E5E8CE]/35 px-4 py-3 text-sm focus:border-[#354A35] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-full bg-[#354A35] py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-[#E5E8CE] transition hover:bg-[#789575] hover:text-[#FFFFFF] disabled:opacity-55"
            >
              {submitting ? 'Sending...' : 'Request Reset Token'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleReset} className="mt-6 space-y-4">
            <div>
              <label htmlFor="rp-token" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#4C5649]">
                Reset Token
              </label>
              <input
                id="rp-token"
                type="text"
                required
                value={token}
                onChange={(e) => setToken(e.target.value)}
                className="w-full rounded-xl border border-[#354A35]/20 bg-[#E5E8CE]/35 px-4 py-3 text-sm focus:border-[#354A35] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="rp-new" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#4C5649]">
                New Password
              </label>
              <input
                id="rp-new"
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="8+ chars, upper, lower & number"
                className="w-full rounded-xl border border-[#354A35]/20 bg-[#E5E8CE]/35 px-4 py-3 text-sm focus:border-[#354A35] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="rp-confirm" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#4C5649]">
                Confirm New Password
              </label>
              <input
                id="rp-confirm"
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-xl border border-[#354A35]/20 bg-[#E5E8CE]/35 px-4 py-3 text-sm focus:border-[#354A35] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-full bg-[#354A35] py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-[#E5E8CE] transition hover:bg-[#789575] hover:text-[#FFFFFF] disabled:opacity-55"
            >
              {submitting ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        )}

        <Link
          href="/login"
          className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#4C5649] hover:text-[#354A35]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Sign In
        </Link>
      </motion.div>
    </div>
  );
}
