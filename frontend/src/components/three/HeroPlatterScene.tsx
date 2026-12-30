'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { LUXURY_EASE } from '../MotionPrimitives';

/**
 * Editorial real-photography Hero Andhra Platter presentation
 * with GPU MotionValue mouse-tilt perspective & floating depth (zero re-renders on pointer move).
 */
export function HeroPlatterScene({ scrollProgress = 0 }: { scrollProgress?: number }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const [canHover, setCanHover] = useState(false);

  const rawRx = useMotionValue(0);
  const rawRy = useMotionValue(0);
  const rotateX = useSpring(rawRx, { stiffness: 180, damping: 22 });
  const rotateY = useSpring(rawRy, { stiffness: 180, damping: 22 });

  useEffect(() => {
    setCanHover(window.matchMedia('(hover: hover) and (pointer: fine)').matches);
  }, []);

  function handleMove(e: React.MouseEvent<HTMLDivElement>) {
    if (prefersReduced || !canHover || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    rawRx.set(-py * 10);
    rawRy.set(px * 10);
  }

  function handleLeave() {
    rawRx.set(0);
    rawRy.set(0);
  }

  const parallaxY = prefersReduced ? 0 : scrollProgress * -44;

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{ perspective: '1200px' }}
      className="relative mx-auto flex h-[380px] w-full max-w-[540px] items-center justify-center sm:h-[480px] lg:h-[540px]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 rounded-full border border-[#789575]/28 sm:inset-3"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-2 hidden rounded-full border border-dashed border-[#354A35]/14 lg:block"
      />

      <motion.div
        initial={prefersReduced ? false : { opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1, y: parallaxY }}
        transition={{
          opacity: { duration: 0.85, ease: LUXURY_EASE },
          scale: { duration: 0.9, ease: LUXURY_EASE },
          y: { type: 'tween', duration: 0.08 },
        }}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className="relative aspect-square w-[82%] max-w-[440px] rounded-full border-[10px] border-[#FFFFFF] shadow-[0_32px_75px_rgba(53,74,53,0.22)] will-change-transform sm:border-[12px]"
      >
        <div className="relative h-full w-full overflow-hidden rounded-full bg-[#DCE0C2]">
          <Image
            src="/images/hero-feast.jpg"
            alt="Authentic Andhra banana-leaf feast platter"
            fill
            priority
            sizes="(max-width: 640px) 82vw, (max-width: 1024px) 440px, 460px"
            className="food-photo object-cover"
          />
        </div>

        <motion.div
          animate={prefersReduced ? undefined : { y: [0, -7, 0] }}
          transition={{ repeat: Infinity, duration: 5.5, ease: 'easeInOut' }}
          style={{ transform: 'translateZ(36px)' }}
          className="absolute -bottom-3 -left-4 h-24 w-24 overflow-hidden rounded-full border-4 border-[#FFFFFF] shadow-[0_14px_34px_rgba(53,74,53,0.24)] sm:-left-7 sm:h-28 sm:w-28"
        >
          <Image
            src="/images/chepala-pulusu.jpg"
            alt="Nellore Chepala Pulusu"
            fill
            sizes="120px"
            className="food-photo object-cover"
          />
        </motion.div>

        <motion.div
          animate={prefersReduced ? undefined : { y: [0, 7, 0] }}
          transition={{ repeat: Infinity, duration: 6.2, ease: 'easeInOut', delay: 0.6 }}
          style={{ transform: 'translateZ(28px)' }}
          className="absolute -top-2 -right-3 h-20 w-20 overflow-hidden rounded-full border-4 border-[#FFFFFF] shadow-[0_14px_32px_rgba(53,74,53,0.22)] sm:-right-6 sm:h-24 sm:w-24"
        >
          <Image
            src="/images/andhra-meals.jpg"
            alt="Traditional Andhra Meals"
            fill
            sizes="100px"
            className="food-photo object-cover"
          />
        </motion.div>
      </motion.div>
    </div>
  );
}
