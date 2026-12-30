'use client';

import React, { useEffect, useState } from 'react';
import { Info } from 'lucide-react';
import { fetchHealth } from '@/lib/api';

export function SampleModeBanner({ compact = false }: { compact?: boolean }) {
  const [mode, setMode] = useState<string>('checking');

  useEffect(() => {
    fetchHealth().then((h) => setMode(h.mode));
  }, []);

  if (mode === 'mongodb' && compact) return null;

  return (
    <div
      className={`flex items-center gap-2.5 rounded-2xl border border-[#354A35]/15 bg-[#FFFFFF]/80 px-4 py-2.5 text-xs text-[#4C5649] ${
        compact ? '' : 'mx-auto max-w-4xl'
      }`}
    >
      <Info className="h-4 w-4 shrink-0 text-[#789575]" />
      <p>
        {mode === 'mongodb' ? (
          <>
            <strong className="text-[#354A35]">Connected to MongoDB Atlas.</strong> Prices marked &ldquo;Sample price&rdquo; are editable in Admin. Online payments are Razorpay-ready.
          </>
        ) : (
          <>
            <strong className="text-[#354A35]">Preview &amp; Test Mode:</strong> Editable sample prices &amp;{' '}
            {mode === 'sample'
              ? 'temporary Express memory store (add MONGODB_URI in backend/.env for persistent Atlas storage).'
              : 'local preview catalogue.'}{' '}
            No live payments are charged.
          </>
        )}
      </p>
    </div>
  );
}
