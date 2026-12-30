'use client';

import React, { useRef } from 'react';
import { motion, useInView, useReducedMotion, useScroll, useTransform } from 'motion/react';

export const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;

export function FadeUp({
  children,
  className = '',
  delay = 0,
  y = 22,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  const prefersReduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: prefersReduced ? 0 : 0.72, delay, ease: LUXURY_EASE }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Reliable word-by-word reveal animation.
 * Triggers intersection on the OUTER heading element (never on a clipped translated child)
 * so headings are always visible above the fold and when scrolled into view.
 */
export function TextReveal({
  text,
  as = 'h2',
  className = '',
  delay = 0,
}: {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'p';
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLHeadingElement & HTMLParagraphElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.05 });
  const prefersReduced = useReducedMotion();
  const isAboveFold = as === 'h1';
  const shouldShow = prefersReduced || isAboveFold || inView;
  const Tag = as;

  if (prefersReduced) {
    return <Tag className={className}>{text}</Tag>;
  }

  const words = text.split(' ');

  return (
    <Tag ref={ref} className={className} aria-label={text}>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className="mr-[0.26em] inline-block overflow-hidden pb-[0.08em] align-bottom"
        >
          <motion.span
            className="inline-block"
            initial={{ y: '48%', opacity: 0 }}
            animate={shouldShow ? { y: '0%', opacity: 1 } : { y: '48%', opacity: 0 }}
            transition={{
              duration: 0.65,
              delay: delay + idx * 0.04,
              ease: LUXURY_EASE,
            }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

export function ParallaxImage({
  src,
  alt,
  className = '',
  imgClassName = '',
  offset = 30,
}: {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  offset?: number;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], prefersReduced ? [0, 0] : [-offset, offset]);

  return (
    <div ref={containerRef} className={`relative overflow-hidden ${className}`}>
      <motion.img
        src={src}
        alt={alt}
        style={{ y, scale: prefersReduced ? 1 : 1.12 }}
        className={`h-full w-full object-cover will-change-transform ${imgClassName}`}
        loading="lazy"
      />
    </div>
  );
}

export function SpiceMotif({
  className = '',
  variant = 'chilli',
}: {
  className?: string;
  variant?: 'chilli' | 'leaf' | 'star';
}) {
  if (variant === 'leaf') {
    return (
      <svg viewBox="0 0 60 60" fill="none" className={className} aria-hidden="true">
        <path
          d="M12 48C14 26 30 12 48 12C46 30 32 46 12 48Z"
          stroke="currentColor"
          strokeWidth="1.2"
          fill="currentColor"
          fillOpacity="0.1"
        />
        <path d="M12 48L42 18" stroke="currentColor" strokeWidth="1" opacity="0.65" />
      </svg>
    );
  }
  if (variant === 'star') {
    return (
      <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
        {[0, 45, 90, 135].map((rot) => (
          <ellipse
            key={rot}
            cx="24"
            cy="24"
            rx="16"
            ry="3.6"
            transform={`rotate(${rot} 24 24)`}
            stroke="currentColor"
            strokeWidth="1"
            fill="currentColor"
            fillOpacity="0.08"
          />
        ))}
        <circle cx="24" cy="24" r="3" fill="currentColor" opacity="0.6" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 32" fill="none" className={className} aria-hidden="true">
      <path
        d="M8 22C18 10 38 9 54 19C43 24 22 25 8 22Z"
        stroke="currentColor"
        strokeWidth="1.2"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <path d="M54 19C57 16 59 13 60 9" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}
