# Polynomial Visualization & Ambiguity Construction

## 1. Graph-First Visualization

The Polynomial Visualizer (`frontend/src/pages/PolynomialVisualizerPage.tsx`) uses **Plotly.js** (lazily loaded via `PlotlyGraph.tsx`) integrated with Vault7's glassmorphism theme (`plotlyTheme.ts`).

Semantic color & marker encoding:
- **Blue solid line**: Synthetic polynomial `P(x)`
- **Amber diamond**: Synthetic secret intercept `(0, S)`
- **Green filled circle**: Selected shares
- **Gray open circle**: Unselected shares
- **Muted purple dashed line**: Mathematically valid candidate polynomials `Q(x)`

## 2. Mathematical Construction of Alternative Polynomials

To demonstrate why `m < k` shares cannot determine the secret, Vault7 does **not** draw arbitrary unrelated curves. Instead, for selected distinct nonzero coordinates `x_1, ..., x_m` (`m <= d = k - 1`), it constructs:

```text
Q(x) = P(x) + lambda * prod_{i=1..m} (x - x_i)
```

### Why This Works

1. At every selected share `x_j`, the product `(x_j - x_1)...(x_j - x_m)` contains `(x_j - x_j) = 0`, so **`Q(x_j) = P(x_j)`**—every candidate curve passes through every selected share.
2. At `x = 0`, since all share coordinates `x_i` are nonzero, the product `prod(-x_i)` is nonzero. Changing `lambda` shifts **`Q(0)`**, proving that the y-intercept (secret) can take different values.
3. Once `m >= d + 1 = k` distinct shares are selected, `generateAlternativeCurves()` stops generating candidate curves because a unique degree `<= d` polynomial is determined.

## 3. High-Degree Numerical Safeguards

- Evaluation uses **Horner's method** (`evaluatePolynomialHorner`).
- For `degree > 8` (`k > 9`), real-number polynomials grow rapidly (`x^d`). Vault7 displays a numerical precision warning and switches to discrete share-point visualization so the UI remains responsive and accurate across `2 <= k <= n <= 100`.
