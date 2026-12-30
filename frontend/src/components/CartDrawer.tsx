'use client';

import React, { useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCart } from '@/context/CartContext';

export function CartDrawer() {
  const {
    items,
    isOpen,
    subtotal,
    tax,
    deliveryFee,
    grandTotal,
    toastMessage,
    closeCart,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) closeCart();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, closeCart]);

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeCart}
              className="fixed inset-0 z-[70] bg-[#292E27]/50 backdrop-blur-xs"
            />
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Your tasting tray cart"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-y-0 right-0 z-[80] flex w-full max-w-md flex-col bg-[#E5E8CE] text-[#292E27] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#354A35]/15 px-6 py-5">
                <div className="flex items-center gap-2.5">
                  <ShoppingBag className="h-5 w-5 text-[#354A35]" />
                  <h2 className="font-display text-2xl font-semibold text-[#354A35]">
                    Your Tasting Tray
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={closeCart}
                  aria-label="Close cart drawer"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#354A35]/20 bg-[#FFFFFF] text-[#354A35] transition hover:bg-[#354A35] hover:text-[#E5E8CE]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {items.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#FFFFFF] text-[#789575]">
                    <ShoppingBag className="h-7 w-7" />
                  </div>
                  <p className="font-display text-2xl text-[#354A35]">Your tray is empty</p>
                  <p className="mt-2 text-sm text-[#4C5649]">
                    Explore our five regional Andhra kitchens and add dishes to build your feast.
                  </p>
                  <Link
                    href="/menu"
                    onClick={closeCart}
                    className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#354A35] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#E5E8CE] transition hover:bg-[#789575] hover:text-[#FFFFFF]"
                  >
                    Browse Menu
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              ) : (
                <>
                  <div className="flex-1 space-y-3.5 overflow-y-auto px-6 py-5">
                    {items.map(({ dish, quantity }) => (
                      <motion.div
                        layout
                        key={dish.slug}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        className="flex gap-3.5 rounded-2xl border border-[#354A35]/10 bg-[#FFFFFF] p-3"
                      >
                        <div className="relative h-18 w-18 shrink-0 overflow-hidden rounded-xl bg-[#DCE0C2]">
                          <Image
                            src={dish.image}
                            alt={dish.name}
                            fill
                            sizes="72px"
                            className="food-photo object-cover"
                          />
                        </div>
                        <div className="flex flex-1 flex-col justify-between">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-display text-lg font-semibold leading-tight text-[#354A35]">
                                {dish.name}
                              </p>
                              <p className="text-[11px] text-[#4C5649]">
                                {dish.region} &bull; &#8377;{dish.price} each
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeItem(dish.slug)}
                              aria-label={`Remove ${dish.name}`}
                              className="text-[#4C5649] transition hover:text-[#292E27]"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                          <div className="mt-2 flex items-center justify-between">
                            <div className="inline-flex items-center gap-2 rounded-full bg-[#E5E8CE] px-2 py-0.5">
                              <button
                                type="button"
                                onClick={() => updateQuantity(dish.slug, quantity - 1)}
                                aria-label={`Decrease quantity of ${dish.name}`}
                                className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-[#354A35]/12"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <motion.span
                                key={quantity}
                                initial={{ scale: 1.35 }}
                                animate={{ scale: 1 }}
                                transition={{ type: 'spring', stiffness: 450, damping: 20 }}
                                className="min-w-4 text-center text-xs font-semibold"
                              >
                                {quantity}
                              </motion.span>
                              <button
                                type="button"
                                onClick={() => updateQuantity(dish.slug, quantity + 1)}
                                aria-label={`Increase quantity of ${dish.name}`}
                                className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-[#354A35]/12"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                            <span className="font-display text-lg font-semibold text-[#354A35]">
                              &#8377;{dish.price * quantity}
                            </span>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  <div className="border-t border-[#354A35]/15 bg-[#FFFFFF] px-6 py-5">
                    <div className="space-y-1.5 text-sm text-[#4C5649]">
                      <div className="flex justify-between">
                        <span>Subtotal (sample prices)</span>
                        <span>&#8377;{subtotal}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Estimated GST (5%)</span>
                        <span>&#8377;{tax}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>
                          Delivery {subtotal >= 800 && <span className="font-semibold text-[#354A35]">(Free)</span>}
                        </span>
                        <span>{deliveryFee === 0 ? '₹0' : `₹${deliveryFee}`}</span>
                      </div>
                      <div className="sage-divider my-2" />
                      <div className="flex justify-between font-display text-2xl font-semibold text-[#354A35]">
                        <span>Total</span>
                        <span>&#8377;{grandTotal}</span>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-col gap-2">
                      <Link
                        href="/order"
                        onClick={closeCart}
                        className="flex items-center justify-center gap-2 rounded-full bg-[#354A35] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#E5E8CE] transition hover:bg-[#789575] hover:text-[#FFFFFF]"
                      >
                        Proceed to Checkout
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={clearCart}
                        className="py-1.5 text-xs font-medium text-[#4C5649] underline-offset-4 hover:text-[#354A35] hover:underline"
                      >
                        Clear tray
                      </button>
                    </div>
                  </div>
                </>
              )}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Subtle toast feedback */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="fixed bottom-6 left-1/2 z-[90] flex -translate-x-1/2 items-center gap-2 rounded-full border border-[#E5E8CE]/20 bg-[#354A35] px-5 py-2.5 text-xs font-medium tracking-wide text-[#E5E8CE] shadow-2xl"
          >
            <CheckCircle2 className="h-4 w-4 text-[#E5E8CE]" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
