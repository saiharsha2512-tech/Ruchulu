'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { Flame, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { ANDHRA_REGIONS, DISH_CATEGORIES, SAMPLE_DISHES } from '@/lib/sampleData';
import { fetchDishes } from '@/lib/api';
import type { AndhraRegion, Dish, DishCategory } from '@/lib/types';
import { DishCard } from '@/components/DishCard';
import { SampleModeBanner } from '@/components/SampleModeBanner';
import { FadeUp, TextReveal } from '@/components/MotionPrimitives';

function MenuContent() {
  const searchParams = useSearchParams();
  const initialRegion = (searchParams.get('region') as 'All' | AndhraRegion) || 'All';
  const initialCategory = (searchParams.get('category') as 'All' | DishCategory) || 'All';
  const initialSearch = searchParams.get('search') || '';

  const [allDishes, setAllDishes] = useState<Dish[]>(SAMPLE_DISHES);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState<'All' | DishCategory>(
    DISH_CATEGORIES.includes(initialCategory) ? initialCategory : 'All'
  );
  const [region, setRegion] = useState<'All' | AndhraRegion>(
    ANDHRA_REGIONS.includes(initialRegion) ? initialRegion : 'All'
  );
  const [diet, setDiet] = useState<'all' | 'veg' | 'nonveg' | 'seafood'>('all');
  const [spiceLevel, setSpiceLevel] = useState<'all' | '0' | '2' | '3' | '4'>('all');

  useEffect(() => {
    setLoading(true);
    fetchDishes()
      .then(({ dishes }) => setAllDishes(dishes))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    return allDishes.filter((d) => {
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const hay = `${d.name} ${d.teluguName || ''} ${d.description} ${d.region} ${d.category} ${(d.tags || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (category !== 'All' && d.category !== category) return false;
      if (region !== 'All' && d.region !== region) return false;
      if (diet === 'veg' && !d.isVeg) return false;
      if (diet === 'nonveg' && (d.isVeg || d.isSeafood)) return false;
      if (diet === 'seafood' && !d.isSeafood) return false;
      if (spiceLevel === '0' && d.spiceLevel !== 0) return false;
      if (spiceLevel !== 'all' && spiceLevel !== '0' && d.spiceLevel < Number(spiceLevel)) {
        return false;
      }
      return true;
    });
  }, [allDishes, search, category, region, diet, spiceLevel]);

  const hasFilters =
    search !== '' || category !== 'All' || region !== 'All' || diet !== 'all' || spiceLevel !== 'all';

  const resetFilters = () => {
    setSearch('');
    setCategory('All');
    setRegion('All');
    setDiet('all');
    setSpiceLevel('all');
  };

  return (
    <div className="bg-[#E5E8CE] pt-28 pb-24 text-[#292E27]">
      <section className="mx-auto max-w-7xl px-6 sm:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <FadeUp>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-[#789575]">
              Complete Andhra Catalogue
            </p>
          </FadeUp>
          <TextReveal
            as="h1"
            text="Our Menu"
            className="font-display text-5xl font-semibold text-[#354A35] sm:text-6xl"
          />
          <FadeUp delay={0.14}>
            <p className="mt-4 text-base text-[#4C5649]">
              Seven traditional courses across five Andhra regions. Search by dish, Telugu name,
              dietary preference, or spice level. Prices shown are editable sample prices.
            </p>
          </FadeUp>
        </div>

        <div className="mt-8">
          <SampleModeBanner />
        </div>

        {/* Filter bar */}
        <div className="mt-10 rounded-3xl border border-[#354A35]/12 bg-[#FFFFFF] p-5 shadow-[0_14px_40px_rgba(53,74,53,0.06)] sm:p-6">
          <div className="grid gap-4 lg:grid-cols-12">
            <div className="relative lg:col-span-5">
              <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#4C5649]" />
              <label htmlFor="menu-search" className="sr-only">
                Search dishes
              </label>
              <input
                id="menu-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search Gongura, Pesarattu, Nellore, Pootharekulu..."
                className="w-full rounded-full border border-[#354A35]/18 bg-[#E5E8CE]/45 py-3 pr-4 pl-11 text-sm text-[#292E27] placeholder:text-[#4C5649]/70 focus:border-[#354A35] focus:outline-none"
              />
            </div>

            <div className="lg:col-span-3">
              <label htmlFor="region-filter" className="sr-only">
                Filter by region
              </label>
              <select
                id="region-filter"
                value={region}
                onChange={(e) => setRegion(e.target.value as 'All' | AndhraRegion)}
                className="w-full rounded-full border border-[#354A35]/18 bg-[#E5E8CE]/45 px-4 py-3 text-sm text-[#292E27] focus:border-[#354A35] focus:outline-none"
              >
                {ANDHRA_REGIONS.map((r) => (
                  <option key={r} value={r}>
                    {r === 'All' ? 'All 5 Andhra Regions' : r}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <label htmlFor="spice-filter" className="sr-only">
                Filter by spice level
              </label>
              <select
                id="spice-filter"
                value={spiceLevel}
                onChange={(e) => setSpiceLevel(e.target.value as 'all' | '0' | '2' | '3' | '4')}
                className="w-full rounded-full border border-[#354A35]/18 bg-[#E5E8CE]/45 px-4 py-3 text-sm text-[#292E27] focus:border-[#354A35] focus:outline-none"
              >
                <option value="all">Any Spice Level</option>
                <option value="0">Sweet / Cooling</option>
                <option value="2">Balanced (2+)</option>
                <option value="3">Bold (3+)</option>
                <option value="4">Hot &amp; Fiery (4+)</option>
              </select>
            </div>

            <div className="flex items-center justify-end lg:col-span-2">
              <button
                type="button"
                onClick={resetFilters}
                disabled={!hasFilters}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#354A35]/20 px-4 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#354A35] transition hover:bg-[#354A35] hover:text-[#E5E8CE] disabled:opacity-35"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-[#354A35]/10 pt-4">
            <span className="mr-1 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4C5649]">
              <SlidersHorizontal className="h-3.5 w-3.5" /> Diet:
            </span>
            {[
              { id: 'all', label: 'All Dishes' },
              { id: 'veg', label: 'Vegetarian' },
              { id: 'nonveg', label: 'Non-Vegetarian' },
              { id: 'seafood', label: 'Seafood' },
            ].map((opt) => {
              const active = diet === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDiet(opt.id as 'all' | 'veg' | 'nonveg' | 'seafood')}
                  className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'border-[#354A35] bg-[#354A35] text-[#E5E8CE]'
                      : 'border-[#354A35]/18 bg-[#E5E8CE]/45 text-[#4C5649] hover:border-[#354A35]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
            {DISH_CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`relative shrink-0 rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
                    active ? 'text-[#FFFFFF]' : 'text-[#4C5649] hover:text-[#354A35]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="menu-category-sage-pill"
                      transition={{ type: 'spring', stiffness: 400, damping: 34 }}
                      className="absolute inset-0 rounded-full bg-[#789575]"
                    />
                  )}
                  <span className="relative z-10">{cat}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8 mb-6 flex items-center justify-between text-xs uppercase tracking-[0.18em] text-[#4C5649]">
          <span>
            Showing <strong className="text-[#354A35]">{filtered.length}</strong> of {allDishes.length} dishes
          </span>
          <span className="hidden items-center gap-1.5 sm:inline-flex">
            <Flame className="h-3.5 w-3.5 text-[#354A35]" /> Flame count shows relative Andhra spice
          </span>
        </div>

        {loading && allDishes.length === 0 ? (
          <div className="py-24 text-center text-sm text-[#4C5649]">Loading dishes...</div>
        ) : filtered.length === 0 ? (
          <div className="rounded-3xl border border-[#354A35]/12 bg-[#FFFFFF] py-20 text-center">
            <p className="font-display text-3xl text-[#354A35]">No dishes match these filters</p>
            <p className="mt-2 text-sm text-[#4C5649]">
              Try clearing your search term or widening the spice or region filter.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-6 rounded-full bg-[#354A35] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#E5E8CE] transition hover:bg-[#789575] hover:text-[#FFFFFF]"
            >
              Show Complete Menu
            </button>
          </div>
        ) : (
          <motion.div layout className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {filtered.map((dish, idx) => (
                <DishCard key={dish._id || dish.slug} dish={dish} index={idx} />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </section>
    </div>
  );
}

export default function MenuPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center bg-[#E5E8CE] pt-28 text-sm text-[#4C5649]">
          Preparing the Andhra menu...
        </div>
      }
    >
      <MenuContent />
    </Suspense>
  );
}
