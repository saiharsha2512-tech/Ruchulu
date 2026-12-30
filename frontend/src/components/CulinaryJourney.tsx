'use client';

import React, { useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { FadeUp, SpiceMotif, TextReveal } from './MotionPrimitives';

gsap.registerPlugin(ScrollTrigger);

const INGREDIENTS = [
  {
    step: '01',
    name: 'Guntur Red Chillies',
    telugu: 'గుంటూరు మిర్చి',
    note: 'Sun-dried across Krishna-Guntur plains for deep ruby warmth and aromatic fire.',
    image: '/images/guntur-chillies.jpg',
    alt: 'Close-up of vibrant sun-dried Guntur red chillies',
  },
  {
    step: '02',
    name: 'Fresh Gongura Leaves',
    telugu: 'గోంగూర',
    note: 'Red-stemmed sorrel wilted slowly for Andhra’s unmistakable tangy signature.',
    image: '/images/gongura-pachadi.jpg',
    alt: 'Fresh green gongura sorrel leaves',
  },
  {
    step: '03',
    name: 'Aged Tamarind Pulp',
    telugu: 'చింతపండు',
    note: 'Steeped patiently to give coastal pulusu and pulihora their bright balance.',
    image: '/images/tamarind.jpg',
    alt: 'Traditional tamarind pods used in Andhra kitchens',
  },
  {
    step: '04',
    name: 'Curry Leaves & Whole Spices',
    telugu: 'కరివేపాకు',
    note: 'Crackled in hot ghee and sesame oil as the fragrant finish to every pot.',
    image: '/images/andhra-spices.jpg',
    alt: 'Fresh aromatic curry leaves and traditional South Indian tempering',
  },
];

/**
 * Scroll-driven cinematic Andhra culinary journey:
 * Gradually reveals real close-up ingredient visuals with subtle GSAP parallax & scaling,
 * transitioning cleanly into the complete banana-leaf meal.
 */
export function CulinaryJourney() {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (prefersReduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>('.journey-card');
      cards.forEach((card, idx) => {
        const img = card.querySelector('.journey-img');
        gsap.fromTo(
          card,
          { opacity: 0.25, y: 42 },
          {
            opacity: 1,
            y: 0,
            duration: 0.85,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: card,
              start: 'top 86%',
              end: 'top 46%',
              scrub: 0.6,
            },
          }
        );
        if (img) {
          gsap.fromTo(
            img,
            { scale: 1.14, yPercent: idx % 2 === 0 ? -4 : 4 },
            {
              scale: 1,
              yPercent: idx % 2 === 0 ? 4 : -4,
              ease: 'none',
              scrollTrigger: {
                trigger: card,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            }
          );
        }
      });

      const finale = sectionRef.current?.querySelector('.journey-finale-img');
      if (finale) {
        gsap.fromTo(
          finale,
          { scale: 1.09, y: 24 },
          {
            scale: 1,
            y: -12,
            ease: 'none',
            scrollTrigger: {
              trigger: finale,
              start: 'top 90%',
              end: 'bottom 20%',
              scrub: true,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReduced]);

  return (
    <section
      ref={sectionRef}
      aria-label="The Andhra Culinary Journey"
      className="relative overflow-hidden bg-[#354A35] py-22 text-[#E5E8CE] lg:py-30"
    >
      {/* Subtle floating botanical accents (GPU transform only) */}
      <SpiceMotif
        variant="leaf"
        className="animate-drift pointer-events-none absolute top-14 left-6 hidden h-16 w-16 text-[#E5E8CE]/14 lg:block"
      />
      <SpiceMotif
        variant="chilli"
        className="animate-drift-delayed pointer-events-none absolute right-8 bottom-24 hidden h-12 w-24 text-[#E5E8CE]/14 lg:block"
      />

      <div className="mx-auto max-w-7xl px-6 sm:px-8">
        <div className="mx-auto mb-16 max-w-3xl text-center">
          <FadeUp>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-[#E5E8CE]/75">
              From Harvest to Banana Leaf
            </p>
          </FadeUp>
          <TextReveal
            text="Four Elements That Define Andhra Flavour"
            className="font-display text-4xl font-semibold leading-[1.1] text-[#FFFFFF] sm:text-5xl lg:text-6xl"
          />
          <FadeUp delay={0.14}>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#E5E8CE]/80 sm:text-base">
              Every dish begins with sun-dried chillies, tart greens, aged tamarind, and crackling
              spices—layered with patience before meeting steaming rice.
            </p>
          </FadeUp>
        </div>

        {/* Layered scrolling ingredient narrative */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {INGREDIENTS.map((item, idx) => (
            <article
              key={item.step}
              className={`journey-card group overflow-hidden rounded-3xl border border-[#E5E8CE]/15 bg-[#FFFFFF]/6 backdrop-blur-xs ${
                idx % 2 === 1 ? 'lg:mt-10' : ''
              }`}
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-[#292E27]">
                <Image
                  src={item.image}
                  alt={item.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="journey-img food-photo object-cover will-change-transform"
                  loading="lazy"
                />
                <span className="absolute top-3 left-3 rounded-full bg-[#354A35]/85 px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.2em] text-[#E5E8CE]">
                  {item.step}
                </span>
              </div>
              <div className="p-5">
                <p className="text-[11px] font-medium text-[#E5E8CE]/72">{item.telugu}</p>
                <h3 className="font-display mt-1 text-2xl font-semibold text-[#FFFFFF]">
                  {item.name}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#E5E8CE]/80">{item.note}</p>
              </div>
            </article>
          ))}
        </div>

        {/* Culminating transition into the complete Andhra banana-leaf meal */}
        <div className="mt-16 grid items-center gap-10 rounded-[2.2rem] border border-[#E5E8CE]/18 bg-[#E5E8CE] p-6 text-[#292E27] sm:p-10 lg:mt-20 lg:grid-cols-12 lg:p-12">
          <div className="lg:col-span-7">
            <div className="relative aspect-[16/10] overflow-hidden rounded-3xl border-4 border-[#FFFFFF] bg-[#DCE0C2] shadow-[0_24px_58px_rgba(41,46,39,0.18)]">
              <Image
                src="/images/andhra-meals.jpg"
                alt="Complete authentic Andhra banana-leaf meal"
                fill
                sizes="(max-width: 1024px) 92vw, 56vw"
                className="journey-finale-img food-photo object-cover will-change-transform"
                loading="lazy"
              />
            </div>
          </div>
          <div className="lg:col-span-5">
            <FadeUp>
              <p className="text-xs font-semibold uppercase tracking-[0.26em] text-[#789575]">
                The Finale &bull; ఆంధ్ర భోజనం
              </p>
              <h3 className="font-display mt-2 text-4xl font-semibold leading-tight text-[#354A35] sm:text-5xl">
                Together on a Fresh Banana Leaf
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-[#4C5649] sm:text-base">
                Warm rice, cultured ghee, pappu, gongura pachadi, avakaya, crisp fries, rasam, and
                curd come together in one balanced ceremonial spread—served unhurried from our
                kitchen to your table.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/menu?category=Vegetarian"
                  className="group inline-flex items-center gap-2 rounded-full bg-[#354A35] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#E5E8CE] transition hover:bg-[#789575] hover:text-[#FFFFFF]"
                >
                  Explore Andhra Meals
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </FadeUp>
          </div>
        </div>
      </div>
    </section>
  );
}
