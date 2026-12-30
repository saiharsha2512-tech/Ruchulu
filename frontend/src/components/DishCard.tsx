'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Flame, Minus, Plus } from 'lucide-react';
import type { Dish } from '@/lib/types';
import { useCart } from '@/context/CartContext';
import { PerspectiveTiltCard } from './three/InteractiveControls';

const SPICE_LABELS = ['Cooling / Sweet', 'Gentle', 'Balanced', 'Bold', 'Hot', 'Fiery Andhra'];

export function DishCard({ dish, index = 0 }: { dish: Dish; index?: number }) {
  const { items, addItem, updateQuantity } = useCart();
  const [justAdded, setJustAdded] = useState(false);
  const cartItem = items.find((i) => i.dish.slug === dish.slug);
  const spiceLabel = SPICE_LABELS[Math.min(5, Math.max(0, dish.spiceLevel))];

  function handleAdd() {
    addItem(dish, 1);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 900);
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.42, delay: Math.min(index * 0.03, 0.22), ease: [0.22, 1, 0.36, 1] }}
      className="h-full"
    >
      <PerspectiveTiltCard maxTilt={5} className="h-full">
        <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-[#354A35]/12 bg-[#FFFFFF] transition-shadow duration-500 hover:shadow-[0_22px_50px_rgba(53,74,53,0.14)]">
          {/* Optimized Next.js Image — natural colour, zero filters */}
          <div className="relative aspect-[4/3] overflow-hidden bg-[#DCE0C2]">
            <Image
              src={dish.image}
              alt={`${dish.name} — ${dish.region} Andhra dish`}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="food-photo object-cover transition-transform duration-700 ease-out group-hover:scale-108"
              loading={index < 3 ? 'eager' : 'lazy'}
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#292E27]/68 to-transparent" />

            <span className="absolute top-3 left-3 rounded-full bg-[#354A35]/90 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.15em] text-[#E5E8CE] backdrop-blur-xs">
              {dish.region}
            </span>

            <span
              title={dish.isVeg ? 'Vegetarian' : dish.isSeafood ? 'Seafood' : 'Non-Vegetarian'}
              aria-label={dish.isVeg ? 'Vegetarian' : dish.isSeafood ? 'Seafood' : 'Non-Vegetarian'}
              className={`absolute top-3 right-3 flex h-6 w-6 items-center justify-center rounded border-2 bg-[#FFFFFF]/95 ${
                dish.isVeg ? 'border-[#354A35]' : 'border-[#292E27]'
              }`}
            >
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  dish.isVeg ? 'bg-[#354A35]' : 'bg-[#292E27]'
                }`}
              />
            </span>

            {!dish.available && (
              <div className="absolute inset-0 flex items-center justify-center bg-[#354A35]/65 backdrop-blur-[2px]">
                <span className="rounded-full bg-[#E5E8CE] px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#354A35]">
                  Sold Out Today
                </span>
              </div>
            )}

            <div className="absolute bottom-3 left-3 flex items-center gap-1.5 text-[11px] font-medium text-[#FFFFFF]">
              {dish.spiceLevel > 0 ? (
                <span className="inline-flex items-center gap-0.5 rounded-full bg-[#292E27]/72 px-2.5 py-0.5 backdrop-blur-xs">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Flame
                      key={i}
                      className={`h-3 w-3 ${
                        i < dish.spiceLevel ? 'fill-[#E5E8CE] text-[#E5E8CE]' : 'text-[#FFFFFF]/30'
                      }`}
                    />
                  ))}
                  <span className="ml-1 text-[10px] tracking-wide text-[#E5E8CE]">{spiceLabel}</span>
                </span>
              ) : (
                <span className="rounded-full bg-[#292E27]/72 px-2.5 py-0.5 text-[10px] tracking-wide text-[#E5E8CE] backdrop-blur-xs">
                  {spiceLabel}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-1 flex-col p-5">
            <div className="mb-1.5 flex items-baseline justify-between gap-2">
              <h3 className="font-display text-2xl font-semibold leading-tight text-[#354A35]">
                {dish.name}
              </h3>
              <div className="shrink-0 text-right">
                <p className="font-display text-xl font-semibold text-[#292E27]">
                  &#8377;{dish.price}
                </p>
                {dish.isSamplePrice && (
                  <p className="text-[9px] uppercase tracking-[0.12em] text-[#4C5649]">
                    Sample price
                  </p>
                )}
              </div>
            </div>

            {dish.teluguName && (
              <p className="mb-2 text-xs font-medium text-[#789575]">{dish.teluguName}</p>
            )}

            <p className="mb-5 line-clamp-3 flex-1 text-[13.5px] leading-relaxed text-[#4C5649]">
              {dish.description}
            </p>

            <div className="mt-auto flex items-center justify-between border-t border-[#354A35]/10 pt-4">
              <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#4C5649]">
                {dish.category}
              </span>

              {cartItem && !justAdded ? (
                <motion.div
                  initial={{ scale: 0.9, opacity: 0.7 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="inline-flex items-center gap-2 rounded-full bg-[#354A35] px-2 py-1 text-[#E5E8CE]"
                >
                  <button
                    type="button"
                    onClick={() => updateQuantity(dish.slug, cartItem.quantity - 1)}
                    aria-label={`Remove one ${dish.name}`}
                    className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-[#789575]"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <motion.span
                    key={cartItem.quantity}
                    initial={{ scale: 1.35 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 20 }}
                    className="min-w-4 text-center text-xs font-semibold"
                  >
                    {cartItem.quantity}
                  </motion.span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(dish.slug, cartItem.quantity + 1)}
                    aria-label={`Add one more ${dish.name}`}
                    className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-[#789575]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </motion.div>
              ) : (
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  disabled={!dish.available}
                  onClick={handleAdd}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#FFFFFF] transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                    justAdded ? 'bg-[#354A35]' : 'bg-[#789575] hover:bg-[#354A35]'
                  }`}
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {justAdded ? (
                      <motion.span
                        key="added"
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        className="inline-flex items-center gap-1"
                      >
                        <Check className="h-3.5 w-3.5" /> Added
                      </motion.span>
                    ) : (
                      <motion.span
                        key="add"
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        className="inline-flex items-center gap-1"
                      >
                        <Plus className="h-3.5 w-3.5" /> Add
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.button>
              )}
            </div>
          </div>
        </article>
      </PerspectiveTiltCard>
    </motion.div>
  );
}
