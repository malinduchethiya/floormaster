'use client';

import { useState } from 'react';

const STEPS = [
  {
    number: '01',
    code: 'Chapter I',
    title: 'Material Dialogue & Specification',
    summary: 'Understanding spatial light, daily movement, and architectural character.',
    detail:
      'We evaluate how your space lives—natural light, humidity, and daily footfall—to curate the ideal titanium cement, polished concrete, epoxy, timber, or textile surface.',
    deliverable: 'Curated Specification & Physical Sample Board',
  },
  {
    number: '02',
    code: 'Chapter II',
    title: 'On-Site Substrate & Moisture Study',
    summary: 'Digital moisture readings, screed flatness verification, and laser measurement.',
    detail:
      'Our specialists visit your Sri Lankan site to record exact dimensions, test subfloor moisture vapor emission, inspect screed integrity, and plan discreet movement joints.',
    deliverable: 'Substrate Assessment & Exact Area Takeoff',
  },
  {
    number: '03',
    code: 'Chapter III',
    title: 'Transparent Proposal & Timeline',
    summary: 'Clear square-foot pricing and a calm, phased installation schedule.',
    detail:
      'You receive a complete, itemized proposal covering substrate leveling, damp-proof membranes, primary surface craft, protective sealing, and confirmed handover dates.',
    deliverable: 'Itemized Proposal & Schedule of Works',
  },
  {
    number: '04',
    code: 'Chapter IV',
    title: 'Substrate Preparation & Surface Craft',
    summary: 'Dust-extracted diamond grinding, screed leveling, and artisanal troweling.',
    detail:
      'Our in-house artisans prepare the slab with dust-controlled diamond tooling, apply vapor barriers, and execute hand-troweled titanium, concrete densification, or seamless resin.',
    deliverable: 'In-House Artisanal & Technical Execution',
  },
  {
    number: '05',
    code: 'Chapter V',
    title: 'Protective Sealing & Handover',
    summary: 'Mineral or satin sealing, fine joint detailing, and care guidance.',
    detail:
      'Following penetrating sealer curing and thorough site presentation, we walk the finished floor with you and provide tailored care notes for lasting beauty.',
    deliverable: 'Personal Walkthrough & Care Monograph',
  },
];

export function ProcessSection() {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const activeStep = STEPS[activeIndex] ?? STEPS[0];

  return (
    <section
      id="process"
      aria-labelledby="process-heading"
      className="py-20 md:py-28 bg-white text-[#0F2C59]"
    >
      <div className="w-[min(1400px,calc(100%-32px))] md:w-[min(1400px,calc(100%-64px))] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          <div className="lg:col-span-7">
            <p className="text-xs sm:text-sm tracking-[0.16em] uppercase text-[#1E6F43] font-normal">
              05 · The Method &amp; Craft
            </p>
            <h2
              id="process-heading"
              className="mt-3 bc-display text-[clamp(2.5rem,4.5vw,4.25rem)] text-[#0F2C59] font-normal text-balance"
            >
              Five quiet chapters from raw slab to finished floor.
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-base md:text-lg text-[#475569] leading-[1.75] font-normal">
              Enduring floors begin beneath the surface. Our five-stage practice honours patient substrate preparation, moisture control, and unhurried finishing.
            </p>
          </div>
        </div>

        {/* 5-Stage Soft Curved Editorial Cards */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {STEPS.map((step, index) => {
            const isSelected = index === activeIndex;
            return (
              <button
                key={step.number}
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-pressed={isSelected}
                className={`text-left p-6 rounded-3xl transition-all flex flex-col justify-between cursor-pointer ${
                  isSelected
                    ? 'bg-[#1E6F43] text-white shadow-xl'
                    : 'bg-[#EFF6FF] text-[#0F2C59] hover:bg-[#E0EEFF]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-5">
                    <span
                      className={`font-display italic text-lg ${
                        isSelected ? 'text-white' : 'text-[#1E6F43]'
                      }`}
                    >
                      {step.code}
                    </span>
                    <span
                      className={`text-xs tabular-nums ${
                        isSelected ? 'text-white/85' : 'text-[#475569]'
                      }`}
                    >
                      {step.number}
                    </span>
                  </div>

                  <h3 className="font-display text-2xl font-normal leading-snug">
                    {step.title}
                  </h3>

                  <p
                    className={`mt-3 text-sm leading-relaxed font-normal ${
                      isSelected ? 'text-white/95' : 'text-[#475569]'
                    }`}
                  >
                    {step.summary}
                  </p>
                </div>

                <span
                  className={`mt-6 inline-block text-xs tracking-[0.08em] uppercase ${
                    isSelected ? 'text-white' : 'text-[#1E6F43]'
                  }`}
                >
                  {isSelected ? 'Reading Chapter' : 'Read Note →'}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Stage Curved Architectural Blue Detail Card */}
        <div className="mt-6 rounded-3xl bg-[#0F2C59] text-white p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center shadow-xl">
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm text-white/80">
              <span className="text-[#68D391]">
                {activeStep.code} · {activeStep.title}
              </span>
              <span aria-hidden="true">·</span>
              <span>Outcome: {activeStep.deliverable}</span>
            </div>
            <p className="mt-3 font-display text-2xl sm:text-3xl font-normal leading-[1.5] text-white">
              {activeStep.detail}
            </p>
          </div>

          <div className="lg:col-span-4 flex items-center lg:justify-end gap-3">
            <button
              type="button"
              disabled={activeIndex === 0}
              onClick={() => setActiveIndex((prev) => Math.max(0, prev - 1))}
              className="px-6 py-3 rounded-full bg-white/15 text-sm font-normal text-white hover:bg-white/25 disabled:opacity-40 transition-colors cursor-pointer"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={activeIndex === STEPS.length - 1}
              onClick={() => setActiveIndex((prev) => Math.min(STEPS.length - 1, prev + 1))}
              className="px-6 py-3 rounded-full bg-[#1E6F43] hover:bg-[#165834] text-white text-sm font-normal disabled:opacity-40 transition-colors cursor-pointer"
            >
              Next Chapter
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
