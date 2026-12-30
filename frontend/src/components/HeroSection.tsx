'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowDown, ArrowRight, Sparkles } from 'lucide-react';
import { LUXURY_EASE } from './MotionPrimitives';
import { MagneticButton } from './three/InteractiveControls';

gsap.registerPlugin(ScrollTrigger);

const HeroPlatterScene = dynamic(
  () => import('./three/HeroPlatterScene').then((m) => m.HeroPlatterScene),
  {
    ssr: false,
    loading: () => (
      <div className="mx-auto flex aspect-square w-full max-w-[460px] items-center justify-center rounded-full border border-[#354A35]/15 bg-[#FFFFFF]/40">
        <div className="h-12 w-12 animate-spin rounded-full border-2 border-[#789575] border-t-[#354A35]" />
      </div>
    ),
  }
);

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (prefersReduced || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          setScrollProgress(self.progress);
        },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [prefersReduced]);

  return (
    <section
      ref={sectionRef}
      className="bg-sage-grain relative flex min-h-[100svh] items-center overflow-hidden bg-[#E5E8CE] pt-24 pb-16 text-[#292E27]"
    >
      {/* Subtle botanical architectural framing circles */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 h-[520px] w-[520px] rounded-full border border-[#789575]/20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 -left-24 h-[380px] w-[380px] rounded-full border border-[#354A35]/12"
      />

      <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-8 px-6 sm:px-8 lg:grid-cols-12 lg:gap-10">
        {/* Left editorial typography */}
        <div className="text-center lg:col-span-5 lg:text-left">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.08, ease: LUXURY_EASE }}
            className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#354A35]/20 bg-[#FFFFFF]/75 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.26em] text-[#354A35]"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#789575]" />
            <span>Interactive 3D Dining</span>
          </motion.div>

          <motion.h1
            initial={prefersReduced ? false : { opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.18, ease: LUXURY_EASE }}
            className="font-display text-6xl font-semibold leading-[0.94] tracking-[0.06em] text-[#354A35] sm:text-7xl xl:text-[6.2rem]"
          >
            RUCHULU
          </motion.h1>

          <motion.p
            initial={prefersReduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.32, ease: LUXURY_EASE }}
            className="mt-2 text-xs font-semibold uppercase tracking-[0.34em] text-[#789575]"
          >
            A Taste of Andhra
          </motion.p>

          <motion.div
            initial={prefersReduced ? false : { scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.75, delay: 0.42, ease: LUXURY_EASE }}
            className="mx-auto my-6 h-[1px] w-28 origin-left bg-[#354A35]/30 lg:mx-0"
          />

          <motion.p
            initial={prefersReduced ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.48, ease: LUXURY_EASE }}
            className="font-display mx-auto max-w-md text-2xl italic leading-snug text-[#292E27] sm:text-[1.75rem] lg:mx-0"
          >
            From the Godavari to Rayalaseema, Every Dish Tells a Story.
          </motion.p>

          <motion.p
            initial={prefersReduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6, ease: LUXURY_EASE }}
            className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-[#4C5649] sm:text-base lg:mx-0"
          >
            Explore an authentic Andhra feast floating in interactive 3D—move your cursor to orbit
            the banana-leaf platter, red chillies, and regional spices.
          </motion.p>

          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.72, ease: LUXURY_EASE }}
            className="mt-9 flex flex-wrap items-center justify-center gap-3.5 lg:justify-start"
          >
            <MagneticButton>
              <Link
                href="/menu"
                className="group inline-flex items-center gap-2 rounded-full bg-[#354A35] px-7 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-[#E5E8CE] transition-colors hover:bg-[#789575] hover:text-[#FFFFFF]"
              >
                Explore Our Menu
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </MagneticButton>
            <MagneticButton>
              <Link
                href="/reservations"
                className="inline-flex items-center gap-2 rounded-full border border-[#354A35]/35 bg-[#FFFFFF]/70 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#354A35] transition-colors hover:border-[#354A35] hover:bg-[#FFFFFF]"
              >
                Reserve a Table
              </Link>
            </MagneticButton>
          </motion.div>
        </div>

        {/* Right magnificent 3D Andhra traditional food platter */}
        <div className="relative lg:col-span-7">
          <HeroPlatterScene scrollProgress={scrollProgress} />
        </div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={prefersReduced ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.0, duration: 0.7 }}
        className="absolute bottom-5 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.26em] text-[#354A35]/75 md:flex"
      >
        <span>Scroll to explore</span>
        <motion.span
          animate={prefersReduced ? undefined : { y: [0, 5, 0] }}
          transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
        >
          <ArrowDown className="h-3.5 w-3.5" />
        </motion.span>
      </motion.div>
    </section>
  );
}
