import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateBuildEstimate,
  convertToSqFt,
  formatCurrencyCompact,
  formatEstimateSummary,
  MAX_AREA_SQFT,
  MIN_AREA_SQFT,
} from './estimator';

test('convertToSqFt converts square meters and clamps extreme bounds', () => {
  assert.equal(convertToSqFt(100, 'sqm'), 1076);
  assert.equal(convertToSqFt(2500, 'sqft'), 2500);
  assert.equal(convertToSqFt(10, 'sqft'), MIN_AREA_SQFT);
  assert.equal(convertToSqFt(9999999, 'sqft'), MAX_AREA_SQFT);
  assert.equal(convertToSqFt(Number.NaN, 'sqft'), MIN_AREA_SQFT);
});

test('calculateBuildEstimate scales monotonically with finish tier and site readiness', () => {
  const baseline = calculateBuildEstimate({
    projectType: 'Residential',
    area: 4000,
    unit: 'sqft',
    finishTier: 'Standard',
    siteReadiness: 'Cleared Site',
  });

  const premium = calculateBuildEstimate({
    projectType: 'Residential',
    area: 4000,
    unit: 'sqft',
    finishTier: 'Premium',
    siteReadiness: 'Full Design + Permits',
  });

  assert.ok(baseline.lowTotal > 0);
  assert.ok(baseline.highTotal > baseline.lowTotal);
  assert.ok(premium.lowTotal > baseline.lowTotal);
  assert.ok(premium.minMonths > baseline.minMonths);
  assert.equal(baseline.phases.length, 4);

  const shareTotal = baseline.phases.reduce((sum, p) => sum + p.sharePercent, 0);
  assert.equal(shareTotal, 100);
});

test('formatCurrencyCompact and formatEstimateSummary produce clean WhatsApp-ready copy', () => {
  assert.equal(formatCurrencyCompact(425000), '$425,000');
  assert.equal(formatCurrencyCompact(1850000), '$1.85M');

  const input = {
    projectType: 'Commercial' as const,
    area: 12000,
    unit: 'sqft' as const,
    finishTier: 'Architectural' as const,
    siteReadiness: 'Needs Site Prep' as const,
  };
  const result = calculateBuildEstimate(input);
  const summary = formatEstimateSummary(input, result);

  assert.match(summary, /Commercial project/);
  assert.match(summary, /12,000 sq ft/);
  assert.match(summary, /Architectural finish/);
  assert.match(summary, /Needs Site Prep/);
  assert.match(summary, /months/);
});
