import { describe, expect, it } from 'vitest';
import {
  evaluatePolynomialModP,
  generateFiniteFieldShares,
  isPrime,
  modAdd,
  modDiv,
  modInverse,
  modMul,
  modSub,
} from '@/math/finiteField';

describe('finiteField math engine', () => {
  it('validates prime numbers accurately', () => {
    expect(isPrime(7)).toBe(true);
    expect(isPrime(17)).toBe(true);
    expect(isPrime(101)).toBe(true);
    expect(isPrime(1)).toBe(false);
    expect(isPrime(9)).toBe(false);
    expect(isPrime(15)).toBe(false);
    expect(isPrime(-7)).toBe(false);
  });

  it('performs exact modular addition, subtraction, and multiplication', () => {
    expect(modAdd(5, 6, 7)).toBe(4);
    expect(modSub(2, 5, 7)).toBe(4);
    expect(modMul(4, 5, 7)).toBe(6);
  });

  it('computes modular multiplicative inverses and modular division', () => {
    // 3 * 5 = 15 = 1 mod 7
    expect(modInverse(3, 7)).toBe(5);
    expect(modDiv(4, 3, 7)).toBe(modMul(4, 5, 7)); // 20 mod 7 = 6
  });

  it('rejects non-prime modulus and division by zero', () => {
    expect(() => modAdd(1, 2, 9)).toThrow();
    expect(() => modInverse(0, 7)).toThrow();
    expect(() => modDiv(5, 0, 7)).toThrow();
    expect(() => modDiv(5, 7, 7)).toThrow(); // 7 === 0 mod 7
  });

  it('evaluates polynomials over GF(p) cleanly', () => {
    // f(x) = 5 + 3x + 2x^2 mod 17 at x = 4: 5 + 12 + 32 = 49 mod 17 = 15
    expect(evaluatePolynomialModP([5, 3, 2], 4, 17)).toBe(15);
  });

  it('generates finite-field shares and rejects n > p - 1', () => {
    const shares = generateFiniteFieldShares([5, 3, 2], 6, 7);
    expect(shares).toHaveLength(6);
    expect(shares.map((s) => s.x)).toEqual([1, 2, 3, 4, 5, 6]);

    // p = 7 only has 6 nonzero x-coordinates (1..6)
    expect(() => generateFiniteFieldShares([5, 3, 2], 7, 7)).toThrow();
  });
});
