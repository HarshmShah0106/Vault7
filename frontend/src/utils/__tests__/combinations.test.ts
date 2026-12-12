import { describe, expect, it } from 'vitest';
import {
  calculateThresholdMetrics,
  detectPreset,
  exactCombinations,
  formatBigIntWithCommas,
  validateThresholdConfig,
} from '@/utils/combinations';

describe('exactCombinations', () => {
  it('computes C(7, 5) = 21', () => {
    expect(exactCombinations(7, 5)).toBe(21n);
  });

  it('computes C(10, 7) = 120', () => {
    expect(exactCombinations(10, 7)).toBe(120n);
  });

  it('computes large exact integer C(100, 50) without precision loss', () => {
    const result = exactCombinations(100, 50);
    expect(result).toBe(100891344545564193334812497256n);
    expect(formatBigIntWithCommas(result)).toBe(
      '100,891,344,545,564,193,334,812,497,256',
    );
  });

  it('returns 0n for invalid inputs', () => {
    expect(exactCombinations(5, 6)).toBe(0n);
    expect(exactCombinations(-1, 2)).toBe(0n);
  });
});

describe('validateThresholdConfig', () => {
  it('accepts valid 5-of-7 configuration', () => {
    const res = validateThresholdConfig('Vault7 Genesis Demo', 5, 7);
    expect(res.valid).toBe(true);
    expect(res.errors).toEqual({});
  });

  it('accepts boundary 2-of-2 and 100-of-100', () => {
    expect(validateThresholdConfig('Min', 2, 2).valid).toBe(true);
    expect(validateThresholdConfig('Max', 100, 100).valid).toBe(true);
  });

  it('rejects k < 2, k > n, and n > 100', () => {
    expect(validateThresholdConfig('Demo', 1, 5).valid).toBe(false);
    expect(validateThresholdConfig('Demo', 8, 7).valid).toBe(false);
    expect(validateThresholdConfig('Demo', 5, 101).valid).toBe(false);
    expect(validateThresholdConfig('   ', 5, 7).valid).toBe(false);
  });
});

describe('calculateThresholdMetrics & detectPreset', () => {
  it('calculates degree, tolerance, and combinations for 5-of-7', () => {
    const metrics = calculateThresholdMetrics(5, 7);
    expect(metrics.totalHolders).toBe(7);
    expect(metrics.requiredShares).toBe(5);
    expect(metrics.polynomialMaxDegree).toBe(4);
    expect(metrics.unavailableHoldersTolerated).toBe(2);
    expect(metrics.unlockingCombinations).toBe(21n);
    expect(metrics.formattedCombinations).toBe('21');
  });

  it('detects known presets and falls back to custom', () => {
    expect(detectPreset(5, 7)).toBe('5-of-7');
    expect(detectPreset(2, 3)).toBe('2-of-3');
    expect(detectPreset(3, 5)).toBe('3-of-5');
    expect(detectPreset(7, 10)).toBe('7-of-10');
    expect(detectPreset(4, 9)).toBe('custom');
  });
});
