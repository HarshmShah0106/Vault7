# Finite-Field Arithmetic

## 1. Why Modular Arithmetic?

In a prime finite field `GF(p)`, every operation wraps around a prime modulus `p` (`0, 1, ..., p - 1`). There are no fractions or floating-point decimals.

### Reproducible Example (`p = 7`)

- Addition: `(5 + 6) mod 7 = 11 mod 7 = 4`
- Subtraction: `(2 - 5) mod 7 = -3 mod 7 = 4`
- Multiplication: `(4 * 5) mod 7 = 20 mod 7 = 6`
- Multiplicative Inverse: `3^{-1} mod 7 = 5` because `(3 * 5) mod 7 = 15 mod 7 = 1`
- Division: `(4 / 3) mod 7 = (4 * 5) mod 7 = 6` (Division by `0 mod p` is rejected)

## 2. Finite-Field Polynomials

Example: `f(x) = 2x^2 + 3x + 5 mod 17`

At `x = 4`:
`f(4) = 2(16) + 3(4) + 5 = 49 mod 17 = 15`

In `GF(p)`:
- Points are **discrete** (never connected by smooth continuous lines).
- Evaluation coordinates must be distinct and nonzero (`1 <= x <= p - 1`), so `n <= p - 1` is strictly enforced.

## 3. Security Boundary

Small educational primes (`7, 11, 17, 23, 31, 101`) are strictly for human-readable learning. Real cryptographic vaults require large primes (e.g., 256-bit+).
