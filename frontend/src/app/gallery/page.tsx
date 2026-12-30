'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Expand, X } from 'lucide-react';
import { FadeUp, LUXURY_EASE, TextReveal } from '@/components/MotionPrimitives';
import { PerspectiveTiltCard } from '@/components/three/InteractiveControls';

interface GalleryItem {
  id: string;
  title: string;
  region: string;
  category: 'Feasts' | 'Curries & Seafood' | 'Tiffins & Snacks' | 'Sweets & Drinks';
  src: string;
  caption: string;
  tall?: boolean;
}

const GALLERY_ITEMS: GalleryItem[] = [
  { id: 'g1', title: 'Royal Banana-Leaf Feast', region: 'Godavari', category: 'Feasts', src: '/images/hero-feast.jpg', caption: 'Complete banana-leaf spread with ghee pappu, pickles, fries, and crispy garelu.', tall: true },
  { id: 'g2', title: 'Nellore Chepala Pulusu', region: 'Coastal Andhra', category: 'Curries & Seafood', src: '/images/chepala-pulusu.jpg', caption: 'Sea fish simmered in tangy crimson tamarind reduction in a terracotta pot.' },
  { id: 'g3', title: 'Gongura Mutton', region: 'Krishna-Guntur', category: 'Curries & Seafood', src: '/images/gongura-mutton.jpg', caption: 'Slow-braised mutton enveloped in tart sorrel leaves and Guntur chilli spice.', tall: true },
  { id: 'g4', title: 'Andhra Meals Thali', region: 'Godavari', category: 'Feasts', src: '/images/andhra-meals.jpg', caption: 'Steamed rice, warm lentils, pickles, vegetable fries, rasam, and crisp papadam.' },
  { id: 'g5', title: 'Kodi Vepudu', region: 'Krishna-Guntur', category: 'Curries & Seafood', src: '/images/kodi-vepudu.jpg', caption: 'Fiery dry-roasted chicken caramelized with pepper, shallots, and curry leaves.' },
  { id: 'g6', title: 'Gutti Vankaya', region: 'Krishna-Guntur', category: 'Feasts', src: '/images/gutti-vankaya.jpg', caption: 'Tender baby brinjals stuffed with roasted peanut, sesame, and coconut masala.', tall: true },
  { id: 'g7', title: 'Pesarattu & Chutney', region: 'Godavari', category: 'Tiffins & Snacks', src: '/images/pesarattu.jpg', caption: 'Crisp whole green-gram crepe paired with ginger chutney and fresh onions.' },
  { id: 'g8', title: 'Andhra Combo & Pickles', region: 'Coastal Andhra', category: 'Feasts', src: '/images/avakaya.jpg', caption: 'Traditional Andhra accompaniments and sun-cured pickle traditions.' },
  { id: 'g9', title: 'Bendakaya Fry', region: 'North Andhra', category: 'Feasts', src: '/images/bendakaya-fry.jpg', caption: 'Crisp golden spiced okra tossed with aromatics and roasted nuts.' },
  { id: 'g10', title: 'Pulihora', region: 'North Andhra', category: 'Feasts', src: '/images/pulihora.jpg', caption: 'Turmeric tamarind rice studded with crisp peanuts, lentils, and red chillies.' },
  { id: 'g11', title: 'Festive Andhra Sweets', region: 'Godavari', category: 'Sweets & Drinks', src: '/images/andhra-sweets.jpg', caption: 'Traditional festive rice-and-jaggery confections crafted with ghee.' },
  { id: 'g12', title: 'Degree Filter Coffee', region: 'Godavari', category: 'Sweets & Drinks', src: '/images/filter-coffee.jpg', caption: 'Aromatic slow-dripped dark roast coffee served hot.' },
  { id: 'g13', title: 'Evening Tiffin & Snacks', region: 'Krishna-Guntur', category: 'Tiffins & Snacks', src: '/images/snacks-platter.jpg', caption: 'Crisp savory fritters served warm for evening tea.' },
  { id: 'g14', title: 'Coastal Fish Meal', region: 'Coastal Andhra', category: 'Curries & Seafood', src: '/images/fish-fry.jpg', caption: 'Pan-seared coastal fish paired with tangy curry accompaniments.' },
  { id: 'g15', title: 'Traditional Cooling Drinks', region: 'Rayalaseema', category: 'Sweets & Drinks', src: '/images/traditional-drinks.jpg', caption: 'Refreshing traditional beverages served chilled alongside spiced meals.' },
];

const CATEGORIES = ['All', 'Feasts', 'Curries & Seafood', 'Tiffins & Snacks', 'Sweets & Drinks'] as const;

export default function GalleryPage() {
  const [filter, setFilter] = useState<(typeof CATEGORIES)[number]>('All');
  const [selected, setSelected] = useState<GalleryItem | null>(null);

  const visible =
    filter === 'All' ? GALLERY_ITEMS : GALLERY_ITEMS.filter((i) => i.category === filter);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="bg-[#E5E8CE] pt-28 pb-24 text-[#292E27]">
      <section className="mx-auto max-w-7xl px-6 sm:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <FadeUp>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-[#789575]">
              Visual Stories
            </p>
          </FadeUp>
          <TextReveal
            as="h1"
            text="Gallery"
            className="font-display text-5xl font-semibold text-[#354A35] sm:text-6xl"
          />
          <FadeUp delay={0.14}>
            <p className="mt-4 text-base text-[#4C5649]">
              Naturally vibrant photography of our feasts, coastal seafood, tiffins, and festive
              sweets. Click any frame to inspect in full view.
            </p>
          </FadeUp>
        </div>

        <div className="mt-10 flex flex-wrap justify-center gap-2.5">
          {CATEGORIES.map((cat) => {
            const active = filter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={`relative rounded-full px-5 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
                  active ? 'text-[#E5E8CE]' : 'border border-[#354A35]/20 bg-[#FFFFFF] text-[#354A35] hover:border-[#354A35]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="gallery-sage-pill"
                    className="absolute inset-0 rounded-full bg-[#354A35]"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  />
                )}
                <span className="relative z-10">{cat}</span>
              </button>
            );
          })}
        </div>

        <motion.div layout className="mt-12 columns-1 gap-6 space-y-6 sm:columns-2 lg:columns-3">
          <AnimatePresence>
            {visible.map((item) => (
              <motion.div
                layout
                key={item.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.4, ease: LUXURY_EASE }}
                className="break-inside-avoid"
              >
                <PerspectiveTiltCard maxTilt={4}>
                  <button
                    type="button"
                    onClick={() => setSelected(item)}
                    className="group relative block w-full overflow-hidden rounded-2xl border border-[#354A35]/12 bg-[#FFFFFF] text-left shadow-[0_14px_34px_rgba(53,74,53,0.1)]"
                  >
                    <div className={item.tall ? 'aspect-[4/5]' : 'aspect-[4/3]'}>
                      <img
                        src={item.src}
                        alt={`${item.title} — ${item.region}`}
                        className="food-photo h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-107"
                        loading="lazy"
                      />
                    </div>
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#292E27]/85 via-[#292E27]/30 to-transparent p-5 text-[#FFFFFF]">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#E5E8CE]">
                        {item.region} &bull; {item.category}
                      </p>
                      <p className="font-display mt-1 text-2xl font-semibold">{item.title}</p>
                    </div>
                    <span className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-[#354A35]/85 text-[#E5E8CE] opacity-0 backdrop-blur-xs transition-opacity group-hover:opacity-100">
                      <Expand className="h-4 w-4" />
                    </span>
                  </button>
                </PerspectiveTiltCard>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </section>

      <AnimatePresence>
        {selected && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={selected.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-[#292E27]/85 p-4 backdrop-blur-sm sm:p-8"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.35, ease: LUXURY_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-3xl border border-[#E5E8CE]/25 bg-[#354A35] text-[#E5E8CE] shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close lightbox"
                className="absolute top-4 right-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-[#E5E8CE] text-[#354A35] transition hover:bg-[#FFFFFF]"
              >
                <X className="h-5 w-5" />
              </button>
              <img
                src={selected.src}
                alt={selected.title}
                className="food-photo max-h-[68vh] w-full object-cover"
              />
              <div className="p-6 sm:p-8">
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#E5E8CE]/75">
                  {selected.region} &bull; {selected.category}
                </p>
                <h2 className="font-display mt-1 text-3xl font-semibold text-[#FFFFFF]">
                  {selected.title}
                </h2>
                <p className="mt-2 text-sm text-[#E5E8CE]/85">{selected.caption}</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
