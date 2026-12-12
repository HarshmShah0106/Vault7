<p align="center">
  <img src="docs/assets/vault7-banner.svg" alt="Vault7 Dynamic Threshold Cryptographic Master Vault Banner" width="100%" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Python-3.11%2B-818CF8?style=flat-square&logo=python&logoColor=white" alt="Python 3.11+" />
  <img src="https://img.shields.io/badge/Streamlit-1.40%2B-34D399?style=flat-square&logo=streamlit&logoColor=white" alt="Streamlit" />
  <img src="https://img.shields.io/badge/Plotly-Interactive%20Graphs-38BDF8?style=flat-square&logo=plotly&logoColor=white" alt="Plotly" />
  <img src="https://img.shields.io/badge/Math-Lagrange%20%26%20GF(p)-FBBF24?style=flat-square" alt="Lagrange and Finite Fields" />
  <img src="https://img.shields.io/badge/Status-Educational%20Simulation-94A3B8?style=flat-square" alt="Educational Simulation" />
</p>

# Vault7 — Dynamic Threshold Cryptographic Master Vault

**One secret. Multiple key holders.**

Vault7 is an interactive educational cryptography platform built with **Python**, **Streamlit**, and **Plotly** that demonstrates **Shamir's Secret Sharing**, **polynomial ambiguity below threshold**, **Lagrange interpolation**, and **discrete finite-field arithmetic** across dynamic `(k, n)` configurations (`2 <= k <= n <= 100`).

> **Important Security Boundary:** The current Vault7 implementation is an **educational simulation using synthetic data**. Production AES-256-GCM encryption, key-holder authentication, and database-backed share custody are planned for future milestones and are explicitly separated from the educational laboratory.

---

## Table of Contents

1. [What is Vault7?](#what-is-vault7)
2. [Problem Statement](#problem-statement)
3. [Real-World Applications](#real-world-applications)
4. [Key Features](#key-features)
5. [How Shamir's Secret Sharing Works](#how-shamirs-secret-sharing-works)
6. [Mathematical Foundations](#mathematical-foundations)
7. [Understanding Polynomial Degrees](#understanding-polynomial-degrees)
8. [Complete Threshold Configuration Matrix](#complete-threshold-configuration-matrix)
9. [Interactive Application Workflow](#interactive-application-workflow)
10. [Every Threshold Scenario with Graphs](#every-threshold-scenario-with-graphs)
11. [Detailed 5-of-7 Case Study](#detailed-5-of-7-case-study)
12. [Lagrange Interpolation](#lagrange-interpolation)
13. [Finite-Field Cryptography](#finite-field-cryptography)
14. [Security Guarantees and Limitations](#security-guarantees-and-limitations)
15. [Fault Tolerance and Redundancy](#fault-tolerance-and-redundancy)
16. [System Architecture](#system-architecture)
17. [Technology Stack](#technology-stack)
18. [Application Screenshots](#application-screenshots)
19. [Project Directory Structure](#project-directory-structure)
20. [Installation and Execution](#installation-and-execution)
21. [Testing](#testing)
22. [Future Development Roadmap](#future-development-roadmap)
23. [References](#references)

---

## What is Vault7?

Vault7 turns abstract threshold cryptography into a visual, verifiable experience. Instead of trusting a single administrator with an entire master key—or splitting a password into fragile text fragments—Vault7 demonstrates how a secret `S` can be encoded into a polynomial of degree at most `k - 1` and distributed across `n` independent key holders so that:

- **Any `k` distinct valid shares** reconstruct the exact secret.
- **Any `k - 1` or fewer shares** leave the secret mathematically undetermined.
- **Up to `n - k` unavailable holders** can be offline without preventing recovery.

---

## Problem Statement

Traditional secret management faces a fundamental tension between **confidentiality** and **availability**:

| Approach | Confidentiality Risk | Availability Risk |
|---|---|---|
| **Single Master Key** | One compromised holder leaks the entire secret | One lost key permanently locks the vault |
| **Replicated Copies** | Copying the key across `n` people multiplies attack surface by `n` | High availability, weak security |
| **Naive Text Splitting** | Each piece leaks partial characters of the secret | Losing 1 piece destroys recovery |
| **Shamir `(k, n)` Threshold** | `k - 1` shares reveal **zero** information | Tolerates up to `n - k` lost/offline shares |

---

## Real-World Applications

- **Root Certificate Authority (CA) Key Ceremonies**: Requiring a quorum of security officers to sign root certificates.
- **Corporate Treasury & Multi-Custodian Governance**: Preventing unilateral fund movement while surviving executive unavailability.
- **Disaster Recovery & Cold-Storage Backups**: Distributing backup decryption keys across geographic regions or legal trustees.
- **Hardware Security Module (HSM) Master Key Recovery**: Splitting HSM initialization secrets among trusted custodians.

---

## Key Features

- **Dynamic `(k, n)` Configuration (`2 <= k <= n <= 100`)**: Instant adjustment of total holders `n`, required threshold `k`, and polynomial degree `k - 1`.
- **Leakage-Free Ambiguity Visualization**: When fewer than `k` shares are selected, candidate polynomials are constructed solely from the selected shares and independent intercepts—never leaking the hidden secret through symmetric offsets.
- **Genuine Lagrange Reconstruction**: When `k` or more shares are selected, `vault7_math.py` reconstructs `f(0)` directly from the selected coordinates and verifies extra shares for consistency.
- **Exact Finite-Field `GF(p)` Mode**: Discrete modular arithmetic over primes `p > n`, automatically engaged for high-degree configurations (`k > 9`).
- **Minimalist Glassmorphism Interface**: Centralized CSS design system (`assets/styles.css`) with configurable glass opacity, blur, border visibility, ambient lighting, and reduced-motion support.

---

## How Shamir's Secret Sharing Works

```mermaid
flowchart LR
  subgraph ShareGen["Share Generation"]
    A["Secret S = f(0)"] --> B["Sample random degree <= k-1 polynomial"]
    B --> C["Evaluate n shares (x_i, f(x_i)) for x_i != 0"]
    C --> D["Distribute 1 share per holder"]
  end
  subgraph Recon["Secret Reconstruction"]
    E["Collect m shares"] --> F{"m >= k ?"}
    F -->|"No (m < k)"| G["Ambiguous: p^(k-m) curves"]
    F -->|"Yes (m >= k)"| H["Lagrange Interpolation -> f(0) = S"]
  end
```

---

## Mathematical Foundations

### Beginner-Friendly Glossary

| Concept | Everyday Intuition | Technical Definition |
|---|---|---|
| **Secret (`S`)** | The master combination you want to protect | Element `S = f(0)` encoded as the constant term |
| **Key Holder (`K_i`)** | One trusted custodian holding a piece | Participant assigned a unique nonzero index `x_i` |
| **Share `(x_i, y_i)`** | One point on a hidden curve | Coordinate pair where `y_i = f(x_i)` |
| **Total Holders (`n`)** | Total number of people with shares | Number of distinct nonzero evaluations distributed |
| **Threshold (`k`)** | Minimum people needed to unlock | Minimum points required to uniquely interpolate `f(x)` |
| **Polynomial `f(x)`** | A smooth mathematical curve | `f(x) = S + a_1 x + a_2 x^2 + ... + a_{k-1} x^{k-1}` |
| **Polynomial Degree** | How many bends the curve can have | Highest exponent of `x`, at most `k - 1` |
| **Interpolation** | Drawing the unique curve through known points | Solving for `f(x)` from `k` distinct `(x_i, y_i)` pairs |
| **Finite Field `GF(p)`** | Clock-face arithmetic wrapping around prime `p` | Integers `{0, 1, ..., p - 1}` with exact `+`, `-`, `*`, `/` |
| **Modular Arithmetic** | Remainder after dividing by `p` | `a mod p`; division uses modular inverse `b^{-1} mod p` |
| **Information-Theoretic Security** | Even infinite computing power cannot guess `S` | Every `S' in GF(p)` has `p^{k-m-1}` compatible curves for `m < k` |

### Core Polynomial Equation

$$
f(x) = S + a_1x + a_2x^2 + \cdots + a_{k-1}x^{k-1}
$$

Evaluating at $x = 0$ eliminates every non-constant term:

$$
S = f(0)
$$

Each key holder $i \in \{1, \dots, n\}$ receives a distinct nonzero coordinate and evaluation:

$$
(x_i, f(x_i))
$$

By the **Polynomial Uniqueness Theorem**, two distinct polynomials of degree at most $k - 1$ over a field can agree at most at $k - 1$ points. Therefore, **$k$ distinct consistent points uniquely determine $f(x)$**, whereas **$k - 1$ or fewer points leave $f(0)$ undetermined**.

---

## Understanding Polynomial Degrees

| Threshold (`k`) | Maximum Degree (`k - 1`) | Polynomial Type | Coefficients to Determine |
|---:|---:|---|---:|
| `k = 2` | `1` | Linear | `2` (`S, a_1`) |
| `k = 3` | `2` | Quadratic (Parabola) | `3` (`S, a_1, a_2`) |
| `k = 4` | `3` | Cubic | `4` (`S, a_1, a_2, a_3`) |
| `k = 5` | `4` | Quartic | `5` (`S, a_1, a_2, a_3, a_4`) |

![Polynomial Degree Comparison](docs/graphs/polynomial-degrees.svg)

> **Note on Random Finite-Field Coefficients:** In real finite-field Shamir Secret Sharing, non-constant coefficients are sampled uniformly at random from `GF(p)`, which means the leading coefficient $a_{k-1}$ can occasionally be `0` (so the polynomial degree is **at most** $k - 1$). That does not weaken security or lower the threshold `k`.

---

## Complete Threshold Configuration Matrix

All **18 valid configurations** where $2 \le n \le 7$ and $2 \le k \le \min(n, 5)$ span **110 distinct share-count scenarios** ($m = 0 \dots n$):

![Valid Threshold Configuration Heatmap](docs/graphs/threshold-heatmap.svg)

| Config | Total (`n`) | Threshold (`k`) | Max Degree (`k-1`) | Fault Tolerance (`n-k`) | Unlocking Teams `C(n, k)` | Scenarios (`0..n`) |
|---|---:|---:|---:|---:|---:|---:|
| `2-of-2` | 2 | 2 | 1 | 0 | 1 | 3 |
| `2-of-3` | 3 | 2 | 1 | 1 | 3 | 4 |
| `3-of-3` | 3 | 3 | 2 | 0 | 1 | 4 |
| `2-of-4` | 4 | 2 | 1 | 2 | 6 | 5 |
| `3-of-4` | 4 | 3 | 2 | 1 | 4 | 5 |
| `4-of-4` | 4 | 4 | 3 | 0 | 1 | 5 |
| `2-of-5` | 5 | 2 | 1 | 3 | 10 | 6 |
| `3-of-5` | 5 | 3 | 2 | 2 | 10 | 6 |
| `4-of-5` | 5 | 4 | 3 | 1 | 5 | 6 |
| `5-of-5` | 5 | 5 | 4 | 0 | 1 | 6 |
| `2-of-6` | 6 | 2 | 1 | 4 | 15 | 7 |
| `3-of-6` | 6 | 3 | 2 | 3 | 20 | 7 |
| `4-of-6` | 6 | 4 | 3 | 2 | 15 | 7 |
| `5-of-6` | 6 | 5 | 4 | 1 | 6 | 7 |
| `2-of-7` | 7 | 2 | 1 | 5 | 21 | 8 |
| `3-of-7` | 7 | 3 | 2 | 4 | 35 | 8 |
| `4-of-7` | 7 | 4 | 3 | 3 | 35 | 8 |
| `5-of-7` | 7 | 5 | 4 | 2 | 21 | 8 |
| **Total** | — | — | — | — | **215** | **110** |

---

## Interactive Application Workflow

1. **Overview**: View current `(k, n)` quorum summary, threshold progression bar, and open the Shamir Visualizer.
2. **Shamir Visualizer**: Adjust `n` (`2..100`) and `k` (`2..n`), switch between **Continuous graph** and **Exact finite field**, click key-holder tiles (`K1..Kn`) or use quick actions (`Select k-1 keys`, `Select k keys`, `Reset`, `Generate new secret`).
3. **Key Holders**: Filter, paginate, and toggle individual holder participation (unselected share values remain hidden).
4. **Master Vault**: Inspect synchronized simulated lock state and threshold progress.
5. **Settings**: Customize glass opacity, blur, border opacity, ambient lighting, reduced motion, and Beginner/Technical explanations.

---

## Every Threshold Scenario with Graphs

Expand any configuration below to inspect its polynomial equation, synthetic shares, fault tolerance, subset counts $\binom{n}{m}$, and all **110 individual SVG scenario graphs**:

<details>
<summary><strong>2-of-2</strong> — Linear (max degree 1, fault tolerance T = 0, unlocking teams C(2,2) = 1)</summary>

- **Total key holders (n):** 2
- **Required threshold (k):** 2
- **Maximum polynomial degree (k − 1):** 1 (Linear)
- **Synthetic secret:** S = 7
- **Example polynomial:** f(x) = 7 + 3/2x
- **Example shares:** K1=(1, 17/2), K2=(2, 10)
- **Fault tolerance (T = n − k):** 0 unavailable holder(s) tolerated (does not protect against corrupted/malicious shares)

![2-of-2 Overview](docs/graphs/configurations/2-of-2/overview.svg)

| Selected (m) | Possible Subsets C(n, m) | Remaining Needed | Status | Why Reconstruction Succeeds or Fails | Graph |
|---:|---:|---:|---|---|---|
| 0 | 1 | 2 | Locked | No shares provided; 2 independent points required. | ![2-of-2 Case 0](docs/graphs/configurations/2-of-2/case-0.svg) |
| 1 | 2 | 1 | Locked | Degree 1 polynomial undetermined; multiple valid curves pass through 1 point(s) with different secrets. | ![2-of-2 Case 1](docs/graphs/configurations/2-of-2/case-1.svg) |
| 2 | 1 | 0 | Unlocked | Exact threshold met; 2 distinct points uniquely determine f(x) via Lagrange interpolation. | ![2-of-2 Case 2](docs/graphs/configurations/2-of-2/case-2.svg) |

</details>

<details>
<summary><strong>2-of-3</strong> — Linear (max degree 1, fault tolerance T = 1, unlocking teams C(3,2) = 3)</summary>

- **Total key holders (n):** 3
- **Required threshold (k):** 2
- **Maximum polynomial degree (k − 1):** 1 (Linear)
- **Synthetic secret:** S = 7
- **Example polynomial:** f(x) = 7 + 3/2x
- **Example shares:** K1=(1, 17/2), K2=(2, 10), K3=(3, 23/2)
- **Fault tolerance (T = n − k):** 1 unavailable holder(s) tolerated (does not protect against corrupted/malicious shares)

![2-of-3 Overview](docs/graphs/configurations/2-of-3/overview.svg)

| Selected (m) | Possible Subsets C(n, m) | Remaining Needed | Status | Why Reconstruction Succeeds or Fails | Graph |
|---:|---:|---:|---|---|---|
| 0 | 1 | 2 | Locked | No shares provided; 2 independent points required. | ![2-of-3 Case 0](docs/graphs/configurations/2-of-3/case-0.svg) |
| 1 | 3 | 1 | Locked | Degree 1 polynomial undetermined; multiple valid curves pass through 1 point(s) with different secrets. | ![2-of-3 Case 1](docs/graphs/configurations/2-of-3/case-1.svg) |
| 2 | 3 | 0 | Unlocked | Exact threshold met; 2 distinct points uniquely determine f(x) via Lagrange interpolation. | ![2-of-3 Case 2](docs/graphs/configurations/2-of-3/case-2.svg) |
| 3 | 1 | 0 | Unlocked | Threshold already satisfied; 1 extra share(s) checked for consistency. | ![2-of-3 Case 3](docs/graphs/configurations/2-of-3/case-3.svg) |

</details>

<details>
<summary><strong>3-of-3</strong> — Quadratic (max degree 2, fault tolerance T = 0, unlocking teams C(3,3) = 1)</summary>

- **Total key holders (n):** 3
- **Required threshold (k):** 3
- **Maximum polynomial degree (k − 1):** 2 (Quadratic)
- **Synthetic secret:** S = 7
- **Example polynomial:** f(x) = 7 - 12/5x + 4/5x^2
- **Example shares:** K1=(1, 27/5), K2=(2, 27/5), K3=(3, 7)
- **Fault tolerance (T = n − k):** 0 unavailable holder(s) tolerated (does not protect against corrupted/malicious shares)

![3-of-3 Overview](docs/graphs/configurations/3-of-3/overview.svg)

| Selected (m) | Possible Subsets C(n, m) | Remaining Needed | Status | Why Reconstruction Succeeds or Fails | Graph |
|---:|---:|---:|---|---|---|
| 0 | 1 | 3 | Locked | No shares provided; 3 independent points required. | ![3-of-3 Case 0](docs/graphs/configurations/3-of-3/case-0.svg) |
| 1 | 3 | 2 | Locked | Degree 2 polynomial undetermined; multiple valid curves pass through 1 point(s) with different secrets. | ![3-of-3 Case 1](docs/graphs/configurations/3-of-3/case-1.svg) |
| 2 | 3 | 1 | Locked | Degree 2 polynomial undetermined; multiple valid curves pass through 2 point(s) with different secrets. | ![3-of-3 Case 2](docs/graphs/configurations/3-of-3/case-2.svg) |
| 3 | 1 | 0 | Unlocked | Exact threshold met; 3 distinct points uniquely determine f(x) via Lagrange interpolation. | ![3-of-3 Case 3](docs/graphs/configurations/3-of-3/case-3.svg) |

</details>

<details>
<summary><strong>2-of-4</strong> — Linear (max degree 1, fault tolerance T = 2, unlocking teams C(4,2) = 6)</summary>

- **Total key holders (n):** 4
- **Required threshold (k):** 2
- **Maximum polynomial degree (k − 1):** 1 (Linear)
- **Synthetic secret:** S = 7
- **Example polynomial:** f(x) = 7 + 3/2x
- **Example shares:** K1=(1, 17/2), K2=(2, 10), K3=(3, 23/2), K4=(4, 13)
- **Fault tolerance (T = n − k):** 2 unavailable holder(s) tolerated (does not protect against corrupted/malicious shares)

![2-of-4 Overview](docs/graphs/configurations/2-of-4/overview.svg)

| Selected (m) | Possible Subsets C(n, m) | Remaining Needed | Status | Why Reconstruction Succeeds or Fails | Graph |
|---:|---:|---:|---|---|---|
| 0 | 1 | 2 | Locked | No shares provided; 2 independent points required. | ![2-of-4 Case 0](docs/graphs/configurations/2-of-4/case-0.svg) |
| 1 | 4 | 1 | Locked | Degree 1 polynomial undetermined; multiple valid curves pass through 1 point(s) with different secrets. | ![2-of-4 Case 1](docs/graphs/configurations/2-of-4/case-1.svg) |
| 2 | 6 | 0 | Unlocked | Exact threshold met; 2 distinct points uniquely determine f(x) via Lagrange interpolation. | ![2-of-4 Case 2](docs/graphs/configurations/2-of-4/case-2.svg) |
| 3 | 4 | 0 | Unlocked | Threshold already satisfied; 1 extra share(s) checked for consistency. | ![2-of-4 Case 3](docs/graphs/configurations/2-of-4/case-3.svg) |
| 4 | 1 | 0 | Unlocked | Threshold already satisfied; 2 extra share(s) checked for consistency. | ![2-of-4 Case 4](docs/graphs/configurations/2-of-4/case-4.svg) |

</details>

<details>
<summary><strong>3-of-4</strong> — Quadratic (max degree 2, fault tolerance T = 1, unlocking teams C(4,3) = 4)</summary>

- **Total key holders (n):** 4
- **Required threshold (k):** 3
- **Maximum polynomial degree (k − 1):** 2 (Quadratic)
- **Synthetic secret:** S = 7
- **Example polynomial:** f(x) = 7 - 16/5x + 4/5x^2
- **Example shares:** K1=(1, 23/5), K2=(2, 19/5), K3=(3, 23/5), K4=(4, 7)
- **Fault tolerance (T = n − k):** 1 unavailable holder(s) tolerated (does not protect against corrupted/malicious shares)

![3-of-4 Overview](docs/graphs/configurations/3-of-4/overview.svg)

| Selected (m) | Possible Subsets C(n, m) | Remaining Needed | Status | Why Reconstruction Succeeds or Fails | Graph |
|---:|---:|---:|---|---|---|
| 0 | 1 | 3 | Locked | No shares provided; 3 independent points required. | ![3-of-4 Case 0](docs/graphs/configurations/3-of-4/case-0.svg) |
| 1 | 4 | 2 | Locked | Degree 2 polynomial undetermined; multiple valid curves pass through 1 point(s) with different secrets. | ![3-of-4 Case 1](docs/graphs/configurations/3-of-4/case-1.svg) |
| 2 | 6 | 1 | Locked | Degree 2 polynomial undetermined; multiple valid curves pass through 2 point(s) with different secrets. | ![3-of-4 Case 2](docs/graphs/configurations/3-of-4/case-2.svg) |
| 3 | 4 | 0 | Unlocked | Exact threshold met; 3 distinct points uniquely determine f(x) via Lagrange interpolation. | ![3-of-4 Case 3](docs/graphs/configurations/3-of-4/case-3.svg) |
| 4 | 1 | 0 | Unlocked | Threshold already satisfied; 1 extra share(s) checked for consistency. | ![3-of-4 Case 4](docs/graphs/configurations/3-of-4/case-4.svg) |

</details>

<details>
<summary><strong>4-of-4</strong> — Cubic (max degree 3, fault tolerance T = 0, unlocking teams C(4,4) = 1)</summary>

- **Total key holders (n):** 4
- **Required threshold (k):** 4
- **Maximum polynomial degree (k − 1):** 3 (Cubic)
- **Synthetic secret:** S = 7
- **Example polynomial:** f(x) = 7 - 9/2x + 21/10x^2 - 1/4x^3
- **Example shares:** K1=(1, 87/20), K2=(2, 22/5), K3=(3, 113/20), K4=(4, 33/5)
- **Fault tolerance (T = n − k):** 0 unavailable holder(s) tolerated (does not protect against corrupted/malicious shares)

![4-of-4 Overview](docs/graphs/configurations/4-of-4/overview.svg)

| Selected (m) | Possible Subsets C(n, m) | Remaining Needed | Status | Why Reconstruction Succeeds or Fails | Graph |
|---:|---:|---:|---|---|---|
| 0 | 1 | 4 | Locked | No shares provided; 4 independent points required. | ![4-of-4 Case 0](docs/graphs/configurations/4-of-4/case-0.svg) |
| 1 | 4 | 3 | Locked | Degree 3 polynomial undetermined; multiple valid curves pass through 1 point(s) with different secrets. | ![4-of-4 Case 1](docs/graphs/configurations/4-of-4/case-1.svg) |
| 2 | 6 | 2 | Locked | Degree 3 polynomial undetermined; multiple valid curves pass through 2 point(s) with different secrets. | ![4-of-4 Case 2](docs/graphs/configurations/4-of-4/case-2.svg) |
| 3 | 4 | 1 | Locked | Degree 3 polynomial undetermined; multiple valid curves pass through 3 point(s) with different secrets. | ![4-of-4 Case 3](docs/graphs/configurations/4-of-4/case-3.svg) |
| 4 | 1 | 0 | Unlocked | Exact threshold met; 4 distinct points uniquely determine f(x) via Lagrange interpolation. | ![4-of-4 Case 4](docs/graphs/configurations/4-of-4/case-4.svg) |

</details>

<details>
<summary><strong>2-of-5</strong> — Linear (max degree 1, fault tolerance T = 3, unlocking teams C(5,2) = 10)</summary>

- **Total key holders (n):** 5
- **Required threshold (k):** 2
- **Maximum polynomial degree (k − 1):** 1 (Linear)
- **Synthetic secret:** S = 7
- **Example polynomial:** f(x) = 7 + 3/2x
- **Example shares:** K1=(1, 17/2), K2=(2, 10), K3=(3, 23/2), K4=(4, 13), K5=(5, 29/2)
- **Fault tolerance (T = n − k):** 3 unavailable holder(s) tolerated (does not protect against corrupted/malicious shares)

![2-of-5 Overview](docs/graphs/configurations/2-of-5/overview.svg)

| Selected (m) | Possible Subsets C(n, m) | Remaining Needed | Status | Why Reconstruction Succeeds or Fails | Graph |
|---:|---:|---:|---|---|---|
| 0 | 1 | 2 | Locked | No shares provided; 2 independent points required. | ![2-of-5 Case 0](docs/graphs/configurations/2-of-5/case-0.svg) |
| 1 | 5 | 1 | Locked | Degree 1 polynomial undetermined; multiple valid curves pass through 1 point(s) with different secrets. | ![2-of-5 Case 1](docs/graphs/configurations/2-of-5/case-1.svg) |
| 2 | 10 | 0 | Unlocked | Exact threshold met; 2 distinct points uniquely determine f(x) via Lagrange interpolation. | ![2-of-5 Case 2](docs/graphs/configurations/2-of-5/case-2.svg) |
| 3 | 10 | 0 | Unlocked | Threshold already satisfied; 1 extra share(s) checked for consistency. | ![2-of-5 Case 3](docs/graphs/configurations/2-of-5/case-3.svg) |
| 4 | 5 | 0 | Unlocked | Threshold already satisfied; 2 extra share(s) checked for consistency. | ![2-of-5 Case 4](docs/graphs/configurations/2-of-5/case-4.svg) |
| 5 | 1 | 0 | Unlocked | Threshold already satisfied; 3 extra share(s) checked for consistency. | ![2-of-5 Case 5](docs/graphs/configurations/2-of-5/case-5.svg) |

</details>

<details>
<summary><strong>3-of-5</strong> — Quadratic (max degree 2, fault tolerance T = 2, unlocking teams C(5,3) = 10)</summary>

- **Total key holders (n):** 5
- **Required threshold (k):** 3
- **Maximum polynomial degree (k − 1):** 2 (Quadratic)
- **Synthetic secret:** S = 7
- **Example polynomial:** f(x) = 7 - 4x + 4/5x^2
- **Example shares:** K1=(1, 19/5), K2=(2, 11/5), K3=(3, 11/5), K4=(4, 19/5), K5=(5, 7)
- **Fault tolerance (T = n − k):** 2 unavailable holder(s) tolerated (does not protect against corrupted/malicious shares)

![3-of-5 Overview](docs/graphs/configurations/3-of-5/overview.svg)

| Selected (m) | Possible Subsets C(n, m) | Remaining Needed | Status | Why Reconstruction Succeeds or Fails | Graph |
|---:|---:|---:|---|---|---|
| 0 | 1 | 3 | Locked | No shares provided; 3 independent points required. | ![3-of-5 Case 0](docs/graphs/configurations/3-of-5/case-0.svg) |
| 1 | 5 | 2 | Locked | Degree 2 polynomial undetermined; multiple valid curves pass through 1 point(s) with different secrets. | ![3-of-5 Case 1](docs/graphs/configurations/3-of-5/case-1.svg) |
| 2 | 10 | 1 | Locked | Degree 2 polynomial undetermined; multiple valid curves pass through 2 point(s) with different secrets. | ![3-of-5 Case 2](docs/graphs/configurations/3-of-5/case-2.svg) |
| 3 | 10 | 0 | Unlocked | Exact threshold met; 3 distinct points uniquely determine f(x) via Lagrange interpolation. | ![3-of-5 Case 3](docs/graphs/configurations/3-of-5/case-3.svg) |
| 4 | 5 | 0 | Unlocked | Threshold already satisfied; 1 extra share(s) checked for consistency. | ![3-of-5 Case 4](docs/graphs/configurations/3-of-5/case-4.svg) |
| 5 | 1 | 0 | Unlocked | Threshold already satisfied; 2 extra share(s) checked for consistency. | ![3-of-5 Case 5](docs/graphs/configurations/3-of-5/case-5.svg) |

</details>

<details>
<summary><strong>4-of-5</strong> — Cubic (max degree 3, fault tolerance T = 1, unlocking teams C(5,4) = 5)</summary>

- **Total key holders (n):** 5
- **Required threshold (k):** 4
- **Maximum polynomial degree (k − 1):** 3 (Cubic)
- **Synthetic secret:** S = 7
- **Example polynomial:** f(x) = 7 - 9/2x + 21/10x^2 - 1/4x^3
- **Example shares:** K1=(1, 87/20), K2=(2, 22/5), K3=(3, 113/20), K4=(4, 33/5), K5=(5, 23/4)
- **Fault tolerance (T = n − k):** 1 unavailable holder(s) tolerated (does not protect against corrupted/malicious shares)

![4-of-5 Overview](docs/graphs/configurations/4-of-5/overview.svg)

| Selected (m) | Possible Subsets C(n, m) | Remaining Needed | Status | Why Reconstruction Succeeds or Fails | Graph |
|---:|---:|---:|---|---|---|
| 0 | 1 | 4 | Locked | No shares provided; 4 independent points required. | ![4-of-5 Case 0](docs/graphs/configurations/4-of-5/case-0.svg) |
| 1 | 5 | 3 | Locked | Degree 3 polynomial undetermined; multiple valid curves pass through 1 point(s) with different secrets. | ![4-of-5 Case 1](docs/graphs/configurations/4-of-5/case-1.svg) |
| 2 | 10 | 2 | Locked | Degree 3 polynomial undetermined; multiple valid curves pass through 2 point(s) with different secrets. | ![4-of-5 Case 2](docs/graphs/configurations/4-of-5/case-2.svg) |
| 3 | 10 | 1 | Locked | Degree 3 polynomial undetermined; multiple valid curves pass through 3 point(s) with different secrets. | ![4-of-5 Case 3](docs/graphs/configurations/4-of-5/case-3.svg) |
| 4 | 5 | 0 | Unlocked | Exact threshold met; 4 distinct points uniquely determine f(x) via Lagrange interpolation. | ![4-of-5 Case 4](docs/graphs/configurations/4-of-5/case-4.svg) |
| 5 | 1 | 0 | Unlocked | Threshold already satisfied; 1 extra share(s) checked for consistency. | ![4-of-5 Case 5](docs/graphs/configurations/4-of-5/case-5.svg) |

</details>

<details>
<summary><strong>5-of-5</strong> — Quartic (max degree 4, fault tolerance T = 0, unlocking teams C(5,5) = 1)</summary>

- **Total key holders (n):** 5
- **Required threshold (k):** 5
- **Maximum polynomial degree (k − 1):** 4 (Quartic)
- **Synthetic secret:** S = 7
- **Example polynomial:** f(x) = 7 + 6/5x - 11/20x^2 + 7/50x^3 - 3/200x^4
- **Example shares:** K1=(1, 311/40), K2=(2, 202/25), K3=(3, 1643/200), K4=(4, 203/25), K5=(5, 59/8)
- **Fault tolerance (T = n − k):** 0 unavailable holder(s) tolerated (does not protect against corrupted/malicious shares)

![5-of-5 Overview](docs/graphs/configurations/5-of-5/overview.svg)

| Selected (m) | Possible Subsets C(n, m) | Remaining Needed | Status | Why Reconstruction Succeeds or Fails | Graph |
|---:|---:|---:|---|---|---|
| 0 | 1 | 5 | Locked | No shares provided; 5 independent points required. | ![5-of-5 Case 0](docs/graphs/configurations/5-of-5/case-0.svg) |
| 1 | 5 | 4 | Locked | Degree 4 polynomial undetermined; multiple valid curves pass through 1 point(s) with different secrets. | ![5-of-5 Case 1](docs/graphs/configurations/5-of-5/case-1.svg) |
| 2 | 10 | 3 | Locked | Degree 4 polynomial undetermined; multiple valid curves pass through 2 point(s) with different secrets. | ![5-of-5 Case 2](docs/graphs/configurations/5-of-5/case-2.svg) |
| 3 | 10 | 2 | Locked | Degree 4 polynomial undetermined; multiple valid curves pass through 3 point(s) with different secrets. | ![5-of-5 Case 3](docs/graphs/configurations/5-of-5/case-3.svg) |
| 4 | 5 | 1 | Locked | Degree 4 polynomial undetermined; multiple valid curves pass through 4 point(s) with different secrets. | ![5-of-5 Case 4](docs/graphs/configurations/5-of-5/case-4.svg) |
| 5 | 1 | 0 | Unlocked | Exact threshold met; 5 distinct points uniquely determine f(x) via Lagrange interpolation. | ![5-of-5 Case 5](docs/graphs/configurations/5-of-5/case-5.svg) |

</details>

<details>
<summary><strong>2-of-6</strong> — Linear (max degree 1, fault tolerance T = 4, unlocking teams C(6,2) = 15)</summary>

- **Total key holders (n):** 6
- **Required threshold (k):** 2
- **Maximum polynomial degree (k − 1):** 1 (Linear)
- **Synthetic secret:** S = 7
- **Example polynomial:** f(x) = 7 + 3/2x
- **Example shares:** K1=(1, 17/2), K2=(2, 10), K3=(3, 23/2), K4=(4, 13), K5=(5, 29/2), K6=(6, 16)
- **Fault tolerance (T = n − k):** 4 unavailable holder(s) tolerated (does not protect against corrupted/malicious shares)

![2-of-6 Overview](docs/graphs/configurations/2-of-6/overview.svg)

| Selected (m) | Possible Subsets C(n, m) | Remaining Needed | Status | Why Reconstruction Succeeds or Fails | Graph |
|---:|---:|---:|---|---|---|
| 0 | 1 | 2 | Locked | No shares provided; 2 independent points required. | ![2-of-6 Case 0](docs/graphs/configurations/2-of-6/case-0.svg) |
| 1 | 6 | 1 | Locked | Degree 1 polynomial undetermined; multiple valid curves pass through 1 point(s) with different secrets. | ![2-of-6 Case 1](docs/graphs/configurations/2-of-6/case-1.svg) |
| 2 | 15 | 0 | Unlocked | Exact threshold met; 2 distinct points uniquely determine f(x) via Lagrange interpolation. | ![2-of-6 Case 2](docs/graphs/configurations/2-of-6/case-2.svg) |
| 3 | 20 | 0 | Unlocked | Threshold already satisfied; 1 extra share(s) checked for consistency. | ![2-of-6 Case 3](docs/graphs/configurations/2-of-6/case-3.svg) |
| 4 | 15 | 0 | Unlocked | Threshold already satisfied; 2 extra share(s) checked for consistency. | ![2-of-6 Case 4](docs/graphs/configurations/2-of-6/case-4.svg) |
| 5 | 6 | 0 | Unlocked | Threshold already satisfied; 3 extra share(s) checked for consistency. | ![2-of-6 Case 5](docs/graphs/configurations/2-of-6/case-5.svg) |
| 6 | 1 | 0 | Unlocked | Threshold already satisfied; 4 extra share(s) checked for consistency. | ![2-of-6 Case 6](docs/graphs/configurations/2-of-6/case-6.svg) |

</details>

<details>
<summary><strong>3-of-6</strong> — Quadratic (max degree 2, fault tolerance T = 3, unlocking teams C(6,3) = 20)</summary>

- **Total key holders (n):** 6
- **Required threshold (k):** 3
- **Maximum polynomial degree (k − 1):** 2 (Quadratic)
- **Synthetic secret:** S = 7
- **Example polynomial:** f(x) = 7 - 24/5x + 4/5x^2
- **Example shares:** K1=(1, 3), K2=(2, 3/5), K3=(3, -1/5), K4=(4, 3/5), K5=(5, 3), K6=(6, 7)
- **Fault tolerance (T = n − k):** 3 unavailable holder(s) tolerated (does not protect against corrupted/malicious shares)

![3-of-6 Overview](docs/graphs/configurations/3-of-6/overview.svg)

| Selected (m) | Possible Subsets C(n, m) | Remaining Needed | Status | Why Reconstruction Succeeds or Fails | Graph |
|---:|---:|---:|---|---|---|
| 0 | 1 | 3 | Locked | No shares provided; 3 independent points required. | ![3-of-6 Case 0](docs/graphs/configurations/3-of-6/case-0.svg) |
| 1 | 6 | 2 | Locked | Degree 2 polynomial undetermined; multiple valid curves pass through 1 point(s) with different secrets. | ![3-of-6 Case 1](docs/graphs/configurations/3-of-6/case-1.svg) |
| 2 | 15 | 1 | Locked | Degree 2 polynomial undetermined; multiple valid curves pass through 2 point(s) with different secrets. | ![3-of-6 Case 2](docs/graphs/configurations/3-of-6/case-2.svg) |
| 3 | 20 | 0 | Unlocked | Exact threshold met; 3 distinct points uniquely determine f(x) via Lagrange interpolation. | ![3-of-6 Case 3](docs/graphs/configurations/3-of-6/case-3.svg) |
| 4 | 15 | 0 | Unlocked | Threshold already satisfied; 1 extra share(s) checked for consistency. | ![3-of-6 Case 4](docs/graphs/configurations/3-of-6/case-4.svg) |
| 5 | 6 | 0 | Unlocked | Threshold already satisfied; 2 extra share(s) checked for consistency. | ![3-of-6 Case 5](docs/graphs/configurations/3-of-6/case-5.svg) |
| 6 | 1 | 0 | Unlocked | Threshold already satisfied; 3 extra share(s) checked for consistency. | ![3-of-6 Case 6](docs/graphs/configurations/3-of-6/case-6.svg) |

</details>

<details>
<summary><strong>4-of-6</strong> — Cubic (max degree 3, fault tolerance T = 2, unlocking teams C(6,4) = 15)</summary>

- **Total key holders (n):** 6
- **Required threshold (k):** 4
- **Maximum polynomial degree (k − 1):** 3 (Cubic)
- **Synthetic secret:** S = 7
- **Example polynomial:** f(x) = 7 - 9/2x + 21/10x^2 - 1/4x^3
- **Example shares:** K1=(1, 87/20), K2=(2, 22/5), K3=(3, 113/20), K4=(4, 33/5), K5=(5, 23/4), K6=(6, 8/5)
- **Fault tolerance (T = n − k):** 2 unavailable holder(s) tolerated (does not protect against corrupted/malicious shares)

![4-of-6 Overview](docs/graphs/configurations/4-of-6/overview.svg)

| Selected (m) | Possible Subsets C(n, m) | Remaining Needed | Status | Why Reconstruction Succeeds or Fails | Graph |
|---:|---:|---:|---|---|---|
| 0 | 1 | 4 | Locked | No shares provided; 4 independent points required. | ![4-of-6 Case 0](docs/graphs/configurations/4-of-6/case-0.svg) |
| 1 | 6 | 3 | Locked | Degree 3 polynomial undetermined; multiple valid curves pass through 1 point(s) with different secrets. | ![4-of-6 Case 1](docs/graphs/configurations/4-of-6/case-1.svg) |
| 2 | 15 | 2 | Locked | Degree 3 polynomial undetermined; multiple valid curves pass through 2 point(s) with different secrets. | ![4-of-6 Case 2](docs/graphs/configurations/4-of-6/case-2.svg) |
| 3 | 20 | 1 | Locked | Degree 3 polynomial undetermined; multiple valid curves pass through 3 point(s) with different secrets. | ![4-of-6 Case 3](docs/graphs/configurations/4-of-6/case-3.svg) |
| 4 | 15 | 0 | Unlocked | Exact threshold met; 4 distinct points uniquely determine f(x) via Lagrange interpolation. | ![4-of-6 Case 4](docs/graphs/configurations/4-of-6/case-4.svg) |
| 5 | 6 | 0 | Unlocked | Threshold already satisfied; 1 extra share(s) checked for consistency. | ![4-of-6 Case 5](docs/graphs/configurations/4-of-6/case-5.svg) |
| 6 | 1 | 0 | Unlocked | Threshold already satisfied; 2 extra share(s) checked for consistency. | ![4-of-6 Case 6](docs/graphs/configurations/4-of-6/case-6.svg) |

</details>

<details>
<summary><strong>5-of-6</strong> — Quartic (max degree 4, fault tolerance T = 1, unlocking teams C(6,5) = 6)</summary>

- **Total key holders (n):** 6
- **Required threshold (k):** 5
- **Maximum polynomial degree (k − 1):** 4 (Quartic)
- **Synthetic secret:** S = 7
- **Example polynomial:** f(x) = 7 + 6/5x - 11/20x^2 + 7/50x^3 - 3/200x^4
- **Example shares:** K1=(1, 311/40), K2=(2, 202/25), K3=(3, 1643/200), K4=(4, 203/25), K5=(5, 59/8), K6=(6, 26/5)
- **Fault tolerance (T = n − k):** 1 unavailable holder(s) tolerated (does not protect against corrupted/malicious shares)

![5-of-6 Overview](docs/graphs/configurations/5-of-6/overview.svg)

| Selected (m) | Possible Subsets C(n, m) | Remaining Needed | Status | Why Reconstruction Succeeds or Fails | Graph |
|---:|---:|---:|---|---|---|
| 0 | 1 | 5 | Locked | No shares provided; 5 independent points required. | ![5-of-6 Case 0](docs/graphs/configurations/5-of-6/case-0.svg) |
| 1 | 6 | 4 | Locked | Degree 4 polynomial undetermined; multiple valid curves pass through 1 point(s) with different secrets. | ![5-of-6 Case 1](docs/graphs/configurations/5-of-6/case-1.svg) |
| 2 | 15 | 3 | Locked | Degree 4 polynomial undetermined; multiple valid curves pass through 2 point(s) with different secrets. | ![5-of-6 Case 2](docs/graphs/configurations/5-of-6/case-2.svg) |
| 3 | 20 | 2 | Locked | Degree 4 polynomial undetermined; multiple valid curves pass through 3 point(s) with different secrets. | ![5-of-6 Case 3](docs/graphs/configurations/5-of-6/case-3.svg) |
| 4 | 15 | 1 | Locked | Degree 4 polynomial undetermined; multiple valid curves pass through 4 point(s) with different secrets. | ![5-of-6 Case 4](docs/graphs/configurations/5-of-6/case-4.svg) |
| 5 | 6 | 0 | Unlocked | Exact threshold met; 5 distinct points uniquely determine f(x) via Lagrange interpolation. | ![5-of-6 Case 5](docs/graphs/configurations/5-of-6/case-5.svg) |
| 6 | 1 | 0 | Unlocked | Threshold already satisfied; 1 extra share(s) checked for consistency. | ![5-of-6 Case 6](docs/graphs/configurations/5-of-6/case-6.svg) |

</details>

<details>
<summary><strong>2-of-7</strong> — Linear (max degree 1, fault tolerance T = 5, unlocking teams C(7,2) = 21)</summary>

- **Total key holders (n):** 7
- **Required threshold (k):** 2
- **Maximum polynomial degree (k − 1):** 1 (Linear)
- **Synthetic secret:** S = 7
- **Example polynomial:** f(x) = 7 + 3/2x
- **Example shares:** K1=(1, 17/2), K2=(2, 10), K3=(3, 23/2), K4=(4, 13), K5=(5, 29/2), K6=(6, 16), K7=(7, 35/2)
- **Fault tolerance (T = n − k):** 5 unavailable holder(s) tolerated (does not protect against corrupted/malicious shares)

![2-of-7 Overview](docs/graphs/configurations/2-of-7/overview.svg)

| Selected (m) | Possible Subsets C(n, m) | Remaining Needed | Status | Why Reconstruction Succeeds or Fails | Graph |
|---:|---:|---:|---|---|---|
| 0 | 1 | 2 | Locked | No shares provided; 2 independent points required. | ![2-of-7 Case 0](docs/graphs/configurations/2-of-7/case-0.svg) |
| 1 | 7 | 1 | Locked | Degree 1 polynomial undetermined; multiple valid curves pass through 1 point(s) with different secrets. | ![2-of-7 Case 1](docs/graphs/configurations/2-of-7/case-1.svg) |
| 2 | 21 | 0 | Unlocked | Exact threshold met; 2 distinct points uniquely determine f(x) via Lagrange interpolation. | ![2-of-7 Case 2](docs/graphs/configurations/2-of-7/case-2.svg) |
| 3 | 35 | 0 | Unlocked | Threshold already satisfied; 1 extra share(s) checked for consistency. | ![2-of-7 Case 3](docs/graphs/configurations/2-of-7/case-3.svg) |
| 4 | 35 | 0 | Unlocked | Threshold already satisfied; 2 extra share(s) checked for consistency. | ![2-of-7 Case 4](docs/graphs/configurations/2-of-7/case-4.svg) |
| 5 | 21 | 0 | Unlocked | Threshold already satisfied; 3 extra share(s) checked for consistency. | ![2-of-7 Case 5](docs/graphs/configurations/2-of-7/case-5.svg) |
| 6 | 7 | 0 | Unlocked | Threshold already satisfied; 4 extra share(s) checked for consistency. | ![2-of-7 Case 6](docs/graphs/configurations/2-of-7/case-6.svg) |
| 7 | 1 | 0 | Unlocked | Threshold already satisfied; 5 extra share(s) checked for consistency. | ![2-of-7 Case 7](docs/graphs/configurations/2-of-7/case-7.svg) |

</details>

<details>
<summary><strong>3-of-7</strong> — Quadratic (max degree 2, fault tolerance T = 4, unlocking teams C(7,3) = 35)</summary>

- **Total key holders (n):** 7
- **Required threshold (k):** 3
- **Maximum polynomial degree (k − 1):** 2 (Quadratic)
- **Synthetic secret:** S = 7
- **Example polynomial:** f(x) = 7 - 24/5x + 4/5x^2
- **Example shares:** K1=(1, 3), K2=(2, 3/5), K3=(3, -1/5), K4=(4, 3/5), K5=(5, 3), K6=(6, 7), K7=(7, 63/5)
- **Fault tolerance (T = n − k):** 4 unavailable holder(s) tolerated (does not protect against corrupted/malicious shares)

![3-of-7 Overview](docs/graphs/configurations/3-of-7/overview.svg)

| Selected (m) | Possible Subsets C(n, m) | Remaining Needed | Status | Why Reconstruction Succeeds or Fails | Graph |
|---:|---:|---:|---|---|---|
| 0 | 1 | 3 | Locked | No shares provided; 3 independent points required. | ![3-of-7 Case 0](docs/graphs/configurations/3-of-7/case-0.svg) |
| 1 | 7 | 2 | Locked | Degree 2 polynomial undetermined; multiple valid curves pass through 1 point(s) with different secrets. | ![3-of-7 Case 1](docs/graphs/configurations/3-of-7/case-1.svg) |
| 2 | 21 | 1 | Locked | Degree 2 polynomial undetermined; multiple valid curves pass through 2 point(s) with different secrets. | ![3-of-7 Case 2](docs/graphs/configurations/3-of-7/case-2.svg) |
| 3 | 35 | 0 | Unlocked | Exact threshold met; 3 distinct points uniquely determine f(x) via Lagrange interpolation. | ![3-of-7 Case 3](docs/graphs/configurations/3-of-7/case-3.svg) |
| 4 | 35 | 0 | Unlocked | Threshold already satisfied; 1 extra share(s) checked for consistency. | ![3-of-7 Case 4](docs/graphs/configurations/3-of-7/case-4.svg) |
| 5 | 21 | 0 | Unlocked | Threshold already satisfied; 2 extra share(s) checked for consistency. | ![3-of-7 Case 5](docs/graphs/configurations/3-of-7/case-5.svg) |
| 6 | 7 | 0 | Unlocked | Threshold already satisfied; 3 extra share(s) checked for consistency. | ![3-of-7 Case 6](docs/graphs/configurations/3-of-7/case-6.svg) |
| 7 | 1 | 0 | Unlocked | Threshold already satisfied; 4 extra share(s) checked for consistency. | ![3-of-7 Case 7](docs/graphs/configurations/3-of-7/case-7.svg) |

</details>

<details>
<summary><strong>4-of-7</strong> — Cubic (max degree 3, fault tolerance T = 3, unlocking teams C(7,4) = 35)</summary>

- **Total key holders (n):** 7
- **Required threshold (k):** 4
- **Maximum polynomial degree (k − 1):** 3 (Cubic)
- **Synthetic secret:** S = 7
- **Example polynomial:** f(x) = 7 - 9/2x + 21/10x^2 - 1/4x^3
- **Example shares:** K1=(1, 87/20), K2=(2, 22/5), K3=(3, 113/20), K4=(4, 33/5), K5=(5, 23/4), K6=(6, 8/5), K7=(7, -147/20)
- **Fault tolerance (T = n − k):** 3 unavailable holder(s) tolerated (does not protect against corrupted/malicious shares)

![4-of-7 Overview](docs/graphs/configurations/4-of-7/overview.svg)

| Selected (m) | Possible Subsets C(n, m) | Remaining Needed | Status | Why Reconstruction Succeeds or Fails | Graph |
|---:|---:|---:|---|---|---|
| 0 | 1 | 4 | Locked | No shares provided; 4 independent points required. | ![4-of-7 Case 0](docs/graphs/configurations/4-of-7/case-0.svg) |
| 1 | 7 | 3 | Locked | Degree 3 polynomial undetermined; multiple valid curves pass through 1 point(s) with different secrets. | ![4-of-7 Case 1](docs/graphs/configurations/4-of-7/case-1.svg) |
| 2 | 21 | 2 | Locked | Degree 3 polynomial undetermined; multiple valid curves pass through 2 point(s) with different secrets. | ![4-of-7 Case 2](docs/graphs/configurations/4-of-7/case-2.svg) |
| 3 | 35 | 1 | Locked | Degree 3 polynomial undetermined; multiple valid curves pass through 3 point(s) with different secrets. | ![4-of-7 Case 3](docs/graphs/configurations/4-of-7/case-3.svg) |
| 4 | 35 | 0 | Unlocked | Exact threshold met; 4 distinct points uniquely determine f(x) via Lagrange interpolation. | ![4-of-7 Case 4](docs/graphs/configurations/4-of-7/case-4.svg) |
| 5 | 21 | 0 | Unlocked | Threshold already satisfied; 1 extra share(s) checked for consistency. | ![4-of-7 Case 5](docs/graphs/configurations/4-of-7/case-5.svg) |
| 6 | 7 | 0 | Unlocked | Threshold already satisfied; 2 extra share(s) checked for consistency. | ![4-of-7 Case 6](docs/graphs/configurations/4-of-7/case-6.svg) |
| 7 | 1 | 0 | Unlocked | Threshold already satisfied; 3 extra share(s) checked for consistency. | ![4-of-7 Case 7](docs/graphs/configurations/4-of-7/case-7.svg) |

</details>

<details>
<summary><strong>5-of-7</strong> — Quartic (max degree 4, fault tolerance T = 2, unlocking teams C(7,5) = 21)</summary>

- **Total key holders (n):** 7
- **Required threshold (k):** 5
- **Maximum polynomial degree (k − 1):** 4 (Quartic)
- **Synthetic secret:** S = 7
- **Example polynomial:** f(x) = 7 + 6/5x - 11/20x^2 + 7/50x^3 - 3/200x^4
- **Example shares:** K1=(1, 311/40), K2=(2, 202/25), K3=(3, 1643/200), K4=(4, 203/25), K5=(5, 59/8), K6=(6, 26/5), K7=(7, 91/200)
- **Fault tolerance (T = n − k):** 2 unavailable holder(s) tolerated (does not protect against corrupted/malicious shares)

![5-of-7 Overview](docs/graphs/configurations/5-of-7/overview.svg)

| Selected (m) | Possible Subsets C(n, m) | Remaining Needed | Status | Why Reconstruction Succeeds or Fails | Graph |
|---:|---:|---:|---|---|---|
| 0 | 1 | 5 | Locked | No shares provided; 5 independent points required. | ![5-of-7 Case 0](docs/graphs/configurations/5-of-7/case-0.svg) |
| 1 | 7 | 4 | Locked | Degree 4 polynomial undetermined; multiple valid curves pass through 1 point(s) with different secrets. | ![5-of-7 Case 1](docs/graphs/configurations/5-of-7/case-1.svg) |
| 2 | 21 | 3 | Locked | Degree 4 polynomial undetermined; multiple valid curves pass through 2 point(s) with different secrets. | ![5-of-7 Case 2](docs/graphs/configurations/5-of-7/case-2.svg) |
| 3 | 35 | 2 | Locked | Degree 4 polynomial undetermined; multiple valid curves pass through 3 point(s) with different secrets. | ![5-of-7 Case 3](docs/graphs/configurations/5-of-7/case-3.svg) |
| 4 | 35 | 1 | Locked | Degree 4 polynomial undetermined; multiple valid curves pass through 4 point(s) with different secrets. | ![5-of-7 Case 4](docs/graphs/configurations/5-of-7/case-4.svg) |
| 5 | 21 | 0 | Unlocked | Exact threshold met; 5 distinct points uniquely determine f(x) via Lagrange interpolation. | ![5-of-7 Case 5](docs/graphs/configurations/5-of-7/case-5.svg) |
| 6 | 7 | 0 | Unlocked | Threshold already satisfied; 1 extra share(s) checked for consistency. | ![5-of-7 Case 6](docs/graphs/configurations/5-of-7/case-6.svg) |
| 7 | 1 | 0 | Unlocked | Threshold already satisfied; 2 extra share(s) checked for consistency. | ![5-of-7 Case 7](docs/graphs/configurations/5-of-7/case-7.svg) |

</details>

---

## Detailed 5-of-7 Case Study

The **5-of-7** configuration (`n = 7`, `k = 5`, max degree `4`, fault tolerance `T = 2`) is Vault7's flagship demonstration. Using the deterministic polynomial from `vault7_math.demo(5, 7, 7)`:

$$
f(x) = 7 + \frac{6}{5}x - \frac{11}{20}x^2 + \frac{7}{50}x^3 - \frac{3}{200}x^4
$$

With synthetic secret $S = f(0) = 7$ and shares:

`K1=(1, 311/40)`, `K2=(2, 202/25)`, `K3=(3, 1643/200)`, `K4=(4, 203/25)`, `K5=(5, 59/8)`, `K6=(6, 26/5)`, `K7=(7, 91/200)`

![5-of-7 Complete 8-Scenario Overview](docs/graphs/configurations/5-of-7/overview.svg)

| Selected shares | Possible subsets | Additional shares required | Status |
|---:|---:|---:|---|
| 0 | 1 | 5 | Locked |
| 1 | 7 | 4 | Locked |
| 2 | 21 | 3 | Locked |
| 3 | 35 | 2 | Locked |
| 4 | 35 | 1 | Locked |
| 5 | 21 | 0 | Unlocked |
| 6 | 7 | 0 | Unlocked |
| 7 | 1 | 0 | Unlocked |

### Highlight: Case 4 vs. Case 5 (Why One Missing Share Changes Everything)

![4 vs 5 Share Comparison](docs/graphs/4-vs-5-comparison.svg)

- **Case 4 (Four shares)**: Even with 4 of 5 shares known (`K1..K4`), infinitely many degree-4 polynomials pass through all four points while crossing $x = 0$ at different heights. Being one share short gives **zero** partial information in finite-field Shamir Secret Sharing.
- **Case 5 (Five shares)**: Adding any 5th distinct valid share (whether `K5`, `K6`, or `K7`—across all $\binom{7}{5} = 21$ valid teams) uniquely determines the quartic polynomial and recovers $S = 7$.
- **Cases 6 & 7 (Six and Seven shares)**: Reconstruction already succeeded at 5 shares; the 6th and 7th shares are checked for consistency against the reconstructed polynomial. (Note: basic Shamir Secret Sharing detects inconsistency when $m > k$, but does not automatically identify which specific share was corrupted without Verifiable Secret Sharing.)

![Holder Combination Distribution n=7](docs/graphs/combination-distribution.svg)

---

## Lagrange Interpolation

### Formula

Given $k$ distinct share pairs $(x_1, y_1), \dots, (x_k, y_k)$:

$$
f(x) = \sum_{i=1}^{k} y_i L_i(x), \qquad L_i(x) = \prod_{j \ne i} \frac{x - x_j}{x_i - x_j}
$$

Evaluating directly at $x = 0$ recovers the secret without needing all intermediate polynomial coefficients:

$$
S = f(0) = \sum_{i=1}^{k} y_i \prod_{j \ne i} \frac{-x_j}{x_i - x_j}
$$

### Worked Numerical Example (`3-of-5` Quadratic)

Suppose $f(x) = 7 - 2x + x^2$ with secret $S = 7$, and holders `K1`, `K2`, `K4` submit their shares:

| Holder | $x_i$ | $y_i = f(x_i)$ | $L_i(0) = \prod_{j \ne i} \frac{-x_j}{x_i - x_j}$ | Contribution $y_i \cdot L_i(0)$ |
|---|---:|---:|---:|---:|
| `K1` | `1` | `6` | $\frac{(-2)(-4)}{(1-2)(1-4)} = \frac{8}{3}$ | $6 \cdot \frac{8}{3} = 16$ |
| `K2` | `2` | `7` | $\frac{(-1)(-4)}{(2-1)(2-4)} = \frac{4}{-2} = -2$ | $7 \cdot (-2) = -14$ |
| `K4` | `4` | `15` | $\frac{(-1)(-2)}{(4-1)(4-2)} = \frac{2}{6} = \frac{1}{3}$ | $15 \cdot \frac{1}{3} = 5$ |

$$
S = 16 + (-14) + 5 = 7
$$

Implemented in [`vault7_math.py`](vault7_math.py) (`interpolate` and `reconstruct`) using exact `fractions.Fraction` (real mode) and modular inverses `pow(den, -1, p)` (`GF(p)` mode).

---

## Finite-Field Cryptography

Continuous real-number graphs are educational analogies. Real cryptography uses a prime finite field $\mathbb{F}_p = GF(p)$:

- **Exact Modular Arithmetic**: Addition, subtraction, multiplication, and division (via modular inverse $b^{-1} \bmod p$) never suffer floating-point rounding.
- **Perfect Secrecy Below Threshold**: Given $m < k$ distinct shares, there are $p^{k-m}$ compatible degree $\le k-1$ polynomials—and exactly $p^{k-m-1}$ for **every** possible secret $S' \in \{0, \dots, p-1\}$.

### Worked `GF(17)` Example (`5-of-7`)

Using prime $p = 17$ and polynomial $f(x) = 7 + 3x + 5x^2 + 2x^3 + 11x^4 \pmod{17}$:

- Shares: `K1=(1, 11)`, `K2=(2, 4)`, `K3=(3, 3)`, `K4=(4, 0)`, `K5=(5, 13)`, `K6=(6, 1)`, `K7=(7, 0)`
- Reconstructing from `K1..K5` via modular Lagrange interpolation (`reconstruct(pts[:5], 5, 17)`) yields **$S = 7$**.

![Discrete Finite Field GF(17)](docs/graphs/finite-field.svg)

![Possible Secrets Before vs After Reconstruction](docs/graphs/possible-secrets-before-after.svg)

> Small primes such as $p = 17$ are strictly for readable demonstrations; production vaults require large cryptographic primes (e.g., 256-bit+).

---

## Security Guarantees and Limitations

| Security Control | Status in Current Build | Notes |
|---|---|---|
| **Exact `GF(p)` & CSPRNG (`secrets.randbelow`)** | Implemented (Educational) | Uniform random coefficients in `vault7_math.field` |
| **Duplicate / Inconsistent Share Rejection** | Implemented | Verified in `vault7_math.reconstruct` |
| **Leakage-Free Candidate Generation** | Implemented | Candidates never read `coeff[0]` |
| **AES-256-GCM Payload Encryption** | Planned (Future Task) | Not yet implemented |
| **Key Holder Authentication & RBAC** | Planned (Future Task) | Not yet implemented |
| **Verifiable Secret Sharing (Feldman/Pedersen)** | Planned (Future Task) | Basic SSS cannot identify which extra share is malicious |

---

## Fault Tolerance and Redundancy

Fault tolerance is $T = n - k$, representing how many authorized holders can be **unavailable** without blocking recovery:

![Fault Tolerance Comparison](docs/graphs/fault-tolerance.svg)

---

## System Architecture

### Current Streamlit Implementation vs. Planned Production Architecture

```mermaid
flowchart TB
  subgraph Current["Implemented Now (Streamlit Educational Platform)"]
    App["app.py (Session State & Router)"] --> Nav["ui/navigation.py (5-item Sidebar)"]
    App --> Theme["ui/theme.py + assets/styles.css"]
    App --> Views["views/ (Overview, Visualizer, Vault, Key Holders, Settings)"]
    Views --> Charts["ui/charts.py (Plotly Graphs A-D)"]
    Views --> Math["vault7_math.py (Fraction & GF(p) Engine)"]
    Tests["tests/ (pytest + Streamlit AppTest)"] --> Math
    Tests --> App
  end
  subgraph Planned["Planned Future Architecture"]
    Auth["Holder Authentication"] -.-> Crypto["AES-256-GCM + Cryptographic SSS"]
    Crypto -.-> DB[("PostgreSQL Encrypted Storage")]
  end
```

---

## Technology Stack

- **UI Framework**: Python, Streamlit (`>=1.40`)
- **Visualization**: Plotly (`>=5.24`), NumPy (`>=1.26`), custom SVG generator (`scripts/generate_readme_graphs.py`)
- **Mathematics**: Python `fractions.Fraction`, `secrets.randbelow`, exact modular arithmetic `GF(p)`
- **Testing**: `pytest` + `streamlit.testing.v1.AppTest`

---

## Application Screenshots

> **Environment Note:** Automated browser screenshot capture (`chrome_devtools` MCP / headless Chrome `--screenshot`) was unavailable in this Windows environment, so live rendered screenshots under `docs/screenshots/` are not included rather than fabricating mockups. All 5 Streamlit views (`Overview`, `Master Vault`, `Key Holders`, `Shamir Visualizer`, `Settings`) were verified programmatically via `streamlit.testing.v1.AppTest` and live HTTP `200` server checks.

---

## Project Directory Structure

```text
Vault7/
├── README.md
├── app.py
├── vault7_math.py
├── requirements.txt
├── .streamlit/
│   └── config.toml
├── assets/
│   └── styles.css
├── ui/
│   ├── charts.py
│   ├── components.py
│   ├── navigation.py
│   └── theme.py
├── views/
│   ├── key_holders.py
│   ├── overview.py
│   ├── settings.py
│   ├── vault.py
│   └── visualizer.py
├── docs/
│   ├── assets/
│   │   └── vault7-banner.svg
│   └── graphs/
│       ├── configurations/ (2-of-2 ... 5-of-7: 110 case SVGs + 18 overviews)
│       ├── polynomial-degrees.svg
│       ├── threshold-heatmap.svg
│       ├── fault-tolerance.svg
│       ├── finite-field.svg
│       ├── combination-distribution.svg
│       ├── possible-secrets-before-after.svg
│       └── 4-vs-5-comparison.svg
├── scripts/
│   └── generate_readme_graphs.py
└── tests/
    ├── test_streamlit_math.py
    ├── test_streamlit_app.py
    └── test_readme_docs.py
```

---

## Installation and Execution

```powershell
git clone https://github.com/HarshmShah0106/Vault7.git
cd Vault7
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m streamlit run app.py
```

Open `http://localhost:8501`.

To regenerate all documentation SVGs deterministically:

```powershell
.\.venv\Scripts\python.exe scripts\generate_readme_graphs.py
```

---

## Testing

```powershell
.\.venv\Scripts\python.exe -m pytest -v
```

---

## Future Development Roadmap

- **Cryptographic Core**: Production 256-bit+ prime finite-field Shamir Secret Sharing and AES-256-GCM authenticated encryption.
- **Verifiable Secret Sharing**: Commitment-based share verification to detect corrupted or malicious shares.
- **Authentication & Auditability**: Multi-party custodian authentication, time-bounded unlock ceremonies, and tamper-evident audit logs.
- **Authorized Threshold Resharing**: Securely rotating `(k, n)` parameters without exposing the reconstructed master key in plaintext.

---

## References

- Adi Shamir, *"How to Share a Secret"*, Communications of the ACM, Vol. 22, No. 11 (1979), pp. 612–613.
- NIST SP 800-57 / Cryptographic Key Management Guidelines.
- Streamlit & Plotly Documentation.
