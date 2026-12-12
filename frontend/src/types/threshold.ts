export type ExplanationMode = 'beginner' | 'technical';

export type ThresholdPresetId = '2-of-3' | '3-of-5' | '5-of-7' | '7-of-10' | 'custom';

export interface ThresholdConfig {
  vaultName: string;
  n: number;
  k: number;
  preset: ThresholdPresetId;
}

export interface ThresholdMetrics {
  totalHolders: number;
  requiredShares: number;
  polynomialMaxDegree: number;
  unavailableHoldersTolerated: number;
  unlockingCombinations: bigint;
  formattedCombinations: string;
}

export interface ThresholdValidationResult {
  valid: boolean;
  errors: {
    vaultName?: string;
    n?: string;
    k?: string;
    general?: string;
  };
}

export interface SimulatedHolder {
  id: number;
  label: string;
  role: string;
  shareIndex: number;
}
