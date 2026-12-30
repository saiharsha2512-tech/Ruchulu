'use client';

import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { LUXURY_EASE } from '@/components/MotionPrimitives';

export default function Template({ children }: { children: React.ReactNode }) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <>{children}</>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: LUXURY_EASE }}
    >
      {children}
    </motion.div>
  );
}
