import type {
  ThresholdConfig,
  ThresholdMetrics,
  ThresholdPresetId,
  ThresholdValidationResult,
} from '@/types/threshold';

export const MIN_THRESHOLD_K = 2;
export const MAX_HOLDERS_N = 100;

export const THRESHOLD_PRESETS: Array<{
  id: Exclude<ThresholdPresetId, 'custom'>;
  label: string;
  k: number;
  n: number;
  description: string;
}> = [
  {
    id: '2-of-3',
    label: '2-of-3',
    k: 2,
    n: 3,
    description: 'Minimal quorum; tolerates 1 unavailable holder.',
  },
  {
    id: '3-of-5',
    label: '3-of-5',
    k: 3,
    n: 5,
    description: 'Balanced majority quorum; tolerates 2 unavailable holders.',
  },
  {
    id: '5-of-7',
    label: '5-of-7 (Default)',
    k: 5,
    n: 7,
    description: 'Vault7 baseline demonstration; tolerates 2 unavailable holders.',
  },
  {
    id: '7-of-10',
    label: '7-of-10',
    k: 7,
    n: 10,
    description: 'Larger governance quorum; tolerates 3 unavailable holders.',
  },
];

/**
 * Compute exact binomial coefficient C(n, k) using BigInt arithmetic.
 * Uses symmetry k = min(k, n - k) and multiplicative formula to avoid overflow
 * and keep intermediate integers exact.
 */
export function exactCombinations(n: number, k: number): bigint {
  if (!Number.isInteger(n) || !Number.isInteger(k) || k < 0 || n < 0 || k > n) {
    return 0n;
  }
  if (k === 0 || k === n) {
    return 1n;
  }
  const effectiveK = Math.min(k, n - k);
  let result = 1n;
  for (let i = 1; i <= effectiveK; i += 1) {
    result = (result * BigInt(n - effectiveK + i)) / BigInt(i);
  }
  return result;
}

export function formatBigIntWithCommas(value: bigint): string {
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export function validateThresholdConfig(
  vaultName: string,
  k: number,
  n: number,
): ThresholdValidationResult {
  const errors: ThresholdValidationResult['errors'] = {};

  if (!vaultName.trim()) {
    errors.vaultName = 'Enter a demonstration vault name.';
  } else if (vaultName.trim().length > 64) {
    errors.vaultName = 'Vault name must be 64 characters or fewer.';
  }

  if (!Number.isInteger(n) || Number.isNaN(n)) {
    errors.n = 'Total key holders (n) must be a whole integer.';
  } else if (n < MIN_THRESHOLD_K || n > MAX_HOLDERS_N) {
    errors.n = `Total key holders (n) must be between ${MIN_THRESHOLD_K} and ${MAX_HOLDERS_N}.`;
  }

  if (!Number.isInteger(k) || Number.isNaN(k)) {
    errors.k = 'Required threshold (k) must be a whole integer.';
  } else if (k < MIN_THRESHOLD_K) {
    errors.k = `Required threshold (k) must be at least ${MIN_THRESHOLD_K}.`;
  } else if (Number.isInteger(n) && k > n) {
    errors.k = `Required threshold (k=${k}) cannot exceed total holders (n=${n}).`;
  }

  if (
    Number.isInteger(k) &&
    Number.isInteger(n) &&
    (k < MIN_THRESHOLD_K || k > n || n > MAX_HOLDERS_N)
  ) {
    errors.general = `Demonstration bounds require ${MIN_THRESHOLD_K} <= k <= n <= ${MAX_HOLDERS_N}.`;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function calculateThresholdMetrics(k: number, n: number): ThresholdMetrics {
  const combinations = exactCombinations(n, k);
  return {
    totalHolders: n,
    requiredShares: k,
    polynomialMaxDegree: k - 1,
    unavailableHoldersTolerated: n - k,
    unlockingCombinations: combinations,
    formattedCombinations: formatBigIntWithCommas(combinations),
  };
}

export function detectPreset(k: number, n: number): ThresholdPresetId {
  const match = THRESHOLD_PRESETS.find((preset) => preset.k === k && preset.n === n);
  return match ? match.id : 'custom';
}

export const DEFAULT_THRESHOLD_CONFIG: ThresholdConfig = {
  vaultName: 'Vault7 Genesis Demo',
  n: 7,
  k: 5,
  preset: '5-of-7',
};
