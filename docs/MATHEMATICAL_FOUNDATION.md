# Mathematical Foundation

## 1. Plain-Language Intuition

Imagine hiding a secret number `S` as the height where a curve crosses the vertical axis (`x = 0`). Each authorized key holder receives one point `(x, y)` on that curve at a nonzero position `x`.

- A straight line (`degree 1`) needs **2 points** to pin down.
- A parabola (`degree 2`) needs **3 points** to pin down.
- In general, a curve of **degree `k - 1`** needs **`k` points** to pin down.

With fewer than `k` points, infinitely many valid curves pass through the known points while crossing `x = 0` at completely different heights—leaving the secret undetermined.

## 2. Dynamic `(k, n)` Threshold Scheme

```text
f(x) = S + a_1*x + a_2*x^2 + ... + a_{k-1}*x^{k-1}
```

- `n`: Total authorized key holders (`2 <= k <= n <= 100` in the educational UI).
- `k`: Minimum distinct valid shares required to reconstruct `S`.
- `k - 1`: Maximum polynomial degree.
- `n - k`: Maximum unavailable holders tolerated.
- `C(n, k)`: Exact number of minimum-sized unlocking teams, computed with `BigInt` arithmetic.

### Polynomial Uniqueness Theorem

Two distinct polynomials of degree at most `d` cannot agree at more than `d` distinct points over a field. Therefore, `d + 1` distinct consistent points uniquely determine a polynomial of degree at most `d`.

## 3. Real Numbers vs. Finite Fields `GF(p)`

| Aspect | Real Numbers (Educational Graphs) | Finite Field `GF(p)` (Real Cryptography) |
| --- | --- | --- |
| Purpose | Visual intuition in Plotly.js | Exact, lossless cryptographic sharing |
| Arithmetic | Floating-point (`Horner's method`) | Exact modular integer arithmetic mod prime `p` |
| Rounding | Subject to IEEE-754 precision limits | Zero rounding error |
| Security | Leaks magnitude/slope clues | Uniform distribution; information-theoretic secrecy |
