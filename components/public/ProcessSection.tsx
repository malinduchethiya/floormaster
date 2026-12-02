'use client';

import { useState } from 'react';

const STEPS = [
  {
    number: '01',
    title: 'Consultation',
    summary: 'Understand the customer’s space and requirements.',
    detail:
      'We discuss your architectural vision, how the space will be used, traffic demands, and desired visual aesthetic—helping you compare titanium, polished concrete, epoxy, timber, or carpeting options.',
  },
  {
    number: '02',
    title: 'Site Assessment',
    summary: 'Evaluate the project and flooring requirements.',
    detail:
      'Our technical team visits your property to measure floor areas, inspect existing concrete slabs or screed levels, check moisture conditions, and identify any structural preparation needed.',
  },
  {
    number: '03',
    title: 'Solution & Planning',
    summary: 'Recommend suitable materials and finishing solutions.',
    detail:
      'We present a tailored specification, material samples, clear pricing, and an installation schedule aligned with your renovation or construction timeline.',
  },
  {
    number: '04',
    title: 'Professional Installation',
    summary: 'Execute the project with attention to quality and detail.',
    detail:
      'Our skilled installers prepare the substrate, apply waterproofing or leveling layers, and execute the flooring finish using precision diamond grinding, troweling, or resin equipment.',
  },
  {
    number: '05',
    title: 'Final Handover',
    summary: 'Complete the work and review the finished result.',
    detail:
      'Following final protective sealing and site cleanup, we walk through the finished floor with you and provide straightforward care guidelines to preserve its finish for years.',
  },
];

export function ProcessSection() {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const activeStep = STEPS[activeIndex] ?? STEPS[0];

  return (
    <section
      id="process"
      aria-labelledby="process-heading"
      className="py-20 md:py-28 bg-[#292A27] text-[#F7F6F2] border-b border-white/10"
    >
      <div className="w-[min(1280px,calc(100%-32px))] md:w-[min(1280px,calc(100%-56px))] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div>
            <p className="text-xs font-bold tracking-[0.14em] uppercase text-[#B58B5B] mb-3">
              HOW WE WORK
            </p>
            <h2
              id="process-heading"
              className="bc-display text-[clamp(2rem,3.6vw,3.1rem)] text-[#F7F6F2] text-balance"
            >
              A Structured Five-Stage Installation Process.
            </h2>
          </div>
          <p className="max-w-[400px] text-sm md:text-[15px] text-[#D8D0C3]/80 leading-[1.65]">
            From first consultation to final protective sealing, every stage is planned to deliver a durable, defect-free floor.
          </p>
        </div>

        {/* Interactive 5-Step Horizontal & Vertical Timeline */}
        <div className="grid grid-cols-1 lg:grid-cols-5 border-t border-white/15">
          {STEPS.map((step, index) => {
            const isSelected = index === activeIndex;
            return (
              <button
                key={step.number}
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-pressed={isSelected}
                className={`text-left p-6 sm:p-7 border-b lg:border-b-0 lg:border-r last:border-r-0 border-white/12 transition-colors flex flex-col justify-between cursor-pointer ${
                  isSelected
                    ? 'bg-[#20211F]'
                    : 'bg-transparent hover:bg-[#20211F]/50'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-5">
                    <span
                      className={`font-mono text-xs font-bold tracking-[0.08em] tabular-nums ${
                        isSelected ? 'text-[#B58B5B]' : 'text-[#D8D0C3]/60'
                      }`}
                    >
                      {step.number} —
                    </span>
                    <span
                      aria-hidden="true"
                      className={`h-0.5 w-8 transition-colors ${
                        isSelected ? 'bg-[#B58B5B]' : 'bg-white/15'
                      }`}
                    />
                  </div>

                  <h3 className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#F7F6F2]">
                    {step.title}
                  </h3>

                  <p className="mt-2.5 text-xs sm:text-sm leading-relaxed text-[#D8D0C3]/80">
                    {step.summary}
                  </p>
                </div>

                <span className="mt-6 inline-block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#B58B5B]">
                  {isSelected ? 'Active Stage' : 'Inspect Stage'}
                </span>
              </button>
            );
          })}
        </div>

        {/* Expanded Stage Detail Bar */}
        <div className="mt-8 p-6 sm:p-8 bg-[#20211F] border border-white/12 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <p className="text-xs font-mono font-bold uppercase tracking-[0.1em] text-[#B58B5B]">
              Stage {activeStep.number} · {activeStep.title}
            </p>
            <p className="mt-2 max-w-3xl text-sm md:text-[15px] leading-[1.7] text-[#F7F6F2]/90">
              {activeStep.detail}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={activeIndex === 0}
              onClick={() => setActiveIndex((prev) => Math.max(0, prev - 1))}
              className="px-4 py-2 border border-white/20 text-xs font-semibold uppercase tracking-[0.06em] text-[#F7F6F2] hover:border-[#B58B5B] disabled:opacity-35 transition-colors cursor-pointer"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={activeIndex === STEPS.length - 1}
              onClick={() => setActiveIndex((prev) => Math.min(STEPS.length - 1, prev + 1))}
              className="px-4 py-2 bg-[#B58B5B] text-[#20211F] text-xs font-bold uppercase tracking-[0.06em] hover:bg-[#a1784a] disabled:opacity-35 transition-colors cursor-pointer"
            >
              Next Stage
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
