'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, ShoppingBag, User, X } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { useCart } from '@/context/CartContext';
import { useCustomerAuth } from '@/context/CustomerAuthContext';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/menu', label: 'Our Menu' },
  { href: '/regions', label: 'Regional Kitchens' },
  { href: '/story', label: 'Our Story' },
  { href: '/gallery', label: 'Gallery' },
  { href: '/order', label: 'Order' },
  { href: '/reservations', label: 'Reservations' },
  { href: '/contact', label: 'Contact' },
];

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { totalCount, openCart } = useCart();
  const { customer } = useCustomerAuth();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          scrolled || mobileOpen
            ? 'border-b border-[#354A35]/12 bg-[#E5E8CE]/95 text-[#292E27] shadow-[0_6px_28px_rgba(53,74,53,0.08)] backdrop-blur-md'
            : 'bg-[#E5E8CE]/75 text-[#292E27] backdrop-blur-xs'
        }`}
      >
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="group flex shrink-0 items-center gap-2.5" aria-label="RUCHULU Home">
            <BrandMark
              className="h-9 w-9 transition-transform duration-500 group-hover:rotate-12"
              color="#354A35"
            />
            <div className="flex flex-col leading-none">
              <span className="font-display text-2xl font-semibold tracking-[0.2em] text-[#354A35]">
                RUCHULU
              </span>
              <span className="mt-0.5 text-[9px] font-medium uppercase tracking-[0.26em] text-[#4C5649]">
                A Taste of Andhra
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-4 lg:flex xl:gap-5" aria-label="Primary Navigation">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative py-1 text-[12px] font-medium tracking-[0.03em] whitespace-nowrap transition-colors ${
                    active ? 'font-semibold text-[#354A35]' : 'text-[#292E27]/80 hover:text-[#354A35]'
                  }`}
                >
                  {link.label}
                  {active && (
                    <motion.span
                      layoutId="nav-sage-underline"
                      className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-[#789575]"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href={customer ? '/account' : '/login'}
              aria-label={customer ? 'Customer Account' : 'Sign In'}
              className="hidden items-center gap-1.5 rounded-full border border-[#354A35]/20 bg-[#FFFFFF]/80 px-3.5 py-2 text-xs font-semibold text-[#354A35] transition hover:border-[#354A35] hover:bg-[#354A35] hover:text-[#E5E8CE] sm:inline-flex"
            >
              <User className="h-3.5 w-3.5" />
              <span className="max-w-[90px] truncate">
                {customer ? customer.name.split(' ')[0] : 'Sign In'}
              </span>
            </Link>

            <button
              type="button"
              onClick={openCart}
              aria-label={`Open cart with ${totalCount} items`}
              className="relative flex items-center gap-1.5 rounded-full border border-[#354A35]/20 bg-[#FFFFFF]/80 px-3 py-2 text-xs font-semibold uppercase tracking-wider text-[#354A35] transition-all hover:border-[#354A35] hover:bg-[#354A35] hover:text-[#E5E8CE]"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden xl:inline">Tray</span>
              <motion.span
                key={totalCount}
                initial={{ scale: 1.45 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 480, damping: 18 }}
                className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#789575] px-1.5 text-[11px] font-bold text-[#FFFFFF]"
              >
                {totalCount}
              </motion.span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#354A35]/25 bg-[#FFFFFF]/60 text-[#354A35] lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.28 }}
            className="fixed inset-x-0 top-20 z-40 border-b border-[#E5E8CE]/15 bg-[#354A35] px-6 py-8 text-[#E5E8CE] shadow-2xl lg:hidden"
          >
            <nav className="flex flex-col gap-3.5" aria-label="Mobile Navigation">
              {NAV_LINKS.map((link, idx) => {
                const active = pathname === link.href;
                return (
                  <motion.div
                    key={link.href}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.035, duration: 0.25 }}
                  >
                    <Link
                      href={link.href}
                      className={`font-display block text-2xl tracking-wide transition-colors ${
                        active ? 'text-[#FFFFFF] underline underline-offset-4' : 'text-[#E5E8CE]/85 hover:text-[#FFFFFF]'
                      }`}
                    >
                      {link.label}
                    </Link>
                  </motion.div>
                );
              })}
              <div className="sage-divider-light my-2" />
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs uppercase tracking-[0.18em]">
                <Link
                  href={customer ? '/account' : '/login'}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#E5E8CE] px-4 py-2 font-semibold text-[#354A35]"
                >
                  <User className="h-3.5 w-3.5" />
                  {customer ? 'My Account' : 'Sign In / Register'}
                </Link>
                <Link href="/admin" className="text-[#E5E8CE]/75 hover:text-[#FFFFFF]">
                  Admin
                </Link>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
