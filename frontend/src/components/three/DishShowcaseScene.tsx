'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { LUXURY_EASE } from '../MotionPrimitives';

/**
 * Editorial real-photography Signature Dish showcase
 * with smooth crossfade transitions & GPU MotionValue perspective mouse hover.
 */
export function DishShowcaseScene({
  imageUrl,
  dishName,
}: {
  imageUrl: string;
  dishName: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const [canHover, setCanHover] = useState(false);

  const rawRx = useMotionValue(0);
  const rawRy = useMotionValue(0);
  const rotateX = useSpring(rawRx, { stiffness: 200, damping: 24 });
  const rotateY = useSpring(rawRy, { stiffness: 200, damping: 24 });

  useEffect(() => {
    setCanHover(window.matchMedia('(hover: hover) and (pointer: fine)').matches);
  }, []);

  function handleMove(e: React.MouseEvent<HTMLDivElement>) {
    if (prefersReduced || !canHover || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    rawRx.set(-py * 8);
    rawRy.set(px * 8);
  }

  function handleLeave() {
    rawRx.set(0);
    rawRy.set(0);
  }

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{ perspective: '1100px' }}
      className="relative mx-auto flex h-[340px] w-full items-center justify-center sm:h-[420px]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute aspect-square w-[82%] max-w-[360px] rounded-full border border-[#789575]/30"
      />

      <motion.div
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className="relative aspect-[4/3] w-full max-w-[460px] overflow-hidden rounded-[2rem] border-8 border-[#FFFFFF] bg-[#DCE0C2] shadow-[0_28px_65px_rgba(53,74,53,0.18)] will-change-transform"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={dishName}
            initial={prefersReduced ? false : { opacity: 0.15, scale: 1.06 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={prefersReduced ? undefined : { opacity: 0.15, scale: 0.97 }}
            transition={{ duration: 0.45, ease: LUXURY_EASE }}
            className="relative h-full w-full"
          >
            <Image
              src={imageUrl}
              alt={`${dishName} — authentic Andhra dish`}
              fill
              sizes="(max-width: 768px) 92vw, 460px"
              className="food-photo object-cover"
              loading="lazy"
            />
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
