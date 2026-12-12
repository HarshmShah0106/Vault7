/**
 * Pure TypeScript educational finite-field arithmetic GF(p) for Vault7 Task 2.
 * Uses small educational primes (7, 11, 17, 23, 31, 101) — NEVER for production keys.
 */

export const EDUCATIONAL_PRIMES = [7, 11, 17, 23, 31, 101] as const;

export function isPrime(n: number): boolean {
  if (!Number.isInteger(n) || n < 2) return false;
  if (n === 2) return true;
  if (n % 2 === 0) return false;
  const limit = Math.floor(Math.sqrt(n));
  for (let i = 3; i <= limit; i += 2) {
    if (n % i === 0) return false;
  }
  return true;
}

export function assertValidPrime(p: number): void {
  if (!isPrime(p)) {
    throw new Error(`Modulus ${p} must be a prime number to form a finite field GF(p).`);
  }
}

export function modNormalize(value: number, p: number): number {
  assertValidPrime(p);
  const r = value % p;
  return r < 0 ? r + p : r;
}

export function modAdd(a: number, b: number, p: number): number {
  return modNormalize(modNormalize(a, p) + modNormalize(b, p), p);
}

export function modSub(a: number, b: number, p: number): number {
  return modNormalize(modNormalize(a, p) - modNormalize(b, p), p);
}

export function modMul(a: number, b: number, p: number): number {
  return modNormalize(modNormalize(a, p) * modNormalize(b, p), p);
}

/**
 * Extended Euclidean Algorithm to compute a^{-1} mod p.
 * Rejects 0 (which has no multiplicative inverse).
 */
export function modInverse(a: number, p: number): number {
  assertValidPrime(p);
  const aNorm = modNormalize(a, p);
  if (aNorm === 0) {
    throw new Error('Zero has no multiplicative inverse in GF(p).');
  }

  let t = 0;
  let newT = 1;
  let r = p;
  let newR = aNorm;

  while (newR !== 0) {
    const quotient = Math.floor(r / newR);
    [t, newT] = [newT, t - quotient * newT];
    [r, newR] = [newR, r - quotient * newR];
  }

  if (r > 1) {
    throw new Error(`${a} is not invertible modulo ${p}.`);
  }

  return t < 0 ? t + p : t;
}

export function modDiv(a: number, b: number, p: number): number {
  const bNorm = modNormalize(b, p);
  if (bNorm === 0) {
    throw new Error('Division by zero is undefined in GF(p).');
  }
  return modMul(a, modInverse(bNorm, p), p);
}

/**
 * Evaluate a polynomial over GF(p) using Horner's method with modular arithmetic.
 */
export function evaluatePolynomialModP(
  coeffs: readonly number[],
  x: number,
  p: number,
): number {
  assertValidPrime(p);
  if (coeffs.length === 0) return 0;

  let result = modNormalize(Math.round(coeffs[coeffs.length - 1]), p);
  const xNorm = modNormalize(Math.round(x), p);

  for (let i = coeffs.length - 2; i >= 0; i -= 1) {
    const cNorm = modNormalize(Math.round(coeffs[i]), p);
    result = modAdd(modMul(result, xNorm, p), cNorm, p);
  }
  return result;
}

export interface FiniteFieldShare {
  id: number;
  x: number;
  y: number;
}

/**
 * Generate n distinct nonzero shares over GF(p).
 * Enforces n <= p - 1 so coordinates never collide or wrap to 0.
 */
export function generateFiniteFieldShares(
  coeffs: readonly number[],
  n: number,
  p: number,
): FiniteFieldShare[] {
  assertValidPrime(p);
  if (!Number.isInteger(n) || n < 1) {
    throw new Error('Holder count n must be a positive integer.');
  }
  if (n > p - 1) {
    throw new Error(
      `Cannot generate ${n} distinct nonzero shares in GF(${p}); maximum is p - 1 = ${p - 1}.`,
    );
  }

  const shares: FiniteFieldShare[] = [];
  for (let x = 1; x <= n; x += 1) {
    shares.push({
      id: x,
      x,
      y: evaluatePolynomialModP(coeffs, x, p),
    });
  }
  return shares;
}

/**
 * Find the smallest prime strictly greater than `minExclusive` (e.g. > n).
 */
export function nextPrimeGreaterThan(minExclusive: number): number {
  let candidate = Math.max(2, Math.floor(minExclusive) + 1);
  while (!isPrime(candidate)) {
    candidate += 1;
  }
  return candidate;
}

/**
 * Evaluate a finite-field polynomial at x using exact modular Lagrange interpolation
 * from `points` over GF(p).
 */
export function lagrangeInterpolateModP(
  points: readonly { x: number; y: number }[],
  xTarget: number,
  p: number,
): number {
  assertValidPrime(p);
  if (points.length === 0) return 0;

  const xT = modNormalize(xTarget, p);
  const seenX = new Set<number>();
  for (const pt of points) {
    const xNorm = modNormalize(pt.x, p);
    if (seenX.has(xNorm)) {
      throw new Error(`Duplicate share x-coordinate in GF(${p}): ${pt.x}`);
    }
    seenX.add(xNorm);
  }

  let sum = 0;
  for (let j = 0; j < points.length; j += 1) {
    const xj = modNormalize(points[j].x, p);
    const yj = modNormalize(points[j].y, p);
    let num = 1;
    let den = 1;
    for (let m = 0; m < points.length; m += 1) {
      if (m === j) continue;
      const xm = modNormalize(points[m].x, p);
      num = modMul(num, modSub(xT, xm, p), p);
      den = modMul(den, modSub(xj, xm, p), p);
    }
    const basis = modDiv(num, den, p);
    sum = modAdd(sum, modMul(yj, basis, p), p);
  }
  return sum;
}

/**
 * Reconstruct secret at x = 0 over GF(p) from selected shares and verify consistency
 * of any additional shares beyond k.
 */
export function reconstructSecretModP(
  selectedShares: readonly FiniteFieldShare[],
  k: number,
  p: number,
): { reconstructedSecret: number; allConsistent: boolean } {
  if (selectedShares.length < k) {
    throw new Error(`At least ${k} distinct shares are required in GF(${p}).`);
  }
  const basis = selectedShares.slice(0, k);
  const reconstructedSecret = lagrangeInterpolateModP(basis, 0, p);

  let allConsistent = true;
  for (let i = k; i < selectedShares.length; i += 1) {
    const expected = lagrangeInterpolateModP(basis, selectedShares[i].x, p);
    if (expected !== modNormalize(selectedShares[i].y, p)) {
      allConsistent = false;
      break;
    }
  }

  return { reconstructedSecret, allConsistent };
}

