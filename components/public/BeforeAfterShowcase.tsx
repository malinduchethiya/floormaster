'use client';

import { useState } from 'react';
import { MoveHorizontal } from 'lucide-react';
import { SafeImage } from '@/components/SafeImage';

interface ComparisonItem {
  id: string;
  label: string;
  title: string;
  location: string;
  beforeLabel: string;
  afterLabel: string;
  beforeImage: string;
  afterImage: string;
  summary: string;
}

const COMPARISONS: ComparisonItem[] = [
  {
    id: 'substrate-to-titanium',
    label: 'Titanium & Polished Finish',
    title: 'Raw structural concrete slab to honed architectural finish',
    location: 'Surface Preparation · Diamond Grinding & Sealing',
    beforeLabel: 'Phase 1 · Raw Structural Concrete & Screed',
    afterLabel: 'Phase 2 · Diamond-Cut & Polished Architectural Floor',
    beforeImage: '/images/project-structural.jpg',
    afterImage: '/images/concrete-cut-polish.jpg',
    summary:
      'Drag the slider to compare an unprepared structural concrete substrate with a diamond-ground, densified, and mirror-polished commercial floor.',
  },
  {
    id: 'shell-to-metallic-epoxy',
    label: 'Metallic Epoxy Transformation',
    title: 'Industrial concrete bay to seamless metallic epoxy showroom',
    location: 'Resin System · Vapor Barrier & Metallic Topcoat',
    beforeLabel: 'Phase 1 · Uncoated Concrete Base',
    afterLabel: 'Phase 2 · Seamless Bronze Metallic Epoxy',
    beforeImage: '/images/project-structural.jpg',
    afterImage: '/images/epoxy-metallic-flooring.jpg',
    summary:
      'See how raw commercial concrete bays are transformed with self-leveling metallic epoxy resin for high-impact durability and light reflection.',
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
      className="py-20 md:py-28 bg-[#F7F6F2] text-[#20211F] border-b border-[#20211F]/10"
    >
      <div className="w-[min(1280px,calc(100%-32px))] md:w-[min(1280px,calc(100%-56px))] mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div>
            <p className="text-xs font-bold tracking-[0.14em] uppercase text-[#B58B5B] mb-3">
              SURFACE TRANSFORMATION
            </p>
            <h2
              id="before-after-heading"
              className="bc-display text-[clamp(1.85rem,3.3vw,2.75rem)] text-[#20211F] text-balance"
            >
              From Raw Slab to Architectural Finish.
            </h2>
            <p className="mt-2.5 max-w-[60ch] text-sm md:text-[15px] text-[#77766F] leading-[1.65]">
              {active.summary}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Choose a flooring transformation comparison"
            className="flex flex-wrap items-center gap-1.5 shrink-0"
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
                  className={`px-4 py-2 text-xs font-semibold tracking-[0.04em] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-[#20211F] text-[#F7F6F2]'
                      : 'bg-[#D8D0C3]/45 text-[#20211F] hover:bg-[#D8D0C3]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[#77766F]">
          <span>{active.beforeLabel}</span>
          <span>{active.afterLabel}</span>
        </div>

        <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] max-h-[540px] overflow-hidden border border-[#20211F]/12 bg-[#20211F] select-none">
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

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 z-10 w-0.5 bg-[#B58B5B]"
            style={{ left: `${splitPercent}%` }}
          >
            <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 grid w-10 h-10 place-items-center bg-[#20211F] text-[#B58B5B] border border-[#B58B5B] shadow-md">
              <MoveHorizontal className="w-4 h-4" />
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

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#77766F]">
          <span className="font-semibold text-[#20211F]">{active.title}</span>
          <span>{active.location}</span>
        </div>
      </div>
    </section>
  );
}
