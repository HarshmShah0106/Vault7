import { describe, expect, it } from 'vitest';
import {
  assessNumericalStability,
  evaluateAlternativePolynomial,
  evaluatePolynomialHorner,
  formatPolynomialExpression,
  generateAlternativeCurves,
  generateSyntheticShares,
  getActualPolynomialDegree,
  resizeCoefficients,
  samplePolynomialCurve,
} from '@/math/polynomials';

describe('polynomials math engine', () => {
  it('evaluates linear, quadratic, cubic, and quartic polynomials accurately with Horner', () => {
    // Linear: f(x) = 3 + 2x -> f(2) = 7, f(0) = 3
    expect(evaluatePolynomialHorner([3, 2], 0)).toBe(3);
    expect(evaluatePolynomialHorner([3, 2], 2)).toBe(7);

    // Quadratic: f(x) = 5 - 3x + 2x^2 -> f(3) = 5 - 9 + 18 = 14
    expect(evaluatePolynomialHorner([5, -3, 2], 3)).toBe(14);

    // Cubic: f(x) = 1 + 0x - 2x^2 + x^3 -> f(2) = 1 - 8 + 8 = 1
    expect(evaluatePolynomialHorner([1, 0, -2, 1], 2)).toBe(1);

    // Quartic: f(x) = 7 + x - x^2 + 0.5x^3 - 0.25x^4 -> f(2) = 7 + 2 - 4 + 4 - 4 = 5
    expect(evaluatePolynomialHorner([7, 1, -1, 0.5, -0.25], 2)).toBe(5);
  });

  it('extracts constant term at x = 0 even with zero secret or negative coefficients', () => {
    expect(evaluatePolynomialHorner([0, -4, 3, -1], 0)).toBe(0);
    expect(evaluatePolynomialHorner([-12, 5, -2], 0)).toBe(-12);
  });

  it('detects actual degree when leading coefficients are zero', () => {
    expect(getActualPolynomialDegree([5, 2, 0, 0])).toBe(1);
    expect(getActualPolynomialDegree([5, 0, 0])).toBe(0);
    expect(getActualPolynomialDegree([5, 2, -3, 0, 0.5])).toBe(4);
  });

  it('resizes coefficient arrays dynamically', () => {
    expect(resizeCoefficients([5, 2, 1], 4)).toEqual([5, 2, 1, 0, 0]);
    expect(resizeCoefficients([5, 2, 1, 9, 8], 2)).toEqual([5, 2, 1]);
  });

  it('formats polynomial expressions clearly', () => {
    expect(formatPolynomialExpression([3, 2])).toBe('f(x) = 3 + 2x');
    expect(formatPolynomialExpression([5, -1, 0, 2])).toBe('f(x) = 5 - x + 2x^3');
  });

  it('generates distinct nonzero synthetic shares and rejects x=0 or duplicates', () => {
    const shares = generateSyntheticShares([5, 2, 1], 4);
    expect(shares).toHaveLength(4);
    expect(shares.map((s) => s.x)).toEqual([1, 2, 3, 4]);
    expect(shares[0].y).toBe(8);

    expect(() => generateSyntheticShares([5, 2], 2, [0, 1])).toThrow();
    expect(() => generateSyntheticShares([5, 2], 2, [2, 2])).toThrow();
  });

  it('constructs alternative polynomials Q(x) that pass through all selected points and differ at x=0', () => {
    const coeffs = [5, 1.5, -0.5, 0.25, 0.1]; // degree 4
    const selectedX = [1, 2, 3, 4]; // 4 shares (< 5)

    const pAtShares = selectedX.map((x) => evaluatePolynomialHorner(coeffs, x));
    const qAtShares = selectedX.map((x) =>
      evaluateAlternativePolynomial(coeffs, selectedX, 1.5, x),
    );

    for (let i = 0; i < selectedX.length; i += 1) {
      expect(qAtShares[i]).toBeCloseTo(pAtShares[i], 9);
    }

    const pIntercept = evaluatePolynomialHorner(coeffs, 0);
    const qIntercept = evaluateAlternativePolynomial(coeffs, selectedX, 1.5, 0);
    expect(qIntercept).not.toBeCloseTo(pIntercept, 6);
  });

  it('stops generating alternative curves when d + 1 distinct shares are selected', () => {
    const coeffs = [5, 1, -0.5, 0.2, 0.1]; // maxDegree = 4 -> threshold = 5
    const fourCurves = generateAlternativeCurves(coeffs, [1, 2, 3, 4], 4, -2, 8);
    expect(fourCurves.length).toBeGreaterThan(0);

    const fiveCurves = generateAlternativeCurves(coeffs, [1, 2, 3, 4, 5], 4, -2, 8);
    expect(fiveCurves).toEqual([]);
  });

  it('flags high-degree polynomials for discrete visualization safeguards', () => {
    const highCoeffs = [5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]; // degree 10
    const series = samplePolynomialCurve(highCoeffs, -5, 10);
    const assessment = assessNumericalStability(10, series);
    expect(assessment.isHighDegree).toBe(true);
    expect(assessment.recommendDiscrete).toBe(true);
    expect(assessment.warningMessage).toBeTruthy();
  });
});
