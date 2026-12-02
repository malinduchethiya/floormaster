'use client';

import { useMemo, useState } from 'react';
import { ArrowRight, MessageCircle, Phone } from 'lucide-react';
import {
  calculateBuildEstimate,
  formatCurrencyCompact,
  formatEstimateSummary,
} from '@/lib/estimator';
import {
  PROJECT_CATEGORIES,
  type AreaUnit,
  type FinishTier,
  type ProjectCategory,
  type SiteReadiness,
  type SiteSettings,
} from '@/lib/types';
import { buildTelUrl, buildWhatsAppUrl } from '@/lib/validation';

interface EstimatorSectionProps {
  settings: SiteSettings;
  onRequestQuote: (projectType: ProjectCategory, summaryText: string) => void;
}

const FINISH_TIERS: Array<{ value: FinishTier; note: string }> = [
  { value: 'Standard', note: 'Commercial screed & protective floor spec' },
  { value: 'Architectural', note: 'Seamless titanium, diamond polish & custom joints' },
  { value: 'Premium', note: 'High-build metallic epoxy, timber & waterproofing' },
];

const SITE_OPTIONS: SiteReadiness[] = [
  'Cleared Site',
  'Needs Site Prep',
  'Full Design + Permits',
];

export function EstimatorSection({
  settings,
  onRequestQuote,
}: EstimatorSectionProps) {
  const [projectType, setProjectType] = useState<ProjectCategory>('Commercial');
  const [unit, setUnit] = useState<AreaUnit>('sqft');
  const [area, setArea] = useState<number>(4500);
  const [finishTier, setFinishTier] = useState<FinishTier>('Architectural');
  const [siteReadiness, setSiteReadiness] = useState<SiteReadiness>('Cleared Site');

  const sliderMin = unit === 'sqft' ? 500 : 50;
  const sliderMax = unit === 'sqft' ? 40000 : 4000;
  const sliderStep = unit === 'sqft' ? 250 : 25;

  const handleUnitChange = (nextUnit: AreaUnit) => {
    if (nextUnit === unit) return;
    const converted =
      nextUnit === 'sqm' ? Math.round(area / 10.7639) : Math.round(area * 10.7639);
    setUnit(nextUnit);
    setArea(Math.max(nextUnit === 'sqm' ? 50 : 500, converted));
  };

  const estimate = useMemo(
    () =>
      calculateBuildEstimate({
        projectType,
        area,
        unit,
        finishTier,
        siteReadiness,
      }),
    [projectType, area, unit, finishTier, siteReadiness]
  );

  const summaryText = useMemo(
    () =>
      formatEstimateSummary(
        { projectType, area, unit, finishTier, siteReadiness },
        estimate
      ),
    [projectType, area, unit, finishTier, siteReadiness, estimate]
  );

  const whatsappHref = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hello Floor Master, ${summaryText}`
  );
  const telHref = buildTelUrl(settings.phoneNumber);

  return (
    <section
      id="estimator"
      aria-labelledby="estimator-heading"
      className="py-20 md:py-28 bg-[#111315] text-[#F4F5F6] border-b border-white/15"
    >
      <div className="w-[min(1440px,calc(100%-32px))] md:w-[min(1440px,calc(100%-56px))] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-8 border-b border-white/15 items-end">
          <div className="lg:col-span-7">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.12em] text-[#E05A2B]">
              04 · AREA &amp; BUDGET ENGINEERING CALCULATOR
            </p>
            <h2
              id="estimator-heading"
              className="mt-2 bc-display text-[clamp(2rem,3.5vw,3.15rem)] text-[#F4F5F6] text-balance"
            >
              Interactive Cost &amp; Schedule Estimator.
            </h2>
          </div>
          <div className="lg:col-span-5 lg:border-l lg:border-white/15 lg:pl-8">
            <p className="text-sm md:text-[15px] text-[#E2E5E9]/80 leading-[1.6]">
              Configure your floor category, square footage, and specification grade to generate a live trade allocation before dispatching to our Sri Lankan estimating desk.
            </p>
          </div>
        </div>

        {/* Architectural Tech Split Calculator */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 border border-white/15 bg-[#191C20]">
          {/* Left 7-Col Parameter Console */}
          <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 space-y-8 border-b lg:border-b-0 lg:border-r border-white/15">
            {/* 01. Project Category */}
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#E05A2B] mb-3">
                01. SELECT PROJECT CATEGORY
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 border-t border-l border-white/15">
                {PROJECT_CATEGORIES.map((category) => {
                  const selected = projectType === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setProjectType(category)}
                      className={`px-3 py-2.5 text-left font-display text-xs font-bold border-r border-b border-white/15 transition-colors truncate cursor-pointer ${
                        selected
                          ? 'bg-[#E05A2B] text-white'
                          : 'bg-[#111315] text-[#E2E5E9]/80 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 02. Area Input & Slider */}
            <div className="pt-6 border-t border-white/12">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <label
                  htmlFor="estimator-area-input"
                  className="font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#E05A2B]"
                >
                  02. GROSS FLOOR / BUILD AREA
                </label>

                <div className="inline-flex border border-white/20 bg-[#111315]">
                  {(['sqft', 'sqm'] as const).map((u) => (
                    <button
                      key={u}
                      type="button"
                      aria-pressed={unit === u}
                      onClick={() => handleUnitChange(u)}
                      className={`px-3 py-1 font-mono text-xs font-bold uppercase transition-colors cursor-pointer ${
                        unit === u
                          ? 'bg-[#E05A2B] text-white'
                          : 'text-[#E2E5E9]/70 hover:text-white'
                      }`}
                    >
                      {u === 'sqft' ? 'SQ FT' : 'M²'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-4">
                <input
                  id="estimator-area-slider"
                  type="range"
                  min={sliderMin}
                  max={sliderMax}
                  step={sliderStep}
                  value={Math.min(sliderMax, Math.max(sliderMin, area))}
                  aria-label="Build area slider"
                  onChange={(e) => setArea(Number(e.target.value))}
                  className="flex-1 accent-[#E05A2B] cursor-pointer"
                />
                <div className="flex items-center gap-2 shrink-0">
                  <input
                    id="estimator-area-input"
                    type="number"
                    min={unit === 'sqft' ? 250 : 25}
                    max={unit === 'sqft' ? 250000 : 23000}
                    value={area}
                    onChange={(e) => {
                      const next = Number(e.target.value);
                      setArea(Number.isFinite(next) && next > 0 ? next : 0);
                    }}
                    className="w-28 border border-white/25 bg-[#111315] px-3 py-2 text-right font-mono text-sm font-bold text-[#F4F5F6] tabular-nums focus:border-[#E05A2B] focus:outline-none"
                  />
                  <span className="font-mono text-xs text-[#E2E5E9]/75 w-10">
                    {unit === 'sqft' ? 'sq ft' : 'm²'}
                  </span>
                </div>
              </div>
            </div>

            {/* 03. Finish Tier */}
            <div className="pt-6 border-t border-white/12">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#E05A2B] mb-3">
                03. SPECIFICATION &amp; FINISH GRADE
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 border-t border-l border-white/15">
                {FINISH_TIERS.map((tier) => {
                  const selected = finishTier === tier.value;
                  return (
                    <button
                      key={tier.value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setFinishTier(tier.value)}
                      className={`text-left p-4 border-r border-b border-white/15 transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#E05A2B] text-white'
                          : 'bg-[#111315] text-[#F4F5F6] hover:bg-white/5'
                      }`}
                    >
                      <p className="font-display text-sm font-bold">
                        {tier.value}
                      </p>
                      <p
                        className={`mt-1 text-xs leading-snug ${
                          selected ? 'text-white/90' : 'text-[#E2E5E9]/70'
                        }`}
                      >
                        {tier.note}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 04. Site Readiness */}
            <div className="pt-6 border-t border-white/12">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#E05A2B] mb-3">
                04. SUBSTRATE &amp; SITE READINESS
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 border-t border-l border-white/15">
                {SITE_OPTIONS.map((option) => {
                  const selected = siteReadiness === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setSiteReadiness(option)}
                      className={`px-4 py-3 text-left font-display text-xs font-bold border-r border-b border-white/15 transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#E05A2B] text-white'
                          : 'bg-[#111315] text-[#E2E5E9]/80 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right 5-Col Live Tabular Engineering Readout */}
          <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 bg-[#111315] flex flex-col justify-between">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#E05A2B]">
                ESTIMATED ALLOCATION RANGE
              </p>
              <p
                data-testid="estimator-cost-range"
                className="mt-2 bc-display text-3xl sm:text-4xl text-[#F4F5F6] tabular-nums"
              >
                {formatCurrencyCompact(estimate.lowTotal)} –{' '}
                {formatCurrencyCompact(estimate.highTotal)}
              </p>

              <div className="mt-4 pb-4 border-b border-white/15 flex items-center justify-between gap-2 text-xs font-mono">
                <span className="text-[#E2E5E9]/70">PROJECTED SCHEDULE</span>
                <span
                  data-testid="estimator-timeline"
                  className="font-bold text-[#E05A2B] tabular-nums"
                >
                  {estimate.minMonths} – {estimate.maxMonths} MONTHS
                </span>
              </div>

              <div className="mt-5 space-y-2.5">
                <p className="font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#E2E5E9]/70">
                  PHASE &amp; TRADE BREAKDOWN
                </p>
                {estimate.phases.map((phase) => (
                  <div
                    key={phase.label}
                    className="flex items-baseline justify-between gap-4 py-2 border-b border-white/10 last:border-b-0 text-xs"
                  >
                    <span className="text-[#E2E5E9]/85">{phase.label}</span>
                    <span className="font-mono font-semibold text-[#F4F5F6] tabular-nums whitespace-nowrap">
                      {formatCurrencyCompact(phase.lowCost)} –{' '}
                      {formatCurrencyCompact(phase.highCost)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 pt-5 border-t border-white/15 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => onRequestQuote(projectType, summaryText)}
                className="inline-flex min-h-[48px] items-center justify-between px-5 py-3 bg-[#E05A2B] hover:bg-[#c94c20] text-white font-display text-xs font-bold uppercase tracking-[0.06em] transition-colors cursor-pointer"
              >
                <span>Request Itemized Site Quote</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="estimator-whatsapp-link"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 px-5 py-3 border border-white/25 hover:border-[#E05A2B] bg-[#191C20] text-[#F4F5F6] font-display text-xs font-bold uppercase tracking-[0.06em] transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4 text-[#E05A2B]" aria-hidden="true" />
                <span>Send Estimate on WhatsApp</span>
              </a>

              <a
                href={telHref}
                className="mt-1 inline-flex items-center justify-center gap-1.5 py-1 font-mono text-xs text-[#E2E5E9]/80 hover:text-white tabular-nums"
              >
                <Phone className="w-3.5 h-3.5 text-[#E05A2B]" aria-hidden="true" />
                <span>DIRECT ESTIMATOR LINE: {settings.phoneNumber}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
