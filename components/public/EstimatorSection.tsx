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
  { value: 'Standard', note: 'Durable commercial-grade spec' },
  { value: 'Architectural', note: 'Exposed concrete, steel & custom millwork' },
  { value: 'Premium', note: 'Bespoke stone, acoustic glass & high-spec MEP' },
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
  const [area, setArea] = useState<number>(6000);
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
    `Hello ${settings.businessName}, ${summaryText}`
  );
  const telHref = buildTelUrl(settings.phoneNumber);

  return (
    <section
      id="estimator"
      aria-labelledby="estimator-heading"
      className="py-16 md:py-24 bg-[#f8f7f4] text-[#111310] border-b border-[#111310]/12"
    >
      <div className="w-[min(1240px,calc(100%-32px))] md:w-[min(1240px,calc(100%-48px))] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-medium text-[#52564e] mb-2">
              Pre-Construction Planning · Cost & Schedule
            </p>
            <h2
              id="estimator-heading"
              className="bc-display text-[clamp(1.75rem,3vw,2.5rem)] text-[#111310] text-balance"
            >
              Interactive construction budget and timeline estimator.
            </h2>
          </div>
          <p className="max-w-[380px] text-sm md:text-[15px] text-[#52564e] leading-[1.6]">
            Configure scope, area, and specification tier to calculate a baseline trade allocation before requesting a formal site proposal.
          </p>
        </div>

        {/* Single-elevation container split by hairline border */}
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-xl border border-[#111310]/12 bg-white overflow-hidden">
          {/* Left Column: Parameters */}
          <div className="lg:col-span-7 p-6 sm:p-8 space-y-7 border-b lg:border-b-0 lg:border-r border-[#111310]/12">
            {/* 01. Project Type */}
            <div>
              <p className="text-xs font-semibold text-[#111310] mb-3">
                01. Project category
              </p>
              <div className="inline-flex flex-wrap gap-1.5 p-1 bg-[#f8f7f4] rounded-lg border border-[#111310]/10">
                {PROJECT_CATEGORIES.map((category) => {
                  const selected = projectType === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setProjectType(category)}
                      className={`px-3.5 py-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        selected
                          ? 'bg-[#111310] text-white'
                          : 'text-[#52564e] hover:text-[#111310]'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 02. Area Input & Slider */}
            <div className="pt-6 border-t border-[#111310]/10">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <label
                  htmlFor="estimator-area-input"
                  className="text-xs font-semibold text-[#111310]"
                >
                  02. Gross build area
                </label>

                <div className="inline-flex rounded-lg bg-[#f8f7f4] border border-[#111310]/10 p-0.5">
                  {(['sqft', 'sqm'] as const).map((u) => (
                    <button
                      key={u}
                      type="button"
                      aria-pressed={unit === u}
                      onClick={() => handleUnitChange(u)}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        unit === u
                          ? 'bg-[#111310] text-white'
                          : 'text-[#52564e] hover:text-[#111310]'
                      }`}
                    >
                      {u === 'sqft' ? 'sq ft' : 'm²'}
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
                  className="flex-1 accent-[#111310] cursor-pointer"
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
                    className="w-28 rounded-lg border border-[#111310]/20 bg-[#f8f7f4] px-3 py-2 text-right text-sm font-semibold text-[#111310] tabular-nums focus:border-[#111310] focus:outline-none"
                  />
                  <span className="text-xs text-[#52564e] w-9">
                    {unit === 'sqft' ? 'sq ft' : 'm²'}
                  </span>
                </div>
              </div>
            </div>

            {/* 03. Finish Tier */}
            <div className="pt-6 border-t border-[#111310]/10">
              <p className="text-xs font-semibold text-[#111310] mb-3">
                03. Architectural specification tier
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {FINISH_TIERS.map((tier) => {
                  const selected = finishTier === tier.value;
                  return (
                    <button
                      key={tier.value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setFinishTier(tier.value)}
                      className={`text-left rounded-lg border p-3.5 transition-colors cursor-pointer ${
                        selected
                          ? 'border-[#111310] bg-[#111310] text-white'
                          : 'border-[#111310]/15 bg-[#f8f7f4] text-[#111310] hover:border-[#111310]/40'
                      }`}
                    >
                      <p className="font-display text-sm font-bold">
                        {tier.value}
                      </p>
                      <p
                        className={`mt-1 text-xs leading-snug ${
                          selected ? 'text-white/75' : 'text-[#52564e]'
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
            <div className="pt-6 border-t border-[#111310]/10">
              <p className="text-xs font-semibold text-[#111310] mb-3">
                04. Site & permit status
              </p>
              <div className="inline-flex flex-wrap gap-1.5 p-1 bg-[#f8f7f4] rounded-lg border border-[#111310]/10">
                {SITE_OPTIONS.map((option) => {
                  const selected = siteReadiness === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setSiteReadiness(option)}
                      className={`px-3.5 py-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        selected
                          ? 'bg-[#111310] text-white'
                          : 'text-[#52564e] hover:text-[#111310]'
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Live Tabular Output */}
          <div className="lg:col-span-5 p-6 sm:p-8 bg-[#f8f7f4]/50 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium text-[#52564e]">
                Estimated construction range
              </p>
              <p
                data-testid="estimator-cost-range"
                className="mt-1.5 bc-display text-3xl sm:text-4xl text-[#111310] tabular-nums"
              >
                {formatCurrencyCompact(estimate.lowTotal)} –{' '}
                {formatCurrencyCompact(estimate.highTotal)}
              </p>

              <div className="mt-4 pb-4 border-b border-[#111310]/12 flex items-center justify-between gap-2 text-sm">
                <span className="text-[#52564e]">Projected schedule</span>
                <span
                  data-testid="estimator-timeline"
                  className="font-display font-bold text-[#111310] tabular-nums"
                >
                  {estimate.minMonths} – {estimate.maxMonths} months
                </span>
              </div>

              <div className="mt-5 space-y-2.5">
                <p className="text-xs font-semibold text-[#111310]">
                  Trade & phase breakdown
                </p>
                {estimate.phases.map((phase) => (
                  <div
                    key={phase.label}
                    className="flex items-baseline justify-between gap-4 py-2 border-b border-[#111310]/10 last:border-b-0 text-xs sm:text-[13px]"
                  >
                    <span className="text-[#52564e]">{phase.label}</span>
                    <span className="font-mono font-medium text-[#111310] tabular-nums whitespace-nowrap">
                      {formatCurrencyCompact(phase.lowCost)} –{' '}
                      {formatCurrencyCompact(phase.highCost)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 pt-5 border-t border-[#111310]/12 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => onRequestQuote(projectType, summaryText)}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#111310] hover:bg-[#232721] text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>Request Itemized Site Quote</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="estimator-whatsapp-link"
                className="inline-flex min-h-[46px] items-center justify-center gap-2 px-5 py-2.5 rounded-lg border border-[#111310]/20 hover:border-[#111310] bg-white text-[#111310] text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Send Estimate on WhatsApp</span>
              </a>

              <a
                href={telHref}
                className="mt-1 inline-flex items-center justify-center gap-1.5 py-1 text-xs font-medium text-[#52564e] hover:text-[#111310] tabular-nums"
              >
                <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Direct estimator line: {settings.phoneNumber}</span>
              </a>

              <p className="mt-2 text-[11px] leading-relaxed text-[#52564e]">
                Preliminary planning range. Fixed-price or GMP contract proposals follow on-site inspection and drawing review.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
