'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Flame, HeartHandshake, Leaf, Sparkles } from 'lucide-react';
import { FadeUp, ParallaxImage, TextReveal } from '@/components/MotionPrimitives';

const MILESTONES = [
  {
    chapter: 'I. The Rivers',
    title: 'Godavari & Krishna Delta Abundance',
    body: 'Fertile silt beds along the Godavari and Krishna rivers give Andhra cuisine its foundation—fragrant rice harvests, tender greens, fresh coconut, and delicate sweets wrapped in paper-thin starch.',
  },
  {
    chapter: 'II. The Fire',
    title: 'Guntur Chillies & Red Sorrel',
    body: 'In Krishna-Guntur, sun-dried chillies are prized not merely for heat but for ruby colour, smoky depth, and warmth. Paired with tart gongura leaves, they create Andhra’s unmistakable signature.',
  },
  {
    chapter: 'III. The Coast',
    title: 'Bay of Bengal Tamarind Reductions',
    body: 'Along Nellore and Visakhapatnam, kitchens balance the sea’s richness with aged tamarind, roasted fenugreek, whole garlic, and raw mango notes simmered slowly in seasoned clay pots.',
  },
  {
    chapter: 'IV. The Plateau',
    title: 'Rayalaseema Hearth & Heritage',
    body: 'Across the rocky Deccan plains, stone-ground spices, slow-braised country chicken, hearty horse-gram broths, and toasted groundnut chutneys tell stories of warmth and resilience.',
  },
];

export default function StoryPage() {
  return (
    <div className="bg-[#E5E8CE] pt-28 pb-24 text-[#292E27]">
      <section className="mx-auto max-w-7xl px-6 sm:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <FadeUp>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-[#789575]">
              Our Story &bull; మా కథ
            </p>
          </FadeUp>
          <TextReveal
            as="h1"
            text="From the Godavari to Rayalaseema, Every Dish Tells a Story."
            className="font-display text-5xl font-semibold leading-[1.08] text-[#354A35] sm:text-6xl"
          />
          <FadeUp delay={0.14}>
            <p className="mt-5 text-base leading-relaxed text-[#4C5649] sm:text-lg">
              RUCHULU—meaning &ldquo;flavours&rdquo; in Telugu—celebrates the regional kitchens of
              Andhra Pradesh with calm contemporary restraint, natural ingredients, and unhurried
              warmth.
            </p>
          </FadeUp>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-12">
          <ParallaxImage
            src="/images/hero-feast.jpg"
            alt="Traditional Andhra banana-leaf feast spread"
            className="aspect-[16/10] rounded-3xl border border-[#354A35]/12 shadow-lg md:col-span-8"
            imgClassName="food-photo"
            offset={20}
          />
          <ParallaxImage
            src="/images/andhra-sweets.jpg"
            alt="Handcrafted festive Andhra sweets"
            className="aspect-[4/5] rounded-3xl border border-[#354A35]/12 shadow-lg md:col-span-4 md:aspect-auto"
            imgClassName="food-photo"
            offset={-18}
          />
        </div>

        <div className="mt-20 grid gap-6 md:grid-cols-3">
          {[
            {
              icon: Flame,
              title: 'Layered Heat, Never Flat',
              text: 'Every dish is balanced with tang, toasted nuttiness, garlic perfume, and ghee so spice arrives with aroma and grace.',
            },
            {
              icon: Leaf,
              title: 'Honest Regional Respect',
              text: 'We celebrate Coastal Andhra, Godavari, Krishna-Guntur, Rayalaseema, and North Andhra without flattening them into one generic menu.',
            },
            {
              icon: HeartHandshake,
              title: 'Telugu Hospitality',
              text: 'From steaming pappu drizzled with ghee to cooling majjiga at the end, every meal is meant to be shared generously.',
            },
          ].map(({ icon: Icon, title, text }, idx) => (
            <FadeUp
              key={title}
              delay={idx * 0.08}
              className="rounded-3xl border border-[#354A35]/12 bg-[#FFFFFF] p-8"
            >
              <span className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#354A35] text-[#E5E8CE]">
                <Icon className="h-5 w-5" />
              </span>
              <h2 className="font-display text-2xl font-semibold text-[#354A35]">{title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#4C5649]">{text}</p>
            </FadeUp>
          ))}
        </div>

        <section className="mt-24 rounded-[2.2rem] bg-[#354A35] px-7 py-16 text-[#E5E8CE] sm:px-12 lg:py-20">
          <div className="mb-12 max-w-2xl">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.28em] text-[#E5E8CE]/75">
              Culinary Chapters
            </p>
            <h2 className="font-display text-4xl font-semibold text-[#FFFFFF] sm:text-5xl">
              How Andhra Flavours Come Together
            </h2>
          </div>

          <div className="grid gap-8 md:grid-cols-2">
            {MILESTONES.map((item, idx) => (
              <FadeUp
                key={item.chapter}
                delay={idx * 0.07}
                className="rounded-2xl border border-[#E5E8CE]/20 bg-[#FFFFFF]/8 p-7"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#E5E8CE]/80">
                  {item.chapter}
                </p>
                <h3 className="font-display mt-2 text-3xl font-semibold text-[#FFFFFF]">
                  {item.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#E5E8CE]/85">{item.body}</p>
              </FadeUp>
            ))}
          </div>
        </section>

        <FadeUp className="mt-16 flex flex-col items-center justify-between gap-6 rounded-3xl border border-[#354A35]/12 bg-[#FFFFFF] p-8 text-center sm:flex-row sm:text-left">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#789575]">
              <Sparkles className="h-3.5 w-3.5" /> Experience RUCHULU
            </p>
            <h3 className="font-display mt-1 text-3xl font-semibold text-[#354A35]">
              Ready to explore the kitchen?
            </h3>
            <p className="mt-1 text-sm text-[#4C5649]">
              Browse all 42 dishes, filter by spice or region, or reserve a banana-leaf table.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/menu"
              className="inline-flex items-center gap-2 rounded-full bg-[#354A35] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#E5E8CE] transition hover:bg-[#789575] hover:text-[#FFFFFF]"
            >
              Explore Menu
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/reservations"
              className="inline-flex items-center gap-2 rounded-full border border-[#354A35]/30 px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#354A35] transition hover:bg-[#E5E8CE]"
            >
              Book a Table
            </Link>
          </div>
        </FadeUp>
      </section>
    </div>
  );
}
