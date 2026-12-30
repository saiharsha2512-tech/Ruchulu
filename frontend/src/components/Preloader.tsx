'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { BrandMark } from './BrandMark';

export function Preloader() {
  const [visible, setVisible] = useState(false);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (prefersReduced) return;
    try {
      if (window.sessionStorage.getItem('ruchulu_seen_v2')) return;
      setVisible(true);
      const timer = window.setTimeout(() => {
        setVisible(false);
        window.sessionStorage.setItem('ruchulu_seen_v2', '1');
      }, 1050);
      return () => window.clearTimeout(timer);
    } catch {
      return;
    }
  }, [prefersReduced]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="status"
          aria-label="Loading RUCHULU"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } }}
          onClick={() => setVisible(false)}
          className="fixed inset-0 z-[100] flex cursor-pointer flex-col items-center justify-center bg-[#354A35] text-[#E5E8CE]"
        >
          <motion.div
            initial={{ scale: 0.88, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center gap-4"
          >
            <BrandMark className="h-14 w-14" color="#E5E8CE" />
            <span className="font-display text-4xl tracking-[0.28em] text-[#FFFFFF] sm:text-5xl">
              RUCHULU
            </span>
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="h-[1px] w-40 origin-center bg-[#E5E8CE]/60"
            />
            <span className="text-[11px] uppercase tracking-[0.34em] text-[#E5E8CE]/90">
              A Taste of Andhra
            </span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
