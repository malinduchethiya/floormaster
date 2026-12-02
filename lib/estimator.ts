import type {
  AreaUnit,
  EstimateInput,
  EstimatePhase,
  EstimateResult,
  FinishTier,
  ProjectCategory,
  SiteReadiness,
} from './types';

export const SQM_TO_SQFT = 10.7639;
export const MIN_AREA_SQFT = 250;
export const MAX_AREA_SQFT = 250000;

const BASE_RATE_PER_SQFT: Record<ProjectCategory, { low: number; high: number; monthsPer10k: number; baseMonths: number }> = {
  Residential: { low: 210, high: 295, monthsPer10k: 5.5, baseMonths: 6 },
  Commercial: { low: 245, high: 340, monthsPer10k: 4.2, baseMonths: 7 },
  Industrial: { low: 195, high: 275, monthsPer10k: 3.5, baseMonths: 5 },
  'Decorative Flooring': { low: 160, high: 235, monthsPer10k: 3.0, baseMonths: 2 },
  'Concrete Polishing': { low: 135, high: 195, monthsPer10k: 2.5, baseMonths: 2 },
  Renovation: { low: 145, high: 225, monthsPer10k: 4.8, baseMonths: 3 },
  Structural: { low: 185, high: 265, monthsPer10k: 3.8, baseMonths: 4 },
  Civil: { low: 120, high: 190, monthsPer10k: 3.2, baseMonths: 4 },
};

const FINISH_MULTIPLIER: Record<FinishTier, number> = {
  Standard: 1.0,
  Architectural: 1.24,
  Premium: 1.52,
};

const SITE_READINESS_MULTIPLIER: Record<SiteReadiness, { cost: number; extraMonths: number }> = {
  'Cleared Site': { cost: 1.0, extraMonths: 0 },
  'Needs Site Prep': { cost: 1.09, extraMonths: 1 },
  'Full Design + Permits': { cost: 1.15, extraMonths: 2 },
};

const PHASE_ALLOCATION: Array<{ label: string; sharePercent: number }> = [
  { label: 'Pre-construction, permits & site prep', sharePercent: 16 },
  { label: 'Foundation & structural frame', sharePercent: 34 },
  { label: 'Envelope, MEP & core systems', sharePercent: 28 },
  { label: 'Interior finishes & closeout', sharePercent: 22 },
];

export function convertToSqFt(area: number, unit: AreaUnit): number {
  const safe = Number.isFinite(area) ? area : 0;
  const rawSqFt = unit === 'sqm' ? safe * SQM_TO_SQFT : safe;
  return Math.round(Math.min(MAX_AREA_SQFT, Math.max(MIN_AREA_SQFT, rawSqFt)));
}

function roundToNearestThousand(amount: number): number {
  return Math.round(amount / 1000) * 1000;
}

export function calculateBuildEstimate(input: EstimateInput): EstimateResult {
  const areaSqFt = convertToSqFt(input.area, input.unit);
  const categoryRates = BASE_RATE_PER_SQFT[input.projectType] ?? BASE_RATE_PER_SQFT.Commercial;
  const finishFactor = FINISH_MULTIPLIER[input.finishTier] ?? 1.0;
  const siteFactor = SITE_READINESS_MULTIPLIER[input.siteReadiness] ?? { cost: 1.0, extraMonths: 0 };

  // Mild volume efficiency discount for large floorplates (>15,000 sq ft)
  const scaleDiscount = areaSqFt > 15000 ? 0.94 : 1.0;

  const lowTotal = roundToNearestThousand(
    areaSqFt * categoryRates.low * finishFactor * siteFactor.cost * scaleDiscount
  );
  const highTotal = Math.max(
    lowTotal + 10000,
    roundToNearestThousand(
      areaSqFt * categoryRates.high * finishFactor * siteFactor.cost * scaleDiscount
    )
  );

  const rawMonths =
    categoryRates.baseMonths +
    Math.sqrt(areaSqFt / 10000) * categoryRates.monthsPer10k +
    siteFactor.extraMonths;
  const minMonths = Math.max(2, Math.round(rawMonths));
  const maxMonths = Math.max(minMonths + 2, Math.round(rawMonths * 1.25));

  const phases: EstimatePhase[] = PHASE_ALLOCATION.map((phase) => ({
    label: phase.label,
    sharePercent: phase.sharePercent,
    lowCost: roundToNearestThousand((lowTotal * phase.sharePercent) / 100),
    highCost: roundToNearestThousand((highTotal * phase.sharePercent) / 100),
  }));

  return {
    areaSqFt,
    lowTotal,
    highTotal,
    minMonths,
    maxMonths,
    phases,
  };
}

export function formatCurrencyCompact(amount: number): string {
  if (amount >= 1_000_000) {
    const millions = amount / 1_000_000;
    return `$${millions.toFixed(millions >= 10 ? 1 : 2)}M`;
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatEstimateSummary(
  input: EstimateInput,
  result: EstimateResult
): string {
  const unitLabel = input.unit === 'sqm' ? 'm²' : 'sq ft';
  const displayedArea = Math.max(1, Math.round(input.area)).toLocaleString('en-US');
  return [
    `${input.projectType} project (~${displayedArea} ${unitLabel}, ${input.finishTier} finish, ${input.siteReadiness}).`,
    `Ballpark range: ${formatCurrencyCompact(result.lowTotal)}–${formatCurrencyCompact(result.highTotal)}, est. ${result.minMonths}–${result.maxMonths} months.`,
    'Requesting a formal site review and itemized proposal.',
  ].join(' ');
}
