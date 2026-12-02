'use client';

import { useState } from 'react';
import { MoveHorizontal } from 'lucide-react';
import { SafeImage } from '@/components/SafeImage';

interface ComparisonItem {
  id: string;
  code: string;
  label: string;
  title: string;
  location: string;
  beforeLabel: string;
  afterLabel: string;
  beforeImage: string;
  afterImage: string;
  summary: string;
  abrasionRating: string;
  reflectanceGain: string;
}

const COMPARISONS: ComparisonItem[] = [
  {
    id: 'substrate-to-titanium',
    code: 'Study I',
    label: 'Diamond Polished Concrete',
    title: 'Raw Structural Slab to Mirror-Polished Architectural Concrete',
    location: 'Planetary Grinding · Lithium Silicate Densification · 3000-Grit Sheen',
    beforeLabel: 'Before · Unprepared Concrete Substrate',
    afterLabel: 'After · Diamond-Ground & Densified Surface',
    beforeImage: '/images/project-structural.jpg',
    afterImage: '/images/concrete-cut-polish.jpg',
    summary:
      'Slide the divider to observe how an unsealed structural concrete slab is transformed into a planetary diamond-ground, dust-free architectural floor.',
    abrasionRating: '+400% Surface Density',
    reflectanceGain: '+65% Natural Light Reflection',
  },
  {
    id: 'shell-to-metallic-epoxy',
    code: 'Study II',
    label: 'Seamless Metallic Epoxy',
    title: 'Porous Concrete Base to Seamless Metallic Resin Finish',
    location: 'Diamond Profiling · Vapor Barrier · Multi-Coat Metallic Resin',
    beforeLabel: 'Before · Porous Uncoated Concrete Base',
    afterLabel: 'After · Seamless High-Build Metallic Epoxy',
    beforeImage: '/images/project-structural.jpg',
    afterImage: '/images/epoxy-metallic-flooring.jpg',
    summary:
      'Observe how raw concrete slabs are leveled and sealed with a three-dimensional metallic resin system crafted for galleries, studios, and showrooms.',
    abrasionRating: '100% Non-Porous Surface Seal',
    reflectanceGain: 'Soft Pearlescent Depth',
  },
];

export function BeforeAfterShowcase() {
  const [selectedId, setSelectedId] = useState<string>(COMPARISONS[0].id);
  const [splitPercent, setSplitPercent] = useState<number>(50);

  const active = COMPARISONS.find((c) => c.id === selectedId) ?? COMPARISONS[0];

  return (
    <section
      id="progress"
      aria-labelledby="before-after-heading"
      className="py-20 md:py-28 bg-[#1B5E3A] text-white"
    >
      <div className="w-[min(1400px,calc(100%-32px))] md:w-[min(1400px,calc(100%-64px))] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left 4-Col Editorial Story & Study Switcher on Leaf Green Background */}
          <div className="lg:col-span-4 flex flex-col justify-between">
            <div>
              <p className="text-xs sm:text-sm tracking-[0.16em] uppercase text-[#A7F3D0] font-normal">
                02 · Surface Transformation Study
              </p>
              <h2
                id="before-after-heading"
                className="mt-3 bc-display text-[clamp(2.4rem,4vw,3.8rem)] text-white font-normal text-balance"
              >
                From raw substrate to refined permanence.
              </h2>
              <p className="mt-4 text-base md:text-lg leading-[1.75] text-white/90 font-normal">
                {active.summary}
              </p>

              {/* Soft Curved Study Selector */}
              <div className="mt-7">
                <p className="text-xs sm:text-sm text-white/80 mb-2.5">
                  Select Material Transformation
                </p>
                <div
                  role="tablist"
                  aria-label="Choose a flooring transformation comparison"
                  className="grid grid-cols-1 gap-2 p-2 rounded-2xl bg-[#14472C]"
                >
                  {COMPARISONS.map((item) => {
                    const isSelected = item.id === active.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => {
                          setSelectedId(item.id);
                          setSplitPercent(50);
                        }}
                        className={`px-5 py-3.5 rounded-xl text-left transition-all flex items-center justify-between gap-3 cursor-pointer ${
                          isSelected
                            ? 'bg-white text-[#0F2C59] shadow-md'
                            : 'text-white/85 hover:bg-[#1E6F43] hover:text-white'
                        }`}
                      >
                        <span className="font-display text-xl font-normal">
                          {item.label}
                        </span>
                        <span
                          className={`font-display italic text-base ${
                            isSelected ? 'text-[#1E6F43]' : 'text-[#A7F3D0]'
                          }`}
                        >
                          {item.code}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Borderless Soft Curved Notes in White & Deep Blue */}
            <div className="mt-8 grid grid-cols-2 gap-3.5">
              <div className="rounded-2xl bg-white text-[#0F2C59] p-5">
                <span className="block text-xs tracking-[0.08em] uppercase text-[#1E6F43]">
                  Material Integrity
                </span>
                <span className="mt-1.5 block font-display text-xl font-normal text-[#0F2C59]">
                  {active.abrasionRating}
                </span>
              </div>
              <div className="rounded-2xl bg-[#0F2C59] text-white p-5">
                <span className="block text-xs tracking-[0.08em] uppercase text-[#68D391]">
                  Ambient Character
                </span>
                <span className="mt-1.5 block font-display text-xl font-normal text-white">
                  {active.reflectanceGain}
                </span>
              </div>
            </div>
          </div>

          {/* Right 8-Col Curved Interactive Comparison Canvas in Crisp White */}
          <div className="lg:col-span-8 rounded-3xl bg-white text-[#0F2C59] p-5 sm:p-7 shadow-2xl">
            <div className="px-2 pb-4 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-[#475569]">
              <span>{active.beforeLabel}</span>
              <span className="text-[#1E6F43]">{active.afterLabel}</span>
            </div>

            <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] min-h-[300px] rounded-2xl overflow-hidden bg-[#0F2C59] select-none">
              <SafeImage
                src={active.afterImage}
                alt={`${active.title} — ${active.afterLabel}`}
                fallbackTitle={active.afterLabel}
                className="absolute inset-0 w-full h-full object-cover"
              />

              <div
                className="absolute inset-0 overflow-hidden"
                style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
              >
                <SafeImage
                  src={active.beforeImage}
                  alt={`${active.title} — ${active.beforeLabel}`}
                  fallbackTitle={active.beforeLabel}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              </div>

              {/* Curved Soft Handle */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 z-10 w-0.5 bg-white"
                style={{ left: `${splitPercent}%` }}
              >
                <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 grid w-12 h-12 rounded-full place-items-center bg-[#0F2C59] text-white shadow-lg">
                  <MoveHorizontal className="w-5 h-5 text-[#68D391]" />
                </div>
              </div>

              <input
                type="range"
                min={5}
                max={95}
                value={splitPercent}
                aria-label="Compare flooring phase before and after"
                onChange={(e) => setSplitPercent(Number(e.target.value))}
                className="absolute inset-0 z-20 w-full h-full opacity-0 cursor-ew-resize"
              />
            </div>

            <div className="px-2 pt-4 flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="font-display text-xl sm:text-2xl font-normal text-[#0F2C59]">
                {active.title}
              </span>
              <span className="text-[#475569]">{active.location}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
