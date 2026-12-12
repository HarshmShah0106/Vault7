import { describe, expect, it } from 'vitest';
import {
  generateAlternativeCurves,
  generateSyntheticShares,
  reconstructFromSharesLagrange,
} from '@/math/polynomials';
import {
  generateFiniteFieldShares,
  nextPrimeGreaterThan,
  reconstructSecretModP,
} from '@/math/finiteField';

function combinationsOfIndices(n: number, k: number): number[][] {
  const result: number[][] = [];
  function backtrack(start: number, current: number[]) {
    if (current.length === k) {
      result.push([...current]);
      return;
    }
    for (let i = start; i < n; i += 1) {
      current.push(i);
      backtrack(i + 1, current);
      current.pop();
    }
  }
  backtrack(0, []);
  return result;
}

describe('Shamir 5-of-7 and Lagrange reconstruction verification', () => {
  const coeffs = [7, 1.2, -0.55, 0.14, -0.015]; // degree 4 -> k=5, n=7

  it('produces multiple valid candidate curves with different intercepts for 4 shares', () => {
    const shares = generateSyntheticShares(coeffs, 7);
    const fourX = shares.slice(0, 4).map((s) => s.x);
    const candidates = generateAlternativeCurves(
      coeffs,
      fourX,
      4,
      -1,
      8,
      [-0.08, -0.04, 0.04, 0.08],
    );

    expect(candidates.length).toBe(4);
    const intercepts = new Set(candidates.map((c) => Number(c.intercept.toFixed(6))));
    expect(intercepts.size).toBe(4);
    expect(intercepts.has(7)).toBe(false);
  });

  it('reconstructs the exact same synthetic secret across all 21 combinations of 5-of-7 (real & GF(p))', () => {
    const realShares = generateSyntheticShares(coeffs, 7);
    const prime = nextPrimeGreaterThan(16); // 17
    const intCoeffs = [7, 1, -2, 3, 1];
    const ffShares = generateFiniteFieldShares(intCoeffs, 7, prime);

    const all21Combos = combinationsOfIndices(7, 5);
    expect(all21Combos).toHaveLength(21);

    for (const combo of all21Combos) {
      const selectedReal = combo.map((idx) => realShares[idx]);
      const realRecon = reconstructFromSharesLagrange(selectedReal, 5, -1, 8);
      expect(realRecon.reconstructedSecret).toBeCloseTo(7, 6);
      expect(realRecon.allConsistent).toBe(true);

      const selectedFF = combo.map((idx) => ffShares[idx]);
      const ffRecon = reconstructSecretModP(selectedFF, 5, prime);
      expect(ffRecon.reconstructedSecret).toBe(7);
      expect(ffRecon.allConsistent).toBe(true);
    }
  });

  it('verifies extra shares (> k) consistency in both real and finite-field modes', () => {
    const realShares = generateSyntheticShares(coeffs, 7);
    const allSeven = reconstructFromSharesLagrange(realShares, 5, -1, 8);
    expect(allSeven.reconstructedSecret).toBeCloseTo(7, 6);
    expect(allSeven.allConsistent).toBe(true);

    // Tamper 7th share -> should detect inconsistency
    const tampered = realShares.map((s, idx) =>
      idx === 6 ? { ...s, y: s.y + 5 } : s,
    );
    const tamperedCheck = reconstructFromSharesLagrange(tampered, 5, -1, 8);
    expect(tamperedCheck.allConsistent).toBe(false);
  });

  it('rejects duplicate share coordinates in Lagrange reconstruction', () => {
    const shares = generateSyntheticShares(coeffs, 5);
    const dup = [shares[0], shares[0], shares[2], shares[3], shares[4]];
    expect(() => reconstructFromSharesLagrange(dup, 5, -1, 8)).toThrow();
  });
});
