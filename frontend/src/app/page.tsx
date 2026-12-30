'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  Calendar,
  Flame,
  Leaf,
  MapPin,
  Plus,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react';
import { HeroSection } from '@/components/HeroSection';
import {
  FadeUp,
  LUXURY_EASE,
  ParallaxImage,
  TextReveal,
} from '@/components/MotionPrimitives';
import { SampleModeBanner } from '@/components/SampleModeBanner';
import { MagneticButton } from '@/components/three/InteractiveControls';
import { SAMPLE_DISHES, SAMPLE_REGIONS } from '@/lib/sampleData';
import { fetchDishes } from '@/lib/api';
import type { Dish } from '@/lib/types';
import { useCart } from '@/context/CartContext';

const DishShowcaseScene = dynamic(
  () => import('@/components/three/DishShowcaseScene').then((m) => m.DishShowcaseScene),
  {
    ssr: false,
    loading: () => (
      <div className="mx-auto flex h-[360px] w-full items-center justify-center sm:h-[430px]">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#789575] border-t-[#354A35]" />
      </div>
    ),
  }
);

const SIGNATURE_SLUGS = [
  'andhra-meals',
  'nellore-chepala-pulusu',
  'gongura-mutton',
  'kodi-vepudu',
  'gutti-vankaya',
  'pootharekulu',
];

export default function HomePage() {
  const [activeRegionIdx, setActiveRegionIdx] = useState(0);
  const [activeDishIdx, setActiveDishIdx] = useState(0);
  const [signatureDishes, setSignatureDishes] = useState<Dish[]>(
    SAMPLE_DISHES.filter((d) => SIGNATURE_SLUGS.includes(d.slug))
  );
  const { addItem } = useCart();
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    fetchDishes().then(({ dishes }) => {
      const picked = SIGNATURE_SLUGS.map((slug) =>
        dishes.find((d) => d.slug === slug)
      ).filter((d): d is Dish => Boolean(d));
      if (picked.length > 0) setSignatureDishes(picked);
    });
  }, []);

  const activeRegion = SAMPLE_REGIONS[activeRegionIdx];
  const activeDish = signatureDishes[activeDishIdx] || signatureDishes[0];

  return (
    <div className="overflow-x-hidden bg-[#E5E8CE] text-[#292E27]">
      {/* 1. Cinematic Hero with Real Andhra Platter Photography */}
      <HeroSection />

      {/* 2. Dark Forest Craft Ribbon */}
      <section className="relative bg-[#354A35] text-[#E5E8CE]">
        <div className="mx-auto grid max-w-7xl divide-y divide-[#E5E8CE]/15 px-6 sm:px-8 md:grid-cols-3 md:divide-x md:divide-y-0">
          {[
            {
              icon: UtensilsCrossed,
              title: 'Five Regional Kitchens',
              desc: 'From Nellore coastlines to Rayalaseema stone hearths.',
            },
            {
              icon: Flame,
              title: 'Stone-Ground Masalas',
              desc: 'Sun-dried Guntur chillies, sorrel gongura, and roasted aromatics.',
            },
            {
              icon: Leaf,
              title: 'Banana-Leaf Grace',
              desc: 'Heirloom multi-course hospitality served warm and unhurried.',
            },
          ].map(({ icon: Icon, title, desc }, i) => (
            <FadeUp
              key={title}
              delay={i * 0.08}
              className="flex items-start gap-4 py-8 md:px-8 md:first:pl-0 md:last:pr-0"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#E5E8CE]/35 text-[#E5E8CE]">
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#FFFFFF]">{title}</h2>
                <p className="mt-1 text-sm leading-relaxed text-[#E5E8CE]/82">{desc}</p>
              </div>
            </FadeUp>
          ))}
        </div>
      </section>

      {/* 3. Culinary Prologue */}
      <section className="bg-sage-grain relative bg-[#E5E8CE] py-20 lg:py-26">
        <div className="mx-auto max-w-4xl px-6 text-center sm:px-8">
          <FadeUp>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.32em] text-[#789575]">
              Namaskaram &bull; నమస్కారం
            </p>
          </FadeUp>
          <TextReveal
            text="A cuisine shaped by rivers, red chillies, and generous Telugu tables."
            className="font-display text-4xl font-semibold leading-[1.12] text-[#354A35] sm:text-5xl lg:text-6xl"
          />
          <FadeUp delay={0.16}>
            <div className="sage-divider mx-auto my-8 max-w-xs" />
            <p className="mx-auto max-w-2xl text-base leading-relaxed text-[#4C5649] sm:text-lg">
              RUCHULU brings together the distinct culinary traditions of Andhra Pradesh inside a
              calm, contemporary botanical setting—letting every naturally vibrant curry, pickle,
              tiffin, and sweet shine.
            </p>
          </FadeUp>
          <FadeUp delay={0.22} className="mt-8">
            <SampleModeBanner />
          </FadeUp>
        </div>
      </section>

      {/* 4. Signature Dishes Photography Showcase */}
      <section className="relative bg-[#FFFFFF] py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-6 sm:px-8">
          <div className="mb-10 flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.28em] text-[#789575]">
                Signature Dishes
              </p>
              <TextReveal
                text="Inspect Our Signature Dishes"
                className="font-display text-4xl font-semibold text-[#354A35] sm:text-5xl"
              />
            </div>
            <Link
              href="/menu"
              className="group inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#354A35] transition hover:text-[#789575]"
            >
              Browse All 42 Dishes
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="grid items-center gap-10 rounded-[2rem] border border-[#354A35]/12 bg-[#E5E8CE]/60 p-6 sm:p-10 lg:grid-cols-12">
            {/* Interactive 3D Bowl */}
            <div className="lg:col-span-6">
              {activeDish && (
                <DishShowcaseScene
                  imageUrl={activeDish.image}
                  dishName={activeDish.name}
                />
              )}
            </div>

            {/* Dish details + selector pills */}
            <div className="lg:col-span-6">
              <div className="mb-6 flex flex-wrap gap-2">
                {signatureDishes.map((d, idx) => {
                  const isActive = idx === activeDishIdx;
                  return (
                    <button
                      key={d.slug}
                      type="button"
                      onClick={() => setActiveDishIdx(idx)}
                      className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                        isActive
                          ? 'bg-[#354A35] text-[#E5E8CE]'
                          : 'border border-[#354A35]/20 bg-[#FFFFFF] text-[#354A35] hover:border-[#354A35]'
                      }`}
                    >
                      {d.name}
                    </button>
                  );
                })}
              </div>

              <AnimatePresence mode="wait">
                {activeDish && (
                  <motion.div
                    key={activeDish.slug}
                    initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
                    transition={{ duration: 0.35, ease: LUXURY_EASE }}
                  >
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#789575]">
                      {activeDish.region} &bull; {activeDish.category}
                    </p>
                    <h3 className="font-display mt-2 text-4xl font-semibold text-[#354A35] sm:text-5xl">
                      {activeDish.name}
                    </h3>
                    {activeDish.teluguName && (
                      <p className="mt-1 text-sm font-medium text-[#789575]">
                        {activeDish.teluguName}
                      </p>
                    )}
                    <p className="mt-4 text-base leading-relaxed text-[#292E27]/85">
                      {activeDish.description}
                    </p>

                    <div className="mt-5 flex flex-wrap items-center gap-4">
                      <div className="flex items-center gap-1">
                        {activeDish.spiceLevel > 0 ? (
                          Array.from({ length: 5 }).map((_, s) => (
                            <Flame
                              key={s}
                              className={`h-4 w-4 ${
                                s < activeDish.spiceLevel
                                  ? 'fill-[#354A35] text-[#354A35]'
                                  : 'text-[#354A35]/25'
                              }`}
                            />
                          ))
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#354A35]">
                            <Sparkles className="h-3.5 w-3.5" /> Cooling &amp; Sweet
                          </span>
                        )}
                      </div>
                      <span className="h-4 w-[1px] bg-[#354A35]/25" />
                      <div>
                        <span className="font-display text-3xl font-semibold text-[#354A35]">
                          &#8377;{activeDish.price}
                        </span>
                        <span className="ml-1.5 text-[10px] uppercase tracking-wider text-[#4C5649]">
                          sample price
                        </span>
                      </div>
                    </div>

                    <div className="mt-7 flex flex-wrap items-center gap-3">
                      <MagneticButton>
                        <button
                          type="button"
                          onClick={() => addItem(activeDish, 1)}
                          className="inline-flex items-center gap-2 rounded-full bg-[#354A35] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#E5E8CE] transition hover:bg-[#789575] hover:text-[#FFFFFF]"
                        >
                          <Plus className="h-4 w-4" />
                          Add to Tray
                        </button>
                      </MagneticButton>
                      <Link
                        href={`/menu?search=${encodeURIComponent(activeDish.name)}`}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#354A35]/25 bg-[#FFFFFF] px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#354A35] transition hover:border-[#354A35]"
                      >
                        View in Menu
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Five Regional Andhra Kitchens Storytelling */}
      <section className="relative bg-[#E5E8CE] py-22 lg:py-28">
        <div className="mx-auto max-w-7xl px-6 sm:px-8">
          <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.28em] text-[#789575]">
                Culinary Journey
              </p>
              <TextReveal
                text="Five Kitchens, Five Signatures"
                className="font-display text-4xl font-semibold text-[#354A35] sm:text-5xl"
              />
            </div>
            <Link
              href="/regions"
              className="group inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#354A35] transition hover:text-[#789575]"
            >
              Explore All Regional Guides
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="flex flex-col divide-y divide-[#354A35]/15 border-y border-[#354A35]/15 lg:col-span-5">
              {SAMPLE_REGIONS.map((region, idx) => {
                const isActive = idx === activeRegionIdx;
                return (
                  <button
                    key={region.slug}
                    type="button"
                    onClick={() => setActiveRegionIdx(idx)}
                    onMouseEnter={() => setActiveRegionIdx(idx)}
                    className={`group flex w-full items-center justify-between py-5 text-left transition-all ${
                      isActive ? 'pl-4' : 'hover:pl-2'
                    }`}
                  >
                    <div>
                      <div className="flex items-baseline gap-3">
                        <span className="font-display text-sm text-[#789575]">
                          0{idx + 1}
                        </span>
                        <span
                          className={`font-display text-3xl font-semibold transition-colors sm:text-4xl ${
                            isActive
                              ? 'text-[#354A35]'
                              : 'text-[#354A35]/42 group-hover:text-[#354A35]/78'
                          }`}
                        >
                          {region.name}
                        </span>
                      </div>
                      <p
                        className={`mt-1 pl-7 text-xs tracking-wide transition-colors ${
                          isActive ? 'text-[#4C5649]' : 'text-[#4C5649]/55'
                        }`}
                      >
                        {region.teluguName} &bull; {region.tagline}
                      </p>
                    </div>
                    <ArrowRight
                      className={`h-5 w-5 shrink-0 transition-all ${
                        isActive
                          ? 'translate-x-0 text-[#354A35] opacity-100'
                          : '-translate-x-2 text-[#354A35]/30 opacity-0 group-hover:opacity-60'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-7">
              <div className="relative overflow-hidden rounded-3xl border border-[#354A35]/12 bg-[#FFFFFF] shadow-[0_26px_64px_rgba(53,74,53,0.12)]">
                <div className="relative aspect-[16/10] overflow-hidden bg-[#DCE0C2]">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={activeRegion.slug}
                      src={activeRegion.image}
                      alt={`${activeRegion.name} traditional Andhra cuisine`}
                      initial={prefersReduced ? false : { opacity: 0.25, scale: 1.05 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={prefersReduced ? undefined : { opacity: 0.25, scale: 0.98 }}
                      transition={{ duration: 0.5, ease: LUXURY_EASE }}
                      className="food-photo h-full w-full object-cover"
                    />
                  </AnimatePresence>
                </div>

                <div className="p-7 sm:p-9">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeRegion.slug}
                      initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
                      transition={{ duration: 0.34, ease: LUXURY_EASE }}
                    >
                      <p className="text-xs font-semibold uppercase tracking-[0.26em] text-[#789575]">
                        {activeRegion.teluguName} &bull; Regional Kitchen
                      </p>
                      <h3 className="font-display mt-1 text-3xl font-semibold text-[#354A35] sm:text-4xl">
                        {activeRegion.name}
                      </h3>
                      <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#4C5649]">
                        {activeRegion.description}
                      </p>
                      <div className="mt-5 flex flex-wrap gap-2">
                        {activeRegion.featuredDishes.map((dishName) => (
                          <span
                            key={dishName}
                            className="rounded-full bg-[#E5E8CE] px-3 py-1 text-xs font-medium text-[#354A35]"
                          >
                            {dishName}
                          </span>
                        ))}
                      </div>
                      <div className="mt-6">
                        <Link
                          href={`/menu?region=${encodeURIComponent(activeRegion.name)}`}
                          className="inline-flex items-center gap-2 rounded-full bg-[#789575] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.16em] text-[#FFFFFF] transition hover:bg-[#354A35]"
                        >
                          Taste {activeRegion.name}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Parallax Heritage Story Interlude */}
      <section className="relative overflow-hidden bg-[#FFFFFF] py-22 lg:py-28">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="grid grid-cols-12 gap-4">
              <ParallaxImage
                src="/images/andhra-meals.jpg"
                alt="Traditional Andhra banana-leaf meal"
                className="col-span-7 aspect-[4/5] rounded-3xl border border-[#354A35]/10 shadow-lg"
                imgClassName="food-photo"
                offset={22}
              />
              <ParallaxImage
                src="/images/avakaya.jpg"
                alt="Sun-cured Andhra avakaya mango pickle"
                className="col-span-5 mt-12 aspect-[3/4] rounded-3xl border border-[#354A35]/10 shadow-lg"
                imgClassName="food-photo"
                offset={-22}
              />
            </div>
          </div>

          <div className="lg:col-span-6 lg:pl-8">
            <FadeUp>
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.28em] text-[#789575]">
                Our Philosophy
              </p>
              <TextReveal
                text="Patience in every pot, pride in every pickle."
                className="font-display text-4xl font-semibold leading-tight text-[#354A35] sm:text-5xl"
              />
              <p className="mt-5 text-base leading-relaxed text-[#4C5649]">
                Authentic Andhra cooking balances sun-dried chillies, tart sorrel leaves, tamarind
                reductions, cold-pressed sesame oil, and ghee. Every recipe at RUCHULU honours the
                regional homes and kitchens that shaped Telugu food culture.
              </p>
              <div className="mt-8 grid grid-cols-3 gap-4 border-t border-[#354A35]/15 pt-6">
                <div>
                  <p className="font-display text-3xl font-semibold text-[#354A35]">42</p>
                  <p className="text-xs uppercase tracking-wider text-[#4C5649]">Dishes</p>
                </div>
                <div>
                  <p className="font-display text-3xl font-semibold text-[#354A35]">5</p>
                  <p className="text-xs uppercase tracking-wider text-[#4C5649]">Regions</p>
                </div>
                <div>
                  <p className="font-display text-3xl font-semibold text-[#354A35]">7</p>
                  <p className="text-xs uppercase tracking-wider text-[#4C5649]">Categories</p>
                </div>
              </div>
              <MagneticButton className="mt-8">
                <Link
                  href="/story"
                  className="inline-flex items-center gap-2 rounded-full bg-[#354A35] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#E5E8CE] transition hover:bg-[#789575] hover:text-[#FFFFFF]"
                >
                  Read Our Story
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </MagneticButton>
            </FadeUp>
          </div>
        </div>
      </section>

      {/* 7. Reservations Invitation */}
      <section className="relative overflow-hidden bg-[#354A35] py-22 text-[#E5E8CE] lg:py-28">
        <div className="mx-auto max-w-4xl px-6 text-center sm:px-8">
          <FadeUp>
            <p className="mb-3 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.28em] text-[#E5E8CE]/80">
              <MapPin className="h-3.5 w-3.5" />
              Jubilee Hills, Hyderabad (Sample Address)
            </p>
            <TextReveal
              text="Pull up a seat. Let the feast unfold."
              className="font-display text-4xl font-semibold leading-tight text-[#FFFFFF] sm:text-5xl lg:text-6xl"
            />
            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-[#E5E8CE]/82">
              From Sunday banana-leaf meals with family to coastal seafood dinners and festive
              gatherings, our table is ready for you.
            </p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <MagneticButton>
                <Link
                  href="/reservations"
                  className="inline-flex items-center gap-2 rounded-full bg-[#E5E8CE] px-7 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-[#354A35] transition hover:bg-[#FFFFFF]"
                >
                  <Calendar className="h-4 w-4" />
                  Reserve a Table
                </Link>
              </MagneticButton>
              <Link
                href="/order"
                className="inline-flex items-center gap-2 rounded-full border border-[#E5E8CE]/45 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#E5E8CE] transition hover:bg-[#789575] hover:border-[#789575] hover:text-[#FFFFFF]"
              >
                Order Online
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </FadeUp>
        </div>
      </section>
    </div>
  );
}
