'use client';

import { ArrowRight } from 'lucide-react';
import type { SiteSettings } from '@/lib/types';
import { SafeImage } from '@/components/SafeImage';

interface IntroSectionProps {
  settings?: SiteSettings;
}

const ENGINEERING_METRICS = [
  {
    code: '01.',
    value: '7 Systems',
    label: 'Specialized Surface & Civil Disciplines',
  },
  {
    code: '02.',
    value: '100%',
    label: 'Subfloor Moisture & Flatness Verification',
  },
  {
    code: '03.',
    value: '3000-Grit',
    label: 'Planetary Diamond Grinding & Polish Capability',
  },
  {
    code: '04.',
    value: '25 Districts',
    label: 'Islandwide Sri Lankan Site Execution',
  },
];

export function IntroSection({ settings }: IntroSectionProps) {
  const headline =
    settings?.aboutHeadline?.trim() ||
    'Precision Subfloor Engineering Meets Architectural Surface Design.';
  const description =
    settings?.aboutDescription?.trim() ||
    'At Floor Master, we combine civil substrate preparation with advanced architectural materials to deliver seamless, high-load floors across Sri Lanka.';

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="py-20 md:py-28 bg-[#F4F5F6] text-[#111315] border-b border-[#111315]/15"
    >
      <div className="w-[min(1440px,calc(100%-32px))] md:w-[min(1440px,calc(100%-56px))] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 border border-[#111315]/15 bg-white">
          {/* Left 6-Col Company Engineering Statement */}
          <div className="lg:col-span-6 p-6 sm:p-10 lg:p-12 border-b lg:border-b-0 lg:border-r border-[#111315]/15 flex flex-col justify-between">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-[0.12em] text-[#E05A2B]">
                07 · COMPANY PROFILE &amp; ENGINEERING CAPABILITY
              </p>

              <h2
                id="about-heading"
                className="mt-3 bc-display text-[clamp(1.85rem,3.1vw,2.75rem)] text-[#111315] text-balance"
              >
                {headline}
              </h2>

              <p className="mt-4 text-sm md:text-[15px] leading-[1.68] text-[#5A626E]">
                {description}
              </p>

              <p className="mt-3 text-sm md:text-[15px] leading-[1.68] text-[#5A626E]">
                Partnering directly with homeowners, principal architects, general contractors, hospitality groups, and industrial plant managers, our in-house teams execute every stage from laser screed leveling and damp-proofing to final surface polishing.
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-[#111315]/12 flex flex-wrap items-center justify-between gap-4">
              <a
                href="#contact"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 px-5 py-2.5 bg-[#111315] hover:bg-[#E05A2B] text-white font-display text-xs font-bold uppercase tracking-[0.06em] transition-colors whitespace-nowrap"
              >
                <span>Schedule Site Assessment</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>

              {settings?.serviceArea && (
                <span className="font-mono text-xs text-[#5A626E]">
                  {settings.serviceArea}
                </span>
              )}
            </div>
          </div>

          {/* Right 6-Col Visual + 2x2 Engineering Telemetry Grid */}
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div className="relative aspect-[16/9] w-full bg-[#191C20] overflow-hidden border-b border-[#111315]/15">
              <SafeImage
                src="/images/concrete-cut-polish.jpg"
                alt="Floor Master concrete cutting and diamond polishing team"
                fallbackTitle="Floor Master Engineering"
                className="w-full h-full object-cover"
              />
              <span className="absolute bottom-3 left-3 bg-[#111315]/90 text-[#F4F5F6] px-3 py-1 font-mono text-xs font-bold border border-white/15">
                FIELD EXECUTION · SRI LANKA
              </span>
            </div>

            <div className="grid grid-cols-2 border-t-0">
              {ENGINEERING_METRICS.map((metric, idx) => (
                <div
                  key={metric.code}
                  className={`p-5 sm:p-6 bg-[#F4F5F6] ${
                    idx % 2 === 0 ? 'border-r border-[#111315]/15' : ''
                  } ${idx < 2 ? 'border-b border-[#111315]/15' : ''}`}
                >
                  <span className="block font-mono text-xs font-bold text-[#E05A2B] tabular-nums">
                    {metric.code}
                  </span>
                  <p className="mt-1 font-display text-xl sm:text-2xl font-black text-[#111315] tabular-nums">
                    {metric.value}
                  </p>
                  <p className="mt-0.5 text-xs text-[#5A626E]">
                    {metric.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
