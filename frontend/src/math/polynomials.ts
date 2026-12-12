/**
 * Pure TypeScript mathematical engine for Vault7 Task 2 (Educational Laboratory).
 * All values here are synthetic and intended strictly for visualization and learning.
 * Never use floating-point arithmetic for real cryptographic secret sharing.
 */

export interface Point2D {
  x: number;
  y: number;
}

export interface SyntheticShare {
  id: number;
  x: number;
  y: number;
  label: string;
}

export interface CurveSeries {
  x: number[];
  y: number[];
  nonFiniteDetected: boolean;
  maxAbsY: number;
}

export interface AlternativeCurve {
  lambda: number;
  intercept: number;
  series: CurveSeries;
}

/**
 * Evaluate a polynomial f(x) = coeffs[0] + coeffs[1]*x + ... + coeffs[d]*x^d
 * using Horner's method for numerical stability and O(d) operations.
 */
export function evaluatePolynomialHorner(coeffs: readonly number[], x: number): number {
  if (coeffs.length === 0) return 0;
  let result = coeffs[coeffs.length - 1];
  for (let i = coeffs.length - 2; i >= 0; i -= 1) {
    result = result * x + coeffs[i];
  }
  return result;
}

/**
 * Return the actual mathematical degree of a polynomial, accounting for zero leading coefficients.
 * A zero polynomial (all coefficients 0) has degree 0 by convention here.
 */
export function getActualPolynomialDegree(coeffs: readonly number[]): number {
  for (let i = coeffs.length - 1; i >= 1; i -= 1) {
    if (Math.abs(coeffs[i]) > 1e-12) {
      return i;
    }
  }
  return 0;
}

/**
 * Resize a coefficient array to match a target maximum degree d (length d + 1),
 * preserving existing coefficients and filling new higher-degree terms with defaults.
 */
export function resizeCoefficients(
  coeffs: readonly number[],
  targetMaxDegree: number,
): number[] {
  const length = Math.max(1, targetMaxDegree + 1);
  const next = new Array<number>(length).fill(0);
  for (let i = 0; i < Math.min(coeffs.length, length); i += 1) {
    next[i] = Number.isFinite(coeffs[i]) ? coeffs[i] : 0;
  }
  return next;
}

/**
 * Format a polynomial as a readable mathematical string, e.g. "f(x) = 5 + 2x - 0.5x^2".
 */
export function formatPolynomialExpression(
  coeffs: readonly number[],
  includeZeroTerms = false,
): string {
  if (coeffs.length === 0) return 'f(x) = 0';

  const parts: string[] = [];
  for (let power = 0; power < coeffs.length; power += 1) {
    const c = coeffs[power];
    if (!includeZeroTerms && Math.abs(c) < 1e-12 && power > 0) continue;

    const absVal = Math.abs(c);
    const formattedNum =
      absVal >= 1e5 || (absVal > 0 && absVal < 1e-3)
        ? absVal.toExponential(2)
        : Number(absVal.toFixed(3)).toString();

    const termVar =
      power === 0 ? '' : power === 1 ? 'x' : `x^${power}`;

    const coefPart =
      power > 0 && Math.abs(absVal - 1) < 1e-9 ? termVar : `${formattedNum}${termVar}`;

    if (parts.length === 0) {
      parts.push(c < 0 ? `-${coefPart}` : coefPart);
    } else {
      parts.push(c < 0 ? ` - ${coefPart}` : ` + ${coefPart}`);
    }
  }

  return `f(x) = ${parts.length > 0 ? parts.join('') : '0'}`;
}

/**
 * Format large or small numbers cleanly, using scientific notation when needed.
 */
export function formatNumericValue(value: number): string {
  if (!Number.isFinite(value)) return 'Non-finite';
  const abs = Math.abs(value);
  if (abs === 0) return '0';
  if (abs >= 1e6 || abs < 1e-3) {
    return value.toExponential(2);
  }
  return Number(value.toFixed(3)).toString();
}

/**
 * Generate n synthetic share points at distinct nonzero x-coordinates:
 * x = 1, 2, ..., n (or centered positive integers).
 */
export function generateSyntheticShares(
  coeffs: readonly number[],
  n: number,
  xValues?: readonly number[],
): SyntheticShare[] {
  const shares: SyntheticShare[] = [];
  const seenX = new Set<number>();

  for (let i = 0; i < n; i += 1) {
    const x = xValues && xValues[i] !== undefined ? xValues[i] : i + 1;
    if (x === 0) {
      throw new Error('Share x-coordinate cannot be 0 (reserved for the secret intercept).');
    }
    if (seenX.has(x)) {
      throw new Error(`Duplicate share x-coordinate detected: ${x}`);
    }
    seenX.add(x);

    shares.push({
      id: i + 1,
      x,
      y: evaluatePolynomialHorner(coeffs, x),
      label: `Share #${i + 1}`,
    });
  }

  return shares;
}

/**
 * Sample a polynomial over [xMin, xMax] with sensible sample count and non-finite detection.
 */
export function samplePolynomialCurve(
  coeffs: readonly number[],
  xMin: number,
  xMax: number,
  sampleCount = 240,
): CurveSeries {
  const count = Math.max(20, Math.min(400, sampleCount));
  const step = (xMax - xMin) / (count - 1);
  const x: number[] = [];
  const y: number[] = [];
  let nonFiniteDetected = false;
  let maxAbsY = 0;

  for (let i = 0; i < count; i += 1) {
    const xi = xMin + i * step;
    const yi = evaluatePolynomialHorner(coeffs, xi);
    x.push(xi);
    if (!Number.isFinite(yi) || Math.abs(yi) > 1e12) {
      nonFiniteDetected = true;
      y.push(Number.isFinite(yi) ? Math.sign(yi) * 1e12 : 0);
    } else {
      y.push(yi);
      maxAbsY = Math.max(maxAbsY, Math.abs(yi));
    }
  }

  return { x, y, nonFiniteDetected, maxAbsY };
}

/**
 * Evaluate the mathematically valid alternative polynomial:
 *   Q(x) = P(x) + lambda * prod_{i=1..m} (x - x_i)
 * Because the product term vanishes at every selected x_i, Q(x_i) === P(x_i)
 * for all selected shares, while Q(0) differs whenever lambda != 0 and all x_i != 0.
 */
export function evaluateAlternativePolynomial(
  coeffs: readonly number[],
  selectedX: readonly number[],
  lambda: number,
  x: number,
): number {
  const base = evaluatePolynomialHorner(coeffs, x);
  if (selectedX.length === 0 || lambda === 0) return base;

  let vanishingProduct = 1;
  for (let i = 0; i < selectedX.length; i += 1) {
    vanishingProduct *= x - selectedX[i];
  }
  return base + lambda * vanishingProduct;
}

/**
 * Generate candidate alternative curves when fewer than (maxDegree + 1) distinct
 * shares are selected. Once selectedX.length >= maxDegree + 1, returns [] because
 * the polynomial of degree <= maxDegree is uniquely determined.
 */
export function generateAlternativeCurves(
  coeffs: readonly number[],
  selectedX: readonly number[],
  maxDegree: number,
  xMin: number,
  xMax: number,
  lambdas: readonly number[] = [-1.5, -0.75, 0.75, 1.5],
  sampleCount = 200,
): AlternativeCurve[] {
  const distinctX = Array.from(new Set(selectedX));
  if (distinctX.length === 0 || distinctX.length >= maxDegree + 1) {
    return [];
  }

  const count = Math.max(20, Math.min(300, sampleCount));
  const step = (xMax - xMin) / (count - 1);

  return lambdas
    .filter((lam) => Math.abs(lam) > 1e-12)
    .map((lambda) => {
      const x: number[] = [];
      const y: number[] = [];
      let nonFiniteDetected = false;
      let maxAbsY = 0;

      for (let i = 0; i < count; i += 1) {
        const xi = xMin + i * step;
        const yi = evaluateAlternativePolynomial(coeffs, distinctX, lambda, xi);
        x.push(xi);
        if (!Number.isFinite(yi) || Math.abs(yi) > 1e12) {
          nonFiniteDetected = true;
          y.push(0);
        } else {
          y.push(yi);
          maxAbsY = Math.max(maxAbsY, Math.abs(yi));
        }
      }

      const intercept = evaluateAlternativePolynomial(coeffs, distinctX, lambda, 0);
      return {
        lambda,
        intercept,
        series: { x, y, nonFiniteDetected, maxAbsY },
      };
    });
}

/**
 * Determine whether continuous real-number plotting should show a numerical warning
 * or switch to discrete mode (e.g. for high-degree polynomials where floating-point
 * evaluation explodes outside a narrow domain).
 */
export function assessNumericalStability(
  maxDegree: number,
  series: CurveSeries,
): {
  isHighDegree: boolean;
  recommendDiscrete: boolean;
  warningMessage: string | null;
} {
  const isHighDegree = maxDegree > 8;
  const extremeValues = series.nonFiniteDetected || series.maxAbsY > 1e6;

  if (isHighDegree) {
    return {
      isHighDegree: true,
      recommendDiscrete: true,
      warningMessage: `Degree ${maxDegree} polynomials grow rapidly over real numbers (x^${maxDegree}). Discrete share points are shown to preserve clarity; real cryptography avoids this via finite-field arithmetic mod p.`,
    };
  }

  if (extremeValues) {
    return {
      isHighDegree: false,
      recommendDiscrete: false,
      warningMessage:
        'Large output values detected over this domain. Consider narrowing the X-axis range or reducing higher-order coefficients.',
    };
  }

  return {
    isHighDegree: false,
    recommendDiscrete: false,
    warningMessage: null,
  };
}

/**
 * Generate a clean, classroom-friendly random polynomial of degree d with
 * bounded integer/half-integer coefficients so graphs remain readable.
 */
export function generateRandomEducationalPolynomial(
  degree: number,
  syntheticSecret?: number,
): number[] {
  const coeffs = new Array<number>(degree + 1).fill(0);
  coeffs[0] = syntheticSecret ?? Math.floor(Math.random() * 11) + 2; // 2..12

  for (let i = 1; i <= degree; i += 1) {
    // Keep higher degree coefficients smaller so the curve stays visually balanced
    const scale = i >= 4 ? 0.2 : i === 3 ? 0.5 : 1;
    let val = (Math.floor(Math.random() * 7) - 3) * scale;
    if (i === degree && Math.abs(val) < 1e-9) {
      val = scale; // Ensure leading term is non-zero
    }
    coeffs[i] = Number(val.toFixed(2));
  }

  return coeffs;
}

/**
 * Evaluate the unique Lagrange interpolating polynomial through `points` at `x`
 * using the barycentric/direct Lagrange basis formula over real numbers.
 * Used in the educational graphical view when >= k distinct shares are selected.
 */
export function evaluateLagrangeAt(points: readonly Point2D[], x: number): number {
  if (points.length === 0) return 0;

  let sum = 0;
  for (let j = 0; j < points.length; j += 1) {
    let basis = 1;
    for (let m = 0; m < points.length; m += 1) {
      if (m === j) continue;
      const denom = points[j].x - points[m].x;
      if (Math.abs(denom) < 1e-12) {
        throw new Error(`Duplicate share x-coordinate detected: ${points[j].x}`);
      }
      basis *= (x - points[m].x) / denom;
    }
    sum += points[j].y * basis;
  }
  return sum;
}

/**
 * Reconstruct a synthetic secret and sampled curve strictly from the selected
 * shares using Lagrange interpolation (never reading the original secret directly).
 * If more than k shares are provided, uses the first k to interpolate and verifies
 * that every additional share is consistent with the reconstructed polynomial.
 */
export function reconstructFromSharesLagrange(
  selectedShares: readonly SyntheticShare[],
  k: number,
  xMin: number,
  xMax: number,
  sampleCount = 240,
): {
  reconstructedSecret: number;
  curve: CurveSeries;
  allConsistent: boolean;
} {
  if (selectedShares.length < k) {
    throw new Error(`At least ${k} distinct shares are required for reconstruction.`);
  }

  const basisPoints: Point2D[] = selectedShares
    .slice(0, k)
    .map((s) => ({ x: s.x, y: s.y }));

  const reconstructedSecret = evaluateLagrangeAt(basisPoints, 0);

  // Verify any extra shares (> k) are consistent with the reconstructed polynomial
  let allConsistent = true;
  for (let i = k; i < selectedShares.length; i += 1) {
    const predicted = evaluateLagrangeAt(basisPoints, selectedShares[i].x);
    if (Math.abs(predicted - selectedShares[i].y) > 1e-4) {
      allConsistent = false;
      break;
    }
  }

  const count = Math.max(20, Math.min(400, sampleCount));
  const step = (xMax - xMin) / (count - 1);
  const x: number[] = [];
  const y: number[] = [];
  let nonFiniteDetected = false;
  let maxAbsY = 0;

  for (let i = 0; i < count; i += 1) {
    const xi = xMin + i * step;
    const yi = evaluateLagrangeAt(basisPoints, xi);
    x.push(xi);
    if (!Number.isFinite(yi) || Math.abs(yi) > 1e12) {
      nonFiniteDetected = true;
      y.push(0);
    } else {
      y.push(yi);
      maxAbsY = Math.max(maxAbsY, Math.abs(yi));
    }
  }

  return {
    reconstructedSecret,
    curve: { x, y, nonFiniteDetected, maxAbsY },
    allConsistent,
  };
}

