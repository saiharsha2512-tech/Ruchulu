'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, MapPin, Sparkles } from 'lucide-react';
import { SAMPLE_DISHES, SAMPLE_REGIONS } from '@/lib/sampleData';
import { FadeUp, ParallaxImage, TextReveal } from '@/components/MotionPrimitives';

export default function RegionsPage() {
  return (
    <div className="bg-[#E5E8CE] pt-28 pb-24 text-[#292E27]">
      <section className="mx-auto max-w-7xl px-6 sm:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <FadeUp>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-[#789575]">
              Culinary Geography
            </p>
          </FadeUp>
          <TextReveal
            as="h1"
            text="Regional Kitchens"
            className="font-display text-5xl font-semibold text-[#354A35] sm:text-6xl"
          />
          <FadeUp delay={0.14}>
            <p className="mt-4 text-base leading-relaxed text-[#4C5649]">
              Andhra cuisine is five distinct landscapes shaped by monsoon coasts, river deltas,
              chilli plains, rocky plateaus, and northern hills.
            </p>
          </FadeUp>
        </div>

        <div className="mt-10 flex flex-wrap justify-center gap-3">
          {SAMPLE_REGIONS.map((region) => (
            <a
              key={region.slug}
              href={`#${region.slug}`}
              className="rounded-full border border-[#354A35]/20 bg-[#FFFFFF] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#354A35] transition hover:border-[#354A35] hover:bg-[#354A35] hover:text-[#E5E8CE]"
            >
              {region.name}
            </a>
          ))}
        </div>

        <div className="mt-16 space-y-24">
          {SAMPLE_REGIONS.map((region, idx) => {
            const reversed = idx % 2 === 1;
            const regionDishes = SAMPLE_DISHES.filter((d) => d.region === region.name);

            return (
              <section
                id={region.slug}
                key={region.slug}
                className="scroll-mt-28 border-t border-[#354A35]/15 pt-16"
              >
                <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
                  <div className={`lg:col-span-6 ${reversed ? 'lg:order-2' : 'lg:order-1'}`}>
                    <ParallaxImage
                      src={region.image}
                      alt={`${region.name} signature dish`}
                      className="aspect-[4/3] rounded-3xl border border-[#354A35]/12 shadow-[0_22px_50px_rgba(53,74,53,0.12)]"
                      imgClassName="food-photo"
                      offset={22}
                    />
                  </div>

                  <div className={`lg:col-span-6 ${reversed ? 'lg:order-1' : 'lg:order-2'}`}>
                    <FadeUp>
                      <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.26em] text-[#789575]">
                        <MapPin className="h-3.5 w-3.5" />
                        0{idx + 1} &bull; {region.teluguName}
                      </p>
                      <h2 className="font-display mt-2 text-4xl font-semibold text-[#354A35] sm:text-5xl">
                        {region.name}
                      </h2>
                      <p className="font-display mt-2 text-xl italic text-[#4C5649]">
                        {region.tagline}
                      </p>
                      <p className="mt-4 text-base leading-relaxed text-[#292E27]/85">
                        {region.description}
                      </p>

                      <div className="mt-6 rounded-2xl border border-[#354A35]/10 bg-[#FFFFFF] p-5">
                        <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#354A35]">
                          <Sparkles className="h-3.5 w-3.5 text-[#789575]" />
                          Signature Pantry Elements
                        </p>
                        <ul className="grid gap-2 text-sm text-[#4C5649] sm:grid-cols-2">
                          {region.signatureElements.map((el) => (
                            <li key={el} className="flex items-start gap-2">
                              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#789575]" />
                              <span>{el}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="mt-6">
                        <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#4C5649]">
                          Dishes from this kitchen ({regionDishes.length})
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {regionDishes.map((d) => (
                            <Link
                              key={d.slug}
                              href={`/menu?region=${encodeURIComponent(region.name)}&search=${encodeURIComponent(d.name)}`}
                              className="rounded-full border border-[#354A35]/18 bg-[#FFFFFF] px-3 py-1 text-xs font-medium text-[#354A35] transition hover:bg-[#789575] hover:border-[#789575] hover:text-[#FFFFFF]"
                            >
                              {d.name}
                            </Link>
                          ))}
                        </div>
                      </div>

                      <Link
                        href={`/menu?region=${encodeURIComponent(region.name)}`}
                        className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#354A35] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#E5E8CE] transition hover:bg-[#789575] hover:text-[#FFFFFF]"
                      >
                        Order {region.name} Dishes
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </FadeUp>
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      </section>
    </div>
  );
}
