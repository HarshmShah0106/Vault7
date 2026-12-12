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
9. [Detailed 5-of-7 Case Study (Expanded)](#detailed-5-of-7-case-study)
10. [All Other Threshold Scenarios (17 Expandable Configs / 110 Total SVGs)](#all-other-threshold-scenarios)
11. [Lagrange Interpolation](#lagrange-interpolation)
12. [Finite-Field Cryptography](#finite-field-cryptography)
13. [Security Guarantees and Limitations](#security-guarantees-and-limitations)
14. [Fault Tolerance and Redundancy](#fault-tolerance-and-redundancy)
15. [System Architecture](#system-architecture)
16. [Technology Stack](#technology-stack)
17. [Application Screenshots](#application-screenshots)
18. [Project Directory Structure](#project-directory-structure)
19. [Installation and Execution](#installation-and-execution)
20. [Testing](#testing)
21. [Future Development Roadmap](#future-development-roadmap)
22. [References](#references)

---

## What is Vault7?

Vault7 turns abstract threshold cryptography into a visual, verifiable experience. Instead of trusting a single administrator with an entire master key—or splitting a password into fragile text fragments—Vault7 demonstrates how a secret `S` can be encoded into a polynomial of degree at most `k - 1` and distributed across `n` independent key holders so that:

- **Any `k` distinct valid shares** reconstruct the exact secret.
- **Any `k - 1` or fewer shares** leave the secret mathematically undetermined.
- **Up to `n - k` unavailable holders** can be offline without preventing recovery.

---

## Problem Statement

| Approach | Confidentiality Risk | Availability Risk |
|---|---|---|
| **Single Master Key** | One compromised holder leaks the entire secret | One lost key permanently locks the vault |
| **Replicated Copies** | Copying the key across `n` people multiplies attack surface by `n` | High availability, weak security |
| **Naive Text Splitting** | Each piece leaks partial characters of the secret | Losing 1 piece destroys recovery |
| **Shamir `(k, n)` Threshold** | `k - 1` shares reveal **zero** information | Tolerates up to `n - k` lost/offline shares |

---

## Real-World Applications

- **Root Certificate Authority (CA) Key Ceremonies**: Quorum signing for root certificates.
- **Corporate Treasury & Multi-Custodian Governance**: Preventing unilateral fund movement while surviving executive unavailability.
- **Disaster Recovery & Cold-Storage Backups**: Distributing backup decryption keys across geographic regions or legal trustees.
- **Hardware Security Module (HSM) Master Key Recovery**: Splitting HSM initialization secrets among trusted custodians.

---

## Key Features

- **Dynamic `(k, n)` Configuration (`2 <= k <= n <= 100`)**: Instant adjustment of total holders `n`, required threshold `k`, and polynomial degree `k - 1`.
- **Leakage-Free Ambiguity Visualization**: Candidate polynomials are constructed solely from the selected shares and independent intercepts—never leaking the hidden secret through symmetric offsets.
- **Genuine Lagrange Reconstruction**: `vault7_math.py` reconstructs `f(0)` directly from selected coordinates and verifies extra shares for consistency.
- **Exact Finite-Field `GF(p)` Mode**: Discrete modular arithmetic over primes `p > n`, automatically engaged for high-degree configurations (`k > 9`).
- **110 Independent Scenario Graphs**: One dedicated `1200 × 720` SVG per `(k, n, m)` scenario.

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

| Concept | Everyday Intuition | Technical Definition |
|---|---|---|
| **Secret (`S`)** | Master combination to protect | Constant term `S = f(0)` |
| **Key Holder (`K_i`)** | Trusted custodian | Participant assigned unique nonzero `x_i` |
| **Share `(x_i, y_i)`** | One point on a hidden curve | Coordinate pair `y_i = f(x_i)` |
| **Total Holders (`n`)** | Total custodians | Number of distinct nonzero shares |
| **Threshold (`k`)** | Minimum people to unlock | Minimum points to interpolate `f(x)` |
| **Polynomial Degree** | Curve complexity | At most `k - 1` |
| **Finite Field `GF(p)`** | Clock-face arithmetic mod prime `p` | Exact arithmetic over `{0, ..., p - 1}` |

$$
f(x) = S + a_1x + a_2x^2 + \cdots + a_{k-1}x^{k-1}, \qquad S = f(0)
$$

---

## Understanding Polynomial Degrees

| Threshold (`k`) | Maximum Degree (`k - 1`) | Polynomial Type | Coefficients to Determine |
|---:|---:|---|---:|
| `k = 2` | `1` | Linear | `2` (`S, a_1`) |
| `k = 3` | `2` | Quadratic (Parabola) | `3` (`S, a_1, a_2`) |
| `k = 4` | `3` | Cubic | `4` (`S, a_1, a_2, a_3`) |
| `k = 5` | `4` | Quartic | `5` (`S, a_1, a_2, a_3, a_4`) |

![Polynomial Degree Comparison](docs/graphs/polynomial-degrees.svg)

---

## Complete Threshold Configuration Matrix

**Clickable Configuration Index:** [2-of-2](#config-2-of-2) · [2-of-3](#config-2-of-3) · [3-of-3](#config-3-of-3) · [2-of-4](#config-2-of-4) · [3-of-4](#config-3-of-4) · [4-of-4](#config-4-of-4) · [2-of-5](#config-2-of-5) · [3-of-5](#config-3-of-5) · [4-of-5](#config-4-of-5) · [5-of-5](#config-5-of-5) · [2-of-6](#config-2-of-6) · [3-of-6](#config-3-of-6) · [4-of-6](#config-4-of-6) · [5-of-6](#config-5-of-6) · [2-of-7](#config-2-of-7) · [3-of-7](#config-3-of-7) · [4-of-7](#config-4-of-7) · [5-of-7](#config-5-of-7)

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

## Detailed 5-of-7 Case Study

The **5-of-7** configuration (`n = 7`, `k = 5`, max degree `4`, fault tolerance `T = 2`) is Vault7's primary case study and is shown expanded below with **one independent SVG per scenario (Cases 0 through 7)**:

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

<a id="config-5-of-7"></a>

- **Total holders (`n`):** `7` | **Required threshold (`k`):** `5` | **Max degree:** `4` (Quartic) | **Fault tolerance (`T = n - k`):** `2`
- **Synthetic secret:** `S = 7` | **Polynomial:** `f(x) = 7 + 6/5x - 11/20x^2 + 7/50x^3 - 3/200x^4`
- **Example shares:** `K1=(1, 311/40), K2=(2, 202/25), K3=(3, 1643/200), K4=(4, 203/25), K5=(5, 59/8), K6=(6, 26/5), K7=(7, 91/200)`

#### 5-of-7 — Case 0: 0 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 7 |
| Required shares | 5 |
| Selected shares | 0 |
| Maximum polynomial degree | 4 |
| Remaining shares required | 5 |
| Possible holder subsets | 1 |
| Status | Locked |

No share points are available, so infinitely many quartic polynomials (degree ≤ 4) remain compatible with every possible secret.

![5-of-7 — 0 selected shares](docs/graphs/configurations/5-of-7/case-0.svg)

**Observation:** Zero shares provide no information about the secret; 5 distinct valid shares are required.

---

#### 5-of-7 — Case 1: 1 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 7 |
| Required shares | 5 |
| Selected shares | 1 |
| Maximum polynomial degree | 4 |
| Remaining shares required | 4 |
| Possible holder subsets | 7 |
| Status | Locked |

Multiple mathematically valid quartic polynomials (degree ≤ 4) pass through all 1 selected share(s) while intersecting `x = 0` at different heights.

![5-of-7 — 1 selected shares](docs/graphs/configurations/5-of-7/case-1.svg)

**Observation:** 1 valid share(s) do not uniquely determine the secret (4 more required).

---

#### 5-of-7 — Case 2: 2 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 7 |
| Required shares | 5 |
| Selected shares | 2 |
| Maximum polynomial degree | 4 |
| Remaining shares required | 3 |
| Possible holder subsets | 21 |
| Status | Locked |

Multiple mathematically valid quartic polynomials (degree ≤ 4) pass through all 2 selected share(s) while intersecting `x = 0` at different heights.

![5-of-7 — 2 selected shares](docs/graphs/configurations/5-of-7/case-2.svg)

**Observation:** 2 valid share(s) do not uniquely determine the secret (3 more required).

---

#### 5-of-7 — Case 3: 3 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 7 |
| Required shares | 5 |
| Selected shares | 3 |
| Maximum polynomial degree | 4 |
| Remaining shares required | 2 |
| Possible holder subsets | 35 |
| Status | Locked |

Multiple mathematically valid quartic polynomials (degree ≤ 4) pass through all 3 selected share(s) while intersecting `x = 0` at different heights.

![5-of-7 — 3 selected shares](docs/graphs/configurations/5-of-7/case-3.svg)

**Observation:** 3 valid share(s) do not uniquely determine the secret (2 more required).

---

#### 5-of-7 — Case 4: 4 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 7 |
| Required shares | 5 |
| Selected shares | 4 |
| Maximum polynomial degree | 4 |
| Remaining shares required | 1 |
| Possible holder subsets | 35 |
| Status | Locked |

Multiple mathematically valid quartic polynomials (degree ≤ 4) pass through all 4 selected share(s) while intersecting `x = 0` at different heights.

![5-of-7 — 4 selected shares](docs/graphs/configurations/5-of-7/case-4.svg)

**Observation:** 4 valid share(s) do not uniquely determine the secret (1 more required).

---

#### 5-of-7 — Case 5: 5 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 7 |
| Required shares | 5 |
| Selected shares | 5 |
| Maximum polynomial degree | 4 |
| Remaining shares required | 0 |
| Possible holder subsets | 21 |
| Status | Unlocked |

The 5th distinct valid share provides the final independent constraint needed for Lagrange interpolation to lock in the unique quartic polynomial.

![5-of-7 — 5 selected shares](docs/graphs/configurations/5-of-7/case-5.svg)

**Observation:** 5 valid distinct shares uniquely determine the polynomial and recover S = 7.

---

#### 5-of-7 — Case 6: 6 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 7 |
| Required shares | 5 |
| Selected shares | 6 |
| Maximum polynomial degree | 4 |
| Remaining shares required | 0 |
| Possible holder subsets | 7 |
| Status | Unlocked |

The threshold (5) is already satisfied. All 6 shares are checked for consistency against the unique reconstructed quartic polynomial.

![5-of-7 — 6 selected shares](docs/graphs/configurations/5-of-7/case-6.svg)

**Observation:** Threshold already met; 1 additional share(s) provide redundancy and consistency verification.

---

#### 5-of-7 — Case 7: 7 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 7 |
| Required shares | 5 |
| Selected shares | 7 |
| Maximum polynomial degree | 4 |
| Remaining shares required | 0 |
| Possible holder subsets | 1 |
| Status | Unlocked |

The threshold (5) is already satisfied. All 7 shares are checked for consistency against the unique reconstructed quartic polynomial.

![5-of-7 — 7 selected shares](docs/graphs/configurations/5-of-7/case-7.svg)

**Observation:** Threshold already met; 2 additional share(s) provide redundancy and consistency verification.

---


![Holder Combination Distribution n=7](docs/graphs/combination-distribution.svg)

---

## All Other Threshold Scenarios

Expand any of the remaining 17 threshold configurations below to view all **102 additional individual scenario graphs** (combined with the 8 `5-of-7` graphs above = **110 independent scenario SVGs**):

<a id="config-2-of-2"></a>

<details>
<summary><strong>2-of-2</strong> — Linear (max degree 1, fault tolerance T = 0, 3 individual scenarios)</summary>

- **Total holders (`n`):** `2` | **Required threshold (`k`):** `2` | **Max degree:** `1` (Linear) | **Fault tolerance (`T = n - k`):** `0`
- **Synthetic secret:** `S = 7` | **Polynomial:** `f(x) = 7 + 3/2x`
- **Example shares:** `K1=(1, 17/2), K2=(2, 10)`

#### 2-of-2 — Case 0: 0 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 2 |
| Required shares | 2 |
| Selected shares | 0 |
| Maximum polynomial degree | 1 |
| Remaining shares required | 2 |
| Possible holder subsets | 1 |
| Status | Locked |

No share points are available, so infinitely many linear polynomials (degree ≤ 1) remain compatible with every possible secret.

![2-of-2 — 0 selected shares](docs/graphs/configurations/2-of-2/case-0.svg)

**Observation:** Zero shares provide no information about the secret; 2 distinct valid shares are required.

---

#### 2-of-2 — Case 1: 1 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 2 |
| Required shares | 2 |
| Selected shares | 1 |
| Maximum polynomial degree | 1 |
| Remaining shares required | 1 |
| Possible holder subsets | 2 |
| Status | Locked |

Multiple mathematically valid linear polynomials (degree ≤ 1) pass through all 1 selected share(s) while intersecting `x = 0` at different heights.

![2-of-2 — 1 selected shares](docs/graphs/configurations/2-of-2/case-1.svg)

**Observation:** 1 valid share(s) do not uniquely determine the secret (1 more required).

---

#### 2-of-2 — Case 2: 2 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 2 |
| Required shares | 2 |
| Selected shares | 2 |
| Maximum polynomial degree | 1 |
| Remaining shares required | 0 |
| Possible holder subsets | 1 |
| Status | Unlocked |

The 2th distinct valid share provides the final independent constraint needed for Lagrange interpolation to lock in the unique linear polynomial.

![2-of-2 — 2 selected shares](docs/graphs/configurations/2-of-2/case-2.svg)

**Observation:** 2 valid distinct shares uniquely determine the polynomial and recover S = 7.

---

</details>

<a id="config-2-of-3"></a>

<details>
<summary><strong>2-of-3</strong> — Linear (max degree 1, fault tolerance T = 1, 4 individual scenarios)</summary>

- **Total holders (`n`):** `3` | **Required threshold (`k`):** `2` | **Max degree:** `1` (Linear) | **Fault tolerance (`T = n - k`):** `1`
- **Synthetic secret:** `S = 7` | **Polynomial:** `f(x) = 7 + 3/2x`
- **Example shares:** `K1=(1, 17/2), K2=(2, 10), K3=(3, 23/2)`

#### 2-of-3 — Case 0: 0 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 3 |
| Required shares | 2 |
| Selected shares | 0 |
| Maximum polynomial degree | 1 |
| Remaining shares required | 2 |
| Possible holder subsets | 1 |
| Status | Locked |

No share points are available, so infinitely many linear polynomials (degree ≤ 1) remain compatible with every possible secret.

![2-of-3 — 0 selected shares](docs/graphs/configurations/2-of-3/case-0.svg)

**Observation:** Zero shares provide no information about the secret; 2 distinct valid shares are required.

---

#### 2-of-3 — Case 1: 1 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 3 |
| Required shares | 2 |
| Selected shares | 1 |
| Maximum polynomial degree | 1 |
| Remaining shares required | 1 |
| Possible holder subsets | 3 |
| Status | Locked |

Multiple mathematically valid linear polynomials (degree ≤ 1) pass through all 1 selected share(s) while intersecting `x = 0` at different heights.

![2-of-3 — 1 selected shares](docs/graphs/configurations/2-of-3/case-1.svg)

**Observation:** 1 valid share(s) do not uniquely determine the secret (1 more required).

---

#### 2-of-3 — Case 2: 2 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 3 |
| Required shares | 2 |
| Selected shares | 2 |
| Maximum polynomial degree | 1 |
| Remaining shares required | 0 |
| Possible holder subsets | 3 |
| Status | Unlocked |

The 2th distinct valid share provides the final independent constraint needed for Lagrange interpolation to lock in the unique linear polynomial.

![2-of-3 — 2 selected shares](docs/graphs/configurations/2-of-3/case-2.svg)

**Observation:** 2 valid distinct shares uniquely determine the polynomial and recover S = 7.

---

#### 2-of-3 — Case 3: 3 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 3 |
| Required shares | 2 |
| Selected shares | 3 |
| Maximum polynomial degree | 1 |
| Remaining shares required | 0 |
| Possible holder subsets | 1 |
| Status | Unlocked |

The threshold (2) is already satisfied. All 3 shares are checked for consistency against the unique reconstructed linear polynomial.

![2-of-3 — 3 selected shares](docs/graphs/configurations/2-of-3/case-3.svg)

**Observation:** Threshold already met; 1 additional share(s) provide redundancy and consistency verification.

---

</details>

<a id="config-3-of-3"></a>

<details>
<summary><strong>3-of-3</strong> — Quadratic (max degree 2, fault tolerance T = 0, 4 individual scenarios)</summary>

- **Total holders (`n`):** `3` | **Required threshold (`k`):** `3` | **Max degree:** `2` (Quadratic) | **Fault tolerance (`T = n - k`):** `0`
- **Synthetic secret:** `S = 7` | **Polynomial:** `f(x) = 7 - 12/5x + 4/5x^2`
- **Example shares:** `K1=(1, 27/5), K2=(2, 27/5), K3=(3, 7)`

#### 3-of-3 — Case 0: 0 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 3 |
| Required shares | 3 |
| Selected shares | 0 |
| Maximum polynomial degree | 2 |
| Remaining shares required | 3 |
| Possible holder subsets | 1 |
| Status | Locked |

No share points are available, so infinitely many quadratic polynomials (degree ≤ 2) remain compatible with every possible secret.

![3-of-3 — 0 selected shares](docs/graphs/configurations/3-of-3/case-0.svg)

**Observation:** Zero shares provide no information about the secret; 3 distinct valid shares are required.

---

#### 3-of-3 — Case 1: 1 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 3 |
| Required shares | 3 |
| Selected shares | 1 |
| Maximum polynomial degree | 2 |
| Remaining shares required | 2 |
| Possible holder subsets | 3 |
| Status | Locked |

Multiple mathematically valid quadratic polynomials (degree ≤ 2) pass through all 1 selected share(s) while intersecting `x = 0` at different heights.

![3-of-3 — 1 selected shares](docs/graphs/configurations/3-of-3/case-1.svg)

**Observation:** 1 valid share(s) do not uniquely determine the secret (2 more required).

---

#### 3-of-3 — Case 2: 2 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 3 |
| Required shares | 3 |
| Selected shares | 2 |
| Maximum polynomial degree | 2 |
| Remaining shares required | 1 |
| Possible holder subsets | 3 |
| Status | Locked |

Multiple mathematically valid quadratic polynomials (degree ≤ 2) pass through all 2 selected share(s) while intersecting `x = 0` at different heights.

![3-of-3 — 2 selected shares](docs/graphs/configurations/3-of-3/case-2.svg)

**Observation:** 2 valid share(s) do not uniquely determine the secret (1 more required).

---

#### 3-of-3 — Case 3: 3 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 3 |
| Required shares | 3 |
| Selected shares | 3 |
| Maximum polynomial degree | 2 |
| Remaining shares required | 0 |
| Possible holder subsets | 1 |
| Status | Unlocked |

The 3th distinct valid share provides the final independent constraint needed for Lagrange interpolation to lock in the unique quadratic polynomial.

![3-of-3 — 3 selected shares](docs/graphs/configurations/3-of-3/case-3.svg)

**Observation:** 3 valid distinct shares uniquely determine the polynomial and recover S = 7.

---

</details>

<a id="config-2-of-4"></a>

<details>
<summary><strong>2-of-4</strong> — Linear (max degree 1, fault tolerance T = 2, 5 individual scenarios)</summary>

- **Total holders (`n`):** `4` | **Required threshold (`k`):** `2` | **Max degree:** `1` (Linear) | **Fault tolerance (`T = n - k`):** `2`
- **Synthetic secret:** `S = 7` | **Polynomial:** `f(x) = 7 + 3/2x`
- **Example shares:** `K1=(1, 17/2), K2=(2, 10), K3=(3, 23/2), K4=(4, 13)`

#### 2-of-4 — Case 0: 0 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 4 |
| Required shares | 2 |
| Selected shares | 0 |
| Maximum polynomial degree | 1 |
| Remaining shares required | 2 |
| Possible holder subsets | 1 |
| Status | Locked |

No share points are available, so infinitely many linear polynomials (degree ≤ 1) remain compatible with every possible secret.

![2-of-4 — 0 selected shares](docs/graphs/configurations/2-of-4/case-0.svg)

**Observation:** Zero shares provide no information about the secret; 2 distinct valid shares are required.

---

#### 2-of-4 — Case 1: 1 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 4 |
| Required shares | 2 |
| Selected shares | 1 |
| Maximum polynomial degree | 1 |
| Remaining shares required | 1 |
| Possible holder subsets | 4 |
| Status | Locked |

Multiple mathematically valid linear polynomials (degree ≤ 1) pass through all 1 selected share(s) while intersecting `x = 0` at different heights.

![2-of-4 — 1 selected shares](docs/graphs/configurations/2-of-4/case-1.svg)

**Observation:** 1 valid share(s) do not uniquely determine the secret (1 more required).

---

#### 2-of-4 — Case 2: 2 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 4 |
| Required shares | 2 |
| Selected shares | 2 |
| Maximum polynomial degree | 1 |
| Remaining shares required | 0 |
| Possible holder subsets | 6 |
| Status | Unlocked |

The 2th distinct valid share provides the final independent constraint needed for Lagrange interpolation to lock in the unique linear polynomial.

![2-of-4 — 2 selected shares](docs/graphs/configurations/2-of-4/case-2.svg)

**Observation:** 2 valid distinct shares uniquely determine the polynomial and recover S = 7.

---

#### 2-of-4 — Case 3: 3 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 4 |
| Required shares | 2 |
| Selected shares | 3 |
| Maximum polynomial degree | 1 |
| Remaining shares required | 0 |
| Possible holder subsets | 4 |
| Status | Unlocked |

The threshold (2) is already satisfied. All 3 shares are checked for consistency against the unique reconstructed linear polynomial.

![2-of-4 — 3 selected shares](docs/graphs/configurations/2-of-4/case-3.svg)

**Observation:** Threshold already met; 1 additional share(s) provide redundancy and consistency verification.

---

#### 2-of-4 — Case 4: 4 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 4 |
| Required shares | 2 |
| Selected shares | 4 |
| Maximum polynomial degree | 1 |
| Remaining shares required | 0 |
| Possible holder subsets | 1 |
| Status | Unlocked |

The threshold (2) is already satisfied. All 4 shares are checked for consistency against the unique reconstructed linear polynomial.

![2-of-4 — 4 selected shares](docs/graphs/configurations/2-of-4/case-4.svg)

**Observation:** Threshold already met; 2 additional share(s) provide redundancy and consistency verification.

---

</details>

<a id="config-3-of-4"></a>

<details>
<summary><strong>3-of-4</strong> — Quadratic (max degree 2, fault tolerance T = 1, 5 individual scenarios)</summary>

- **Total holders (`n`):** `4` | **Required threshold (`k`):** `3` | **Max degree:** `2` (Quadratic) | **Fault tolerance (`T = n - k`):** `1`
- **Synthetic secret:** `S = 7` | **Polynomial:** `f(x) = 7 - 16/5x + 4/5x^2`
- **Example shares:** `K1=(1, 23/5), K2=(2, 19/5), K3=(3, 23/5), K4=(4, 7)`

#### 3-of-4 — Case 0: 0 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 4 |
| Required shares | 3 |
| Selected shares | 0 |
| Maximum polynomial degree | 2 |
| Remaining shares required | 3 |
| Possible holder subsets | 1 |
| Status | Locked |

No share points are available, so infinitely many quadratic polynomials (degree ≤ 2) remain compatible with every possible secret.

![3-of-4 — 0 selected shares](docs/graphs/configurations/3-of-4/case-0.svg)

**Observation:** Zero shares provide no information about the secret; 3 distinct valid shares are required.

---

#### 3-of-4 — Case 1: 1 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 4 |
| Required shares | 3 |
| Selected shares | 1 |
| Maximum polynomial degree | 2 |
| Remaining shares required | 2 |
| Possible holder subsets | 4 |
| Status | Locked |

Multiple mathematically valid quadratic polynomials (degree ≤ 2) pass through all 1 selected share(s) while intersecting `x = 0` at different heights.

![3-of-4 — 1 selected shares](docs/graphs/configurations/3-of-4/case-1.svg)

**Observation:** 1 valid share(s) do not uniquely determine the secret (2 more required).

---

#### 3-of-4 — Case 2: 2 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 4 |
| Required shares | 3 |
| Selected shares | 2 |
| Maximum polynomial degree | 2 |
| Remaining shares required | 1 |
| Possible holder subsets | 6 |
| Status | Locked |

Multiple mathematically valid quadratic polynomials (degree ≤ 2) pass through all 2 selected share(s) while intersecting `x = 0` at different heights.

![3-of-4 — 2 selected shares](docs/graphs/configurations/3-of-4/case-2.svg)

**Observation:** 2 valid share(s) do not uniquely determine the secret (1 more required).

---

#### 3-of-4 — Case 3: 3 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 4 |
| Required shares | 3 |
| Selected shares | 3 |
| Maximum polynomial degree | 2 |
| Remaining shares required | 0 |
| Possible holder subsets | 4 |
| Status | Unlocked |

The 3th distinct valid share provides the final independent constraint needed for Lagrange interpolation to lock in the unique quadratic polynomial.

![3-of-4 — 3 selected shares](docs/graphs/configurations/3-of-4/case-3.svg)

**Observation:** 3 valid distinct shares uniquely determine the polynomial and recover S = 7.

---

#### 3-of-4 — Case 4: 4 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 4 |
| Required shares | 3 |
| Selected shares | 4 |
| Maximum polynomial degree | 2 |
| Remaining shares required | 0 |
| Possible holder subsets | 1 |
| Status | Unlocked |

The threshold (3) is already satisfied. All 4 shares are checked for consistency against the unique reconstructed quadratic polynomial.

![3-of-4 — 4 selected shares](docs/graphs/configurations/3-of-4/case-4.svg)

**Observation:** Threshold already met; 1 additional share(s) provide redundancy and consistency verification.

---

</details>

<a id="config-4-of-4"></a>

<details>
<summary><strong>4-of-4</strong> — Cubic (max degree 3, fault tolerance T = 0, 5 individual scenarios)</summary>

- **Total holders (`n`):** `4` | **Required threshold (`k`):** `4` | **Max degree:** `3` (Cubic) | **Fault tolerance (`T = n - k`):** `0`
- **Synthetic secret:** `S = 7` | **Polynomial:** `f(x) = 7 - 9/2x + 21/10x^2 - 1/4x^3`
- **Example shares:** `K1=(1, 87/20), K2=(2, 22/5), K3=(3, 113/20), K4=(4, 33/5)`

#### 4-of-4 — Case 0: 0 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 4 |
| Required shares | 4 |
| Selected shares | 0 |
| Maximum polynomial degree | 3 |
| Remaining shares required | 4 |
| Possible holder subsets | 1 |
| Status | Locked |

No share points are available, so infinitely many cubic polynomials (degree ≤ 3) remain compatible with every possible secret.

![4-of-4 — 0 selected shares](docs/graphs/configurations/4-of-4/case-0.svg)

**Observation:** Zero shares provide no information about the secret; 4 distinct valid shares are required.

---

#### 4-of-4 — Case 1: 1 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 4 |
| Required shares | 4 |
| Selected shares | 1 |
| Maximum polynomial degree | 3 |
| Remaining shares required | 3 |
| Possible holder subsets | 4 |
| Status | Locked |

Multiple mathematically valid cubic polynomials (degree ≤ 3) pass through all 1 selected share(s) while intersecting `x = 0` at different heights.

![4-of-4 — 1 selected shares](docs/graphs/configurations/4-of-4/case-1.svg)

**Observation:** 1 valid share(s) do not uniquely determine the secret (3 more required).

---

#### 4-of-4 — Case 2: 2 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 4 |
| Required shares | 4 |
| Selected shares | 2 |
| Maximum polynomial degree | 3 |
| Remaining shares required | 2 |
| Possible holder subsets | 6 |
| Status | Locked |

Multiple mathematically valid cubic polynomials (degree ≤ 3) pass through all 2 selected share(s) while intersecting `x = 0` at different heights.

![4-of-4 — 2 selected shares](docs/graphs/configurations/4-of-4/case-2.svg)

**Observation:** 2 valid share(s) do not uniquely determine the secret (2 more required).

---

#### 4-of-4 — Case 3: 3 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 4 |
| Required shares | 4 |
| Selected shares | 3 |
| Maximum polynomial degree | 3 |
| Remaining shares required | 1 |
| Possible holder subsets | 4 |
| Status | Locked |

Multiple mathematically valid cubic polynomials (degree ≤ 3) pass through all 3 selected share(s) while intersecting `x = 0` at different heights.

![4-of-4 — 3 selected shares](docs/graphs/configurations/4-of-4/case-3.svg)

**Observation:** 3 valid share(s) do not uniquely determine the secret (1 more required).

---

#### 4-of-4 — Case 4: 4 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 4 |
| Required shares | 4 |
| Selected shares | 4 |
| Maximum polynomial degree | 3 |
| Remaining shares required | 0 |
| Possible holder subsets | 1 |
| Status | Unlocked |

The 4th distinct valid share provides the final independent constraint needed for Lagrange interpolation to lock in the unique cubic polynomial.

![4-of-4 — 4 selected shares](docs/graphs/configurations/4-of-4/case-4.svg)

**Observation:** 4 valid distinct shares uniquely determine the polynomial and recover S = 7.

---

</details>

<a id="config-2-of-5"></a>

<details>
<summary><strong>2-of-5</strong> — Linear (max degree 1, fault tolerance T = 3, 6 individual scenarios)</summary>

- **Total holders (`n`):** `5` | **Required threshold (`k`):** `2` | **Max degree:** `1` (Linear) | **Fault tolerance (`T = n - k`):** `3`
- **Synthetic secret:** `S = 7` | **Polynomial:** `f(x) = 7 + 3/2x`
- **Example shares:** `K1=(1, 17/2), K2=(2, 10), K3=(3, 23/2), K4=(4, 13), K5=(5, 29/2)`

#### 2-of-5 — Case 0: 0 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 5 |
| Required shares | 2 |
| Selected shares | 0 |
| Maximum polynomial degree | 1 |
| Remaining shares required | 2 |
| Possible holder subsets | 1 |
| Status | Locked |

No share points are available, so infinitely many linear polynomials (degree ≤ 1) remain compatible with every possible secret.

![2-of-5 — 0 selected shares](docs/graphs/configurations/2-of-5/case-0.svg)

**Observation:** Zero shares provide no information about the secret; 2 distinct valid shares are required.

---

#### 2-of-5 — Case 1: 1 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 5 |
| Required shares | 2 |
| Selected shares | 1 |
| Maximum polynomial degree | 1 |
| Remaining shares required | 1 |
| Possible holder subsets | 5 |
| Status | Locked |

Multiple mathematically valid linear polynomials (degree ≤ 1) pass through all 1 selected share(s) while intersecting `x = 0` at different heights.

![2-of-5 — 1 selected shares](docs/graphs/configurations/2-of-5/case-1.svg)

**Observation:** 1 valid share(s) do not uniquely determine the secret (1 more required).

---

#### 2-of-5 — Case 2: 2 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 5 |
| Required shares | 2 |
| Selected shares | 2 |
| Maximum polynomial degree | 1 |
| Remaining shares required | 0 |
| Possible holder subsets | 10 |
| Status | Unlocked |

The 2th distinct valid share provides the final independent constraint needed for Lagrange interpolation to lock in the unique linear polynomial.

![2-of-5 — 2 selected shares](docs/graphs/configurations/2-of-5/case-2.svg)

**Observation:** 2 valid distinct shares uniquely determine the polynomial and recover S = 7.

---

#### 2-of-5 — Case 3: 3 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 5 |
| Required shares | 2 |
| Selected shares | 3 |
| Maximum polynomial degree | 1 |
| Remaining shares required | 0 |
| Possible holder subsets | 10 |
| Status | Unlocked |

The threshold (2) is already satisfied. All 3 shares are checked for consistency against the unique reconstructed linear polynomial.

![2-of-5 — 3 selected shares](docs/graphs/configurations/2-of-5/case-3.svg)

**Observation:** Threshold already met; 1 additional share(s) provide redundancy and consistency verification.

---

#### 2-of-5 — Case 4: 4 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 5 |
| Required shares | 2 |
| Selected shares | 4 |
| Maximum polynomial degree | 1 |
| Remaining shares required | 0 |
| Possible holder subsets | 5 |
| Status | Unlocked |

The threshold (2) is already satisfied. All 4 shares are checked for consistency against the unique reconstructed linear polynomial.

![2-of-5 — 4 selected shares](docs/graphs/configurations/2-of-5/case-4.svg)

**Observation:** Threshold already met; 2 additional share(s) provide redundancy and consistency verification.

---

#### 2-of-5 — Case 5: 5 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 5 |
| Required shares | 2 |
| Selected shares | 5 |
| Maximum polynomial degree | 1 |
| Remaining shares required | 0 |
| Possible holder subsets | 1 |
| Status | Unlocked |

The threshold (2) is already satisfied. All 5 shares are checked for consistency against the unique reconstructed linear polynomial.

![2-of-5 — 5 selected shares](docs/graphs/configurations/2-of-5/case-5.svg)

**Observation:** Threshold already met; 3 additional share(s) provide redundancy and consistency verification.

---

</details>

<a id="config-3-of-5"></a>

<details>
<summary><strong>3-of-5</strong> — Quadratic (max degree 2, fault tolerance T = 2, 6 individual scenarios)</summary>

- **Total holders (`n`):** `5` | **Required threshold (`k`):** `3` | **Max degree:** `2` (Quadratic) | **Fault tolerance (`T = n - k`):** `2`
- **Synthetic secret:** `S = 7` | **Polynomial:** `f(x) = 7 - 4x + 4/5x^2`
- **Example shares:** `K1=(1, 19/5), K2=(2, 11/5), K3=(3, 11/5), K4=(4, 19/5), K5=(5, 7)`

#### 3-of-5 — Case 0: 0 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 5 |
| Required shares | 3 |
| Selected shares | 0 |
| Maximum polynomial degree | 2 |
| Remaining shares required | 3 |
| Possible holder subsets | 1 |
| Status | Locked |

No share points are available, so infinitely many quadratic polynomials (degree ≤ 2) remain compatible with every possible secret.

![3-of-5 — 0 selected shares](docs/graphs/configurations/3-of-5/case-0.svg)

**Observation:** Zero shares provide no information about the secret; 3 distinct valid shares are required.

---

#### 3-of-5 — Case 1: 1 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 5 |
| Required shares | 3 |
| Selected shares | 1 |
| Maximum polynomial degree | 2 |
| Remaining shares required | 2 |
| Possible holder subsets | 5 |
| Status | Locked |

Multiple mathematically valid quadratic polynomials (degree ≤ 2) pass through all 1 selected share(s) while intersecting `x = 0` at different heights.

![3-of-5 — 1 selected shares](docs/graphs/configurations/3-of-5/case-1.svg)

**Observation:** 1 valid share(s) do not uniquely determine the secret (2 more required).

---

#### 3-of-5 — Case 2: 2 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 5 |
| Required shares | 3 |
| Selected shares | 2 |
| Maximum polynomial degree | 2 |
| Remaining shares required | 1 |
| Possible holder subsets | 10 |
| Status | Locked |

Multiple mathematically valid quadratic polynomials (degree ≤ 2) pass through all 2 selected share(s) while intersecting `x = 0` at different heights.

![3-of-5 — 2 selected shares](docs/graphs/configurations/3-of-5/case-2.svg)

**Observation:** 2 valid share(s) do not uniquely determine the secret (1 more required).

---

#### 3-of-5 — Case 3: 3 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 5 |
| Required shares | 3 |
| Selected shares | 3 |
| Maximum polynomial degree | 2 |
| Remaining shares required | 0 |
| Possible holder subsets | 10 |
| Status | Unlocked |

The 3th distinct valid share provides the final independent constraint needed for Lagrange interpolation to lock in the unique quadratic polynomial.

![3-of-5 — 3 selected shares](docs/graphs/configurations/3-of-5/case-3.svg)

**Observation:** 3 valid distinct shares uniquely determine the polynomial and recover S = 7.

---

#### 3-of-5 — Case 4: 4 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 5 |
| Required shares | 3 |
| Selected shares | 4 |
| Maximum polynomial degree | 2 |
| Remaining shares required | 0 |
| Possible holder subsets | 5 |
| Status | Unlocked |

The threshold (3) is already satisfied. All 4 shares are checked for consistency against the unique reconstructed quadratic polynomial.

![3-of-5 — 4 selected shares](docs/graphs/configurations/3-of-5/case-4.svg)

**Observation:** Threshold already met; 1 additional share(s) provide redundancy and consistency verification.

---

#### 3-of-5 — Case 5: 5 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 5 |
| Required shares | 3 |
| Selected shares | 5 |
| Maximum polynomial degree | 2 |
| Remaining shares required | 0 |
| Possible holder subsets | 1 |
| Status | Unlocked |

The threshold (3) is already satisfied. All 5 shares are checked for consistency against the unique reconstructed quadratic polynomial.

![3-of-5 — 5 selected shares](docs/graphs/configurations/3-of-5/case-5.svg)

**Observation:** Threshold already met; 2 additional share(s) provide redundancy and consistency verification.

---

</details>

<a id="config-4-of-5"></a>

<details>
<summary><strong>4-of-5</strong> — Cubic (max degree 3, fault tolerance T = 1, 6 individual scenarios)</summary>

- **Total holders (`n`):** `5` | **Required threshold (`k`):** `4` | **Max degree:** `3` (Cubic) | **Fault tolerance (`T = n - k`):** `1`
- **Synthetic secret:** `S = 7` | **Polynomial:** `f(x) = 7 - 9/2x + 21/10x^2 - 1/4x^3`
- **Example shares:** `K1=(1, 87/20), K2=(2, 22/5), K3=(3, 113/20), K4=(4, 33/5), K5=(5, 23/4)`

#### 4-of-5 — Case 0: 0 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 5 |
| Required shares | 4 |
| Selected shares | 0 |
| Maximum polynomial degree | 3 |
| Remaining shares required | 4 |
| Possible holder subsets | 1 |
| Status | Locked |

No share points are available, so infinitely many cubic polynomials (degree ≤ 3) remain compatible with every possible secret.

![4-of-5 — 0 selected shares](docs/graphs/configurations/4-of-5/case-0.svg)

**Observation:** Zero shares provide no information about the secret; 4 distinct valid shares are required.

---

#### 4-of-5 — Case 1: 1 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 5 |
| Required shares | 4 |
| Selected shares | 1 |
| Maximum polynomial degree | 3 |
| Remaining shares required | 3 |
| Possible holder subsets | 5 |
| Status | Locked |

Multiple mathematically valid cubic polynomials (degree ≤ 3) pass through all 1 selected share(s) while intersecting `x = 0` at different heights.

![4-of-5 — 1 selected shares](docs/graphs/configurations/4-of-5/case-1.svg)

**Observation:** 1 valid share(s) do not uniquely determine the secret (3 more required).

---

#### 4-of-5 — Case 2: 2 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 5 |
| Required shares | 4 |
| Selected shares | 2 |
| Maximum polynomial degree | 3 |
| Remaining shares required | 2 |
| Possible holder subsets | 10 |
| Status | Locked |

Multiple mathematically valid cubic polynomials (degree ≤ 3) pass through all 2 selected share(s) while intersecting `x = 0` at different heights.

![4-of-5 — 2 selected shares](docs/graphs/configurations/4-of-5/case-2.svg)

**Observation:** 2 valid share(s) do not uniquely determine the secret (2 more required).

---

#### 4-of-5 — Case 3: 3 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 5 |
| Required shares | 4 |
| Selected shares | 3 |
| Maximum polynomial degree | 3 |
| Remaining shares required | 1 |
| Possible holder subsets | 10 |
| Status | Locked |

Multiple mathematically valid cubic polynomials (degree ≤ 3) pass through all 3 selected share(s) while intersecting `x = 0` at different heights.

![4-of-5 — 3 selected shares](docs/graphs/configurations/4-of-5/case-3.svg)

**Observation:** 3 valid share(s) do not uniquely determine the secret (1 more required).

---

#### 4-of-5 — Case 4: 4 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 5 |
| Required shares | 4 |
| Selected shares | 4 |
| Maximum polynomial degree | 3 |
| Remaining shares required | 0 |
| Possible holder subsets | 5 |
| Status | Unlocked |

The 4th distinct valid share provides the final independent constraint needed for Lagrange interpolation to lock in the unique cubic polynomial.

![4-of-5 — 4 selected shares](docs/graphs/configurations/4-of-5/case-4.svg)

**Observation:** 4 valid distinct shares uniquely determine the polynomial and recover S = 7.

---

#### 4-of-5 — Case 5: 5 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 5 |
| Required shares | 4 |
| Selected shares | 5 |
| Maximum polynomial degree | 3 |
| Remaining shares required | 0 |
| Possible holder subsets | 1 |
| Status | Unlocked |

The threshold (4) is already satisfied. All 5 shares are checked for consistency against the unique reconstructed cubic polynomial.

![4-of-5 — 5 selected shares](docs/graphs/configurations/4-of-5/case-5.svg)

**Observation:** Threshold already met; 1 additional share(s) provide redundancy and consistency verification.

---

</details>

<a id="config-5-of-5"></a>

<details>
<summary><strong>5-of-5</strong> — Quartic (max degree 4, fault tolerance T = 0, 6 individual scenarios)</summary>

- **Total holders (`n`):** `5` | **Required threshold (`k`):** `5` | **Max degree:** `4` (Quartic) | **Fault tolerance (`T = n - k`):** `0`
- **Synthetic secret:** `S = 7` | **Polynomial:** `f(x) = 7 + 6/5x - 11/20x^2 + 7/50x^3 - 3/200x^4`
- **Example shares:** `K1=(1, 311/40), K2=(2, 202/25), K3=(3, 1643/200), K4=(4, 203/25), K5=(5, 59/8)`

#### 5-of-5 — Case 0: 0 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 5 |
| Required shares | 5 |
| Selected shares | 0 |
| Maximum polynomial degree | 4 |
| Remaining shares required | 5 |
| Possible holder subsets | 1 |
| Status | Locked |

No share points are available, so infinitely many quartic polynomials (degree ≤ 4) remain compatible with every possible secret.

![5-of-5 — 0 selected shares](docs/graphs/configurations/5-of-5/case-0.svg)

**Observation:** Zero shares provide no information about the secret; 5 distinct valid shares are required.

---

#### 5-of-5 — Case 1: 1 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 5 |
| Required shares | 5 |
| Selected shares | 1 |
| Maximum polynomial degree | 4 |
| Remaining shares required | 4 |
| Possible holder subsets | 5 |
| Status | Locked |

Multiple mathematically valid quartic polynomials (degree ≤ 4) pass through all 1 selected share(s) while intersecting `x = 0` at different heights.

![5-of-5 — 1 selected shares](docs/graphs/configurations/5-of-5/case-1.svg)

**Observation:** 1 valid share(s) do not uniquely determine the secret (4 more required).

---

#### 5-of-5 — Case 2: 2 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 5 |
| Required shares | 5 |
| Selected shares | 2 |
| Maximum polynomial degree | 4 |
| Remaining shares required | 3 |
| Possible holder subsets | 10 |
| Status | Locked |

Multiple mathematically valid quartic polynomials (degree ≤ 4) pass through all 2 selected share(s) while intersecting `x = 0` at different heights.

![5-of-5 — 2 selected shares](docs/graphs/configurations/5-of-5/case-2.svg)

**Observation:** 2 valid share(s) do not uniquely determine the secret (3 more required).

---

#### 5-of-5 — Case 3: 3 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 5 |
| Required shares | 5 |
| Selected shares | 3 |
| Maximum polynomial degree | 4 |
| Remaining shares required | 2 |
| Possible holder subsets | 10 |
| Status | Locked |

Multiple mathematically valid quartic polynomials (degree ≤ 4) pass through all 3 selected share(s) while intersecting `x = 0` at different heights.

![5-of-5 — 3 selected shares](docs/graphs/configurations/5-of-5/case-3.svg)

**Observation:** 3 valid share(s) do not uniquely determine the secret (2 more required).

---

#### 5-of-5 — Case 4: 4 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 5 |
| Required shares | 5 |
| Selected shares | 4 |
| Maximum polynomial degree | 4 |
| Remaining shares required | 1 |
| Possible holder subsets | 5 |
| Status | Locked |

Multiple mathematically valid quartic polynomials (degree ≤ 4) pass through all 4 selected share(s) while intersecting `x = 0` at different heights.

![5-of-5 — 4 selected shares](docs/graphs/configurations/5-of-5/case-4.svg)

**Observation:** 4 valid share(s) do not uniquely determine the secret (1 more required).

---

#### 5-of-5 — Case 5: 5 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 5 |
| Required shares | 5 |
| Selected shares | 5 |
| Maximum polynomial degree | 4 |
| Remaining shares required | 0 |
| Possible holder subsets | 1 |
| Status | Unlocked |

The 5th distinct valid share provides the final independent constraint needed for Lagrange interpolation to lock in the unique quartic polynomial.

![5-of-5 — 5 selected shares](docs/graphs/configurations/5-of-5/case-5.svg)

**Observation:** 5 valid distinct shares uniquely determine the polynomial and recover S = 7.

---

</details>

<a id="config-2-of-6"></a>

<details>
<summary><strong>2-of-6</strong> — Linear (max degree 1, fault tolerance T = 4, 7 individual scenarios)</summary>

- **Total holders (`n`):** `6` | **Required threshold (`k`):** `2` | **Max degree:** `1` (Linear) | **Fault tolerance (`T = n - k`):** `4`
- **Synthetic secret:** `S = 7` | **Polynomial:** `f(x) = 7 + 3/2x`
- **Example shares:** `K1=(1, 17/2), K2=(2, 10), K3=(3, 23/2), K4=(4, 13), K5=(5, 29/2), K6=(6, 16)`

#### 2-of-6 — Case 0: 0 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 6 |
| Required shares | 2 |
| Selected shares | 0 |
| Maximum polynomial degree | 1 |
| Remaining shares required | 2 |
| Possible holder subsets | 1 |
| Status | Locked |

No share points are available, so infinitely many linear polynomials (degree ≤ 1) remain compatible with every possible secret.

![2-of-6 — 0 selected shares](docs/graphs/configurations/2-of-6/case-0.svg)

**Observation:** Zero shares provide no information about the secret; 2 distinct valid shares are required.

---

#### 2-of-6 — Case 1: 1 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 6 |
| Required shares | 2 |
| Selected shares | 1 |
| Maximum polynomial degree | 1 |
| Remaining shares required | 1 |
| Possible holder subsets | 6 |
| Status | Locked |

Multiple mathematically valid linear polynomials (degree ≤ 1) pass through all 1 selected share(s) while intersecting `x = 0` at different heights.

![2-of-6 — 1 selected shares](docs/graphs/configurations/2-of-6/case-1.svg)

**Observation:** 1 valid share(s) do not uniquely determine the secret (1 more required).

---

#### 2-of-6 — Case 2: 2 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 6 |
| Required shares | 2 |
| Selected shares | 2 |
| Maximum polynomial degree | 1 |
| Remaining shares required | 0 |
| Possible holder subsets | 15 |
| Status | Unlocked |

The 2th distinct valid share provides the final independent constraint needed for Lagrange interpolation to lock in the unique linear polynomial.

![2-of-6 — 2 selected shares](docs/graphs/configurations/2-of-6/case-2.svg)

**Observation:** 2 valid distinct shares uniquely determine the polynomial and recover S = 7.

---

#### 2-of-6 — Case 3: 3 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 6 |
| Required shares | 2 |
| Selected shares | 3 |
| Maximum polynomial degree | 1 |
| Remaining shares required | 0 |
| Possible holder subsets | 20 |
| Status | Unlocked |

The threshold (2) is already satisfied. All 3 shares are checked for consistency against the unique reconstructed linear polynomial.

![2-of-6 — 3 selected shares](docs/graphs/configurations/2-of-6/case-3.svg)

**Observation:** Threshold already met; 1 additional share(s) provide redundancy and consistency verification.

---

#### 2-of-6 — Case 4: 4 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 6 |
| Required shares | 2 |
| Selected shares | 4 |
| Maximum polynomial degree | 1 |
| Remaining shares required | 0 |
| Possible holder subsets | 15 |
| Status | Unlocked |

The threshold (2) is already satisfied. All 4 shares are checked for consistency against the unique reconstructed linear polynomial.

![2-of-6 — 4 selected shares](docs/graphs/configurations/2-of-6/case-4.svg)

**Observation:** Threshold already met; 2 additional share(s) provide redundancy and consistency verification.

---

#### 2-of-6 — Case 5: 5 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 6 |
| Required shares | 2 |
| Selected shares | 5 |
| Maximum polynomial degree | 1 |
| Remaining shares required | 0 |
| Possible holder subsets | 6 |
| Status | Unlocked |

The threshold (2) is already satisfied. All 5 shares are checked for consistency against the unique reconstructed linear polynomial.

![2-of-6 — 5 selected shares](docs/graphs/configurations/2-of-6/case-5.svg)

**Observation:** Threshold already met; 3 additional share(s) provide redundancy and consistency verification.

---

#### 2-of-6 — Case 6: 6 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 6 |
| Required shares | 2 |
| Selected shares | 6 |
| Maximum polynomial degree | 1 |
| Remaining shares required | 0 |
| Possible holder subsets | 1 |
| Status | Unlocked |

The threshold (2) is already satisfied. All 6 shares are checked for consistency against the unique reconstructed linear polynomial.

![2-of-6 — 6 selected shares](docs/graphs/configurations/2-of-6/case-6.svg)

**Observation:** Threshold already met; 4 additional share(s) provide redundancy and consistency verification.

---

</details>

<a id="config-3-of-6"></a>

<details>
<summary><strong>3-of-6</strong> — Quadratic (max degree 2, fault tolerance T = 3, 7 individual scenarios)</summary>

- **Total holders (`n`):** `6` | **Required threshold (`k`):** `3` | **Max degree:** `2` (Quadratic) | **Fault tolerance (`T = n - k`):** `3`
- **Synthetic secret:** `S = 7` | **Polynomial:** `f(x) = 7 - 24/5x + 4/5x^2`
- **Example shares:** `K1=(1, 3), K2=(2, 3/5), K3=(3, -1/5), K4=(4, 3/5), K5=(5, 3), K6=(6, 7)`

#### 3-of-6 — Case 0: 0 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 6 |
| Required shares | 3 |
| Selected shares | 0 |
| Maximum polynomial degree | 2 |
| Remaining shares required | 3 |
| Possible holder subsets | 1 |
| Status | Locked |

No share points are available, so infinitely many quadratic polynomials (degree ≤ 2) remain compatible with every possible secret.

![3-of-6 — 0 selected shares](docs/graphs/configurations/3-of-6/case-0.svg)

**Observation:** Zero shares provide no information about the secret; 3 distinct valid shares are required.

---

#### 3-of-6 — Case 1: 1 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 6 |
| Required shares | 3 |
| Selected shares | 1 |
| Maximum polynomial degree | 2 |
| Remaining shares required | 2 |
| Possible holder subsets | 6 |
| Status | Locked |

Multiple mathematically valid quadratic polynomials (degree ≤ 2) pass through all 1 selected share(s) while intersecting `x = 0` at different heights.

![3-of-6 — 1 selected shares](docs/graphs/configurations/3-of-6/case-1.svg)

**Observation:** 1 valid share(s) do not uniquely determine the secret (2 more required).

---

#### 3-of-6 — Case 2: 2 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 6 |
| Required shares | 3 |
| Selected shares | 2 |
| Maximum polynomial degree | 2 |
| Remaining shares required | 1 |
| Possible holder subsets | 15 |
| Status | Locked |

Multiple mathematically valid quadratic polynomials (degree ≤ 2) pass through all 2 selected share(s) while intersecting `x = 0` at different heights.

![3-of-6 — 2 selected shares](docs/graphs/configurations/3-of-6/case-2.svg)

**Observation:** 2 valid share(s) do not uniquely determine the secret (1 more required).

---

#### 3-of-6 — Case 3: 3 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 6 |
| Required shares | 3 |
| Selected shares | 3 |
| Maximum polynomial degree | 2 |
| Remaining shares required | 0 |
| Possible holder subsets | 20 |
| Status | Unlocked |

The 3th distinct valid share provides the final independent constraint needed for Lagrange interpolation to lock in the unique quadratic polynomial.

![3-of-6 — 3 selected shares](docs/graphs/configurations/3-of-6/case-3.svg)

**Observation:** 3 valid distinct shares uniquely determine the polynomial and recover S = 7.

---

#### 3-of-6 — Case 4: 4 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 6 |
| Required shares | 3 |
| Selected shares | 4 |
| Maximum polynomial degree | 2 |
| Remaining shares required | 0 |
| Possible holder subsets | 15 |
| Status | Unlocked |

The threshold (3) is already satisfied. All 4 shares are checked for consistency against the unique reconstructed quadratic polynomial.

![3-of-6 — 4 selected shares](docs/graphs/configurations/3-of-6/case-4.svg)

**Observation:** Threshold already met; 1 additional share(s) provide redundancy and consistency verification.

---

#### 3-of-6 — Case 5: 5 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 6 |
| Required shares | 3 |
| Selected shares | 5 |
| Maximum polynomial degree | 2 |
| Remaining shares required | 0 |
| Possible holder subsets | 6 |
| Status | Unlocked |

The threshold (3) is already satisfied. All 5 shares are checked for consistency against the unique reconstructed quadratic polynomial.

![3-of-6 — 5 selected shares](docs/graphs/configurations/3-of-6/case-5.svg)

**Observation:** Threshold already met; 2 additional share(s) provide redundancy and consistency verification.

---

#### 3-of-6 — Case 6: 6 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 6 |
| Required shares | 3 |
| Selected shares | 6 |
| Maximum polynomial degree | 2 |
| Remaining shares required | 0 |
| Possible holder subsets | 1 |
| Status | Unlocked |

The threshold (3) is already satisfied. All 6 shares are checked for consistency against the unique reconstructed quadratic polynomial.

![3-of-6 — 6 selected shares](docs/graphs/configurations/3-of-6/case-6.svg)

**Observation:** Threshold already met; 3 additional share(s) provide redundancy and consistency verification.

---

</details>

<a id="config-4-of-6"></a>

<details>
<summary><strong>4-of-6</strong> — Cubic (max degree 3, fault tolerance T = 2, 7 individual scenarios)</summary>

- **Total holders (`n`):** `6` | **Required threshold (`k`):** `4` | **Max degree:** `3` (Cubic) | **Fault tolerance (`T = n - k`):** `2`
- **Synthetic secret:** `S = 7` | **Polynomial:** `f(x) = 7 - 9/2x + 21/10x^2 - 1/4x^3`
- **Example shares:** `K1=(1, 87/20), K2=(2, 22/5), K3=(3, 113/20), K4=(4, 33/5), K5=(5, 23/4), K6=(6, 8/5)`

#### 4-of-6 — Case 0: 0 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 6 |
| Required shares | 4 |
| Selected shares | 0 |
| Maximum polynomial degree | 3 |
| Remaining shares required | 4 |
| Possible holder subsets | 1 |
| Status | Locked |

No share points are available, so infinitely many cubic polynomials (degree ≤ 3) remain compatible with every possible secret.

![4-of-6 — 0 selected shares](docs/graphs/configurations/4-of-6/case-0.svg)

**Observation:** Zero shares provide no information about the secret; 4 distinct valid shares are required.

---

#### 4-of-6 — Case 1: 1 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 6 |
| Required shares | 4 |
| Selected shares | 1 |
| Maximum polynomial degree | 3 |
| Remaining shares required | 3 |
| Possible holder subsets | 6 |
| Status | Locked |

Multiple mathematically valid cubic polynomials (degree ≤ 3) pass through all 1 selected share(s) while intersecting `x = 0` at different heights.

![4-of-6 — 1 selected shares](docs/graphs/configurations/4-of-6/case-1.svg)

**Observation:** 1 valid share(s) do not uniquely determine the secret (3 more required).

---

#### 4-of-6 — Case 2: 2 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 6 |
| Required shares | 4 |
| Selected shares | 2 |
| Maximum polynomial degree | 3 |
| Remaining shares required | 2 |
| Possible holder subsets | 15 |
| Status | Locked |

Multiple mathematically valid cubic polynomials (degree ≤ 3) pass through all 2 selected share(s) while intersecting `x = 0` at different heights.

![4-of-6 — 2 selected shares](docs/graphs/configurations/4-of-6/case-2.svg)

**Observation:** 2 valid share(s) do not uniquely determine the secret (2 more required).

---

#### 4-of-6 — Case 3: 3 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 6 |
| Required shares | 4 |
| Selected shares | 3 |
| Maximum polynomial degree | 3 |
| Remaining shares required | 1 |
| Possible holder subsets | 20 |
| Status | Locked |

Multiple mathematically valid cubic polynomials (degree ≤ 3) pass through all 3 selected share(s) while intersecting `x = 0` at different heights.

![4-of-6 — 3 selected shares](docs/graphs/configurations/4-of-6/case-3.svg)

**Observation:** 3 valid share(s) do not uniquely determine the secret (1 more required).

---

#### 4-of-6 — Case 4: 4 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 6 |
| Required shares | 4 |
| Selected shares | 4 |
| Maximum polynomial degree | 3 |
| Remaining shares required | 0 |
| Possible holder subsets | 15 |
| Status | Unlocked |

The 4th distinct valid share provides the final independent constraint needed for Lagrange interpolation to lock in the unique cubic polynomial.

![4-of-6 — 4 selected shares](docs/graphs/configurations/4-of-6/case-4.svg)

**Observation:** 4 valid distinct shares uniquely determine the polynomial and recover S = 7.

---

#### 4-of-6 — Case 5: 5 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 6 |
| Required shares | 4 |
| Selected shares | 5 |
| Maximum polynomial degree | 3 |
| Remaining shares required | 0 |
| Possible holder subsets | 6 |
| Status | Unlocked |

The threshold (4) is already satisfied. All 5 shares are checked for consistency against the unique reconstructed cubic polynomial.

![4-of-6 — 5 selected shares](docs/graphs/configurations/4-of-6/case-5.svg)

**Observation:** Threshold already met; 1 additional share(s) provide redundancy and consistency verification.

---

#### 4-of-6 — Case 6: 6 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 6 |
| Required shares | 4 |
| Selected shares | 6 |
| Maximum polynomial degree | 3 |
| Remaining shares required | 0 |
| Possible holder subsets | 1 |
| Status | Unlocked |

The threshold (4) is already satisfied. All 6 shares are checked for consistency against the unique reconstructed cubic polynomial.

![4-of-6 — 6 selected shares](docs/graphs/configurations/4-of-6/case-6.svg)

**Observation:** Threshold already met; 2 additional share(s) provide redundancy and consistency verification.

---

</details>

<a id="config-5-of-6"></a>

<details>
<summary><strong>5-of-6</strong> — Quartic (max degree 4, fault tolerance T = 1, 7 individual scenarios)</summary>

- **Total holders (`n`):** `6` | **Required threshold (`k`):** `5` | **Max degree:** `4` (Quartic) | **Fault tolerance (`T = n - k`):** `1`
- **Synthetic secret:** `S = 7` | **Polynomial:** `f(x) = 7 + 6/5x - 11/20x^2 + 7/50x^3 - 3/200x^4`
- **Example shares:** `K1=(1, 311/40), K2=(2, 202/25), K3=(3, 1643/200), K4=(4, 203/25), K5=(5, 59/8), K6=(6, 26/5)`

#### 5-of-6 — Case 0: 0 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 6 |
| Required shares | 5 |
| Selected shares | 0 |
| Maximum polynomial degree | 4 |
| Remaining shares required | 5 |
| Possible holder subsets | 1 |
| Status | Locked |

No share points are available, so infinitely many quartic polynomials (degree ≤ 4) remain compatible with every possible secret.

![5-of-6 — 0 selected shares](docs/graphs/configurations/5-of-6/case-0.svg)

**Observation:** Zero shares provide no information about the secret; 5 distinct valid shares are required.

---

#### 5-of-6 — Case 1: 1 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 6 |
| Required shares | 5 |
| Selected shares | 1 |
| Maximum polynomial degree | 4 |
| Remaining shares required | 4 |
| Possible holder subsets | 6 |
| Status | Locked |

Multiple mathematically valid quartic polynomials (degree ≤ 4) pass through all 1 selected share(s) while intersecting `x = 0` at different heights.

![5-of-6 — 1 selected shares](docs/graphs/configurations/5-of-6/case-1.svg)

**Observation:** 1 valid share(s) do not uniquely determine the secret (4 more required).

---

#### 5-of-6 — Case 2: 2 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 6 |
| Required shares | 5 |
| Selected shares | 2 |
| Maximum polynomial degree | 4 |
| Remaining shares required | 3 |
| Possible holder subsets | 15 |
| Status | Locked |

Multiple mathematically valid quartic polynomials (degree ≤ 4) pass through all 2 selected share(s) while intersecting `x = 0` at different heights.

![5-of-6 — 2 selected shares](docs/graphs/configurations/5-of-6/case-2.svg)

**Observation:** 2 valid share(s) do not uniquely determine the secret (3 more required).

---

#### 5-of-6 — Case 3: 3 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 6 |
| Required shares | 5 |
| Selected shares | 3 |
| Maximum polynomial degree | 4 |
| Remaining shares required | 2 |
| Possible holder subsets | 20 |
| Status | Locked |

Multiple mathematically valid quartic polynomials (degree ≤ 4) pass through all 3 selected share(s) while intersecting `x = 0` at different heights.

![5-of-6 — 3 selected shares](docs/graphs/configurations/5-of-6/case-3.svg)

**Observation:** 3 valid share(s) do not uniquely determine the secret (2 more required).

---

#### 5-of-6 — Case 4: 4 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 6 |
| Required shares | 5 |
| Selected shares | 4 |
| Maximum polynomial degree | 4 |
| Remaining shares required | 1 |
| Possible holder subsets | 15 |
| Status | Locked |

Multiple mathematically valid quartic polynomials (degree ≤ 4) pass through all 4 selected share(s) while intersecting `x = 0` at different heights.

![5-of-6 — 4 selected shares](docs/graphs/configurations/5-of-6/case-4.svg)

**Observation:** 4 valid share(s) do not uniquely determine the secret (1 more required).

---

#### 5-of-6 — Case 5: 5 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 6 |
| Required shares | 5 |
| Selected shares | 5 |
| Maximum polynomial degree | 4 |
| Remaining shares required | 0 |
| Possible holder subsets | 6 |
| Status | Unlocked |

The 5th distinct valid share provides the final independent constraint needed for Lagrange interpolation to lock in the unique quartic polynomial.

![5-of-6 — 5 selected shares](docs/graphs/configurations/5-of-6/case-5.svg)

**Observation:** 5 valid distinct shares uniquely determine the polynomial and recover S = 7.

---

#### 5-of-6 — Case 6: 6 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 6 |
| Required shares | 5 |
| Selected shares | 6 |
| Maximum polynomial degree | 4 |
| Remaining shares required | 0 |
| Possible holder subsets | 1 |
| Status | Unlocked |

The threshold (5) is already satisfied. All 6 shares are checked for consistency against the unique reconstructed quartic polynomial.

![5-of-6 — 6 selected shares](docs/graphs/configurations/5-of-6/case-6.svg)

**Observation:** Threshold already met; 1 additional share(s) provide redundancy and consistency verification.

---

</details>

<a id="config-2-of-7"></a>

<details>
<summary><strong>2-of-7</strong> — Linear (max degree 1, fault tolerance T = 5, 8 individual scenarios)</summary>

- **Total holders (`n`):** `7` | **Required threshold (`k`):** `2` | **Max degree:** `1` (Linear) | **Fault tolerance (`T = n - k`):** `5`
- **Synthetic secret:** `S = 7` | **Polynomial:** `f(x) = 7 + 3/2x`
- **Example shares:** `K1=(1, 17/2), K2=(2, 10), K3=(3, 23/2), K4=(4, 13), K5=(5, 29/2), K6=(6, 16), K7=(7, 35/2)`

#### 2-of-7 — Case 0: 0 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 7 |
| Required shares | 2 |
| Selected shares | 0 |
| Maximum polynomial degree | 1 |
| Remaining shares required | 2 |
| Possible holder subsets | 1 |
| Status | Locked |

No share points are available, so infinitely many linear polynomials (degree ≤ 1) remain compatible with every possible secret.

![2-of-7 — 0 selected shares](docs/graphs/configurations/2-of-7/case-0.svg)

**Observation:** Zero shares provide no information about the secret; 2 distinct valid shares are required.

---

#### 2-of-7 — Case 1: 1 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 7 |
| Required shares | 2 |
| Selected shares | 1 |
| Maximum polynomial degree | 1 |
| Remaining shares required | 1 |
| Possible holder subsets | 7 |
| Status | Locked |

Multiple mathematically valid linear polynomials (degree ≤ 1) pass through all 1 selected share(s) while intersecting `x = 0` at different heights.

![2-of-7 — 1 selected shares](docs/graphs/configurations/2-of-7/case-1.svg)

**Observation:** 1 valid share(s) do not uniquely determine the secret (1 more required).

---

#### 2-of-7 — Case 2: 2 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 7 |
| Required shares | 2 |
| Selected shares | 2 |
| Maximum polynomial degree | 1 |
| Remaining shares required | 0 |
| Possible holder subsets | 21 |
| Status | Unlocked |

The 2th distinct valid share provides the final independent constraint needed for Lagrange interpolation to lock in the unique linear polynomial.

![2-of-7 — 2 selected shares](docs/graphs/configurations/2-of-7/case-2.svg)

**Observation:** 2 valid distinct shares uniquely determine the polynomial and recover S = 7.

---

#### 2-of-7 — Case 3: 3 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 7 |
| Required shares | 2 |
| Selected shares | 3 |
| Maximum polynomial degree | 1 |
| Remaining shares required | 0 |
| Possible holder subsets | 35 |
| Status | Unlocked |

The threshold (2) is already satisfied. All 3 shares are checked for consistency against the unique reconstructed linear polynomial.

![2-of-7 — 3 selected shares](docs/graphs/configurations/2-of-7/case-3.svg)

**Observation:** Threshold already met; 1 additional share(s) provide redundancy and consistency verification.

---

#### 2-of-7 — Case 4: 4 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 7 |
| Required shares | 2 |
| Selected shares | 4 |
| Maximum polynomial degree | 1 |
| Remaining shares required | 0 |
| Possible holder subsets | 35 |
| Status | Unlocked |

The threshold (2) is already satisfied. All 4 shares are checked for consistency against the unique reconstructed linear polynomial.

![2-of-7 — 4 selected shares](docs/graphs/configurations/2-of-7/case-4.svg)

**Observation:** Threshold already met; 2 additional share(s) provide redundancy and consistency verification.

---

#### 2-of-7 — Case 5: 5 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 7 |
| Required shares | 2 |
| Selected shares | 5 |
| Maximum polynomial degree | 1 |
| Remaining shares required | 0 |
| Possible holder subsets | 21 |
| Status | Unlocked |

The threshold (2) is already satisfied. All 5 shares are checked for consistency against the unique reconstructed linear polynomial.

![2-of-7 — 5 selected shares](docs/graphs/configurations/2-of-7/case-5.svg)

**Observation:** Threshold already met; 3 additional share(s) provide redundancy and consistency verification.

---

#### 2-of-7 — Case 6: 6 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 7 |
| Required shares | 2 |
| Selected shares | 6 |
| Maximum polynomial degree | 1 |
| Remaining shares required | 0 |
| Possible holder subsets | 7 |
| Status | Unlocked |

The threshold (2) is already satisfied. All 6 shares are checked for consistency against the unique reconstructed linear polynomial.

![2-of-7 — 6 selected shares](docs/graphs/configurations/2-of-7/case-6.svg)

**Observation:** Threshold already met; 4 additional share(s) provide redundancy and consistency verification.

---

#### 2-of-7 — Case 7: 7 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 7 |
| Required shares | 2 |
| Selected shares | 7 |
| Maximum polynomial degree | 1 |
| Remaining shares required | 0 |
| Possible holder subsets | 1 |
| Status | Unlocked |

The threshold (2) is already satisfied. All 7 shares are checked for consistency against the unique reconstructed linear polynomial.

![2-of-7 — 7 selected shares](docs/graphs/configurations/2-of-7/case-7.svg)

**Observation:** Threshold already met; 5 additional share(s) provide redundancy and consistency verification.

---

</details>

<a id="config-3-of-7"></a>

<details>
<summary><strong>3-of-7</strong> — Quadratic (max degree 2, fault tolerance T = 4, 8 individual scenarios)</summary>

- **Total holders (`n`):** `7` | **Required threshold (`k`):** `3` | **Max degree:** `2` (Quadratic) | **Fault tolerance (`T = n - k`):** `4`
- **Synthetic secret:** `S = 7` | **Polynomial:** `f(x) = 7 - 24/5x + 4/5x^2`
- **Example shares:** `K1=(1, 3), K2=(2, 3/5), K3=(3, -1/5), K4=(4, 3/5), K5=(5, 3), K6=(6, 7), K7=(7, 63/5)`

#### 3-of-7 — Case 0: 0 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 7 |
| Required shares | 3 |
| Selected shares | 0 |
| Maximum polynomial degree | 2 |
| Remaining shares required | 3 |
| Possible holder subsets | 1 |
| Status | Locked |

No share points are available, so infinitely many quadratic polynomials (degree ≤ 2) remain compatible with every possible secret.

![3-of-7 — 0 selected shares](docs/graphs/configurations/3-of-7/case-0.svg)

**Observation:** Zero shares provide no information about the secret; 3 distinct valid shares are required.

---

#### 3-of-7 — Case 1: 1 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 7 |
| Required shares | 3 |
| Selected shares | 1 |
| Maximum polynomial degree | 2 |
| Remaining shares required | 2 |
| Possible holder subsets | 7 |
| Status | Locked |

Multiple mathematically valid quadratic polynomials (degree ≤ 2) pass through all 1 selected share(s) while intersecting `x = 0` at different heights.

![3-of-7 — 1 selected shares](docs/graphs/configurations/3-of-7/case-1.svg)

**Observation:** 1 valid share(s) do not uniquely determine the secret (2 more required).

---

#### 3-of-7 — Case 2: 2 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 7 |
| Required shares | 3 |
| Selected shares | 2 |
| Maximum polynomial degree | 2 |
| Remaining shares required | 1 |
| Possible holder subsets | 21 |
| Status | Locked |

Multiple mathematically valid quadratic polynomials (degree ≤ 2) pass through all 2 selected share(s) while intersecting `x = 0` at different heights.

![3-of-7 — 2 selected shares](docs/graphs/configurations/3-of-7/case-2.svg)

**Observation:** 2 valid share(s) do not uniquely determine the secret (1 more required).

---

#### 3-of-7 — Case 3: 3 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 7 |
| Required shares | 3 |
| Selected shares | 3 |
| Maximum polynomial degree | 2 |
| Remaining shares required | 0 |
| Possible holder subsets | 35 |
| Status | Unlocked |

The 3th distinct valid share provides the final independent constraint needed for Lagrange interpolation to lock in the unique quadratic polynomial.

![3-of-7 — 3 selected shares](docs/graphs/configurations/3-of-7/case-3.svg)

**Observation:** 3 valid distinct shares uniquely determine the polynomial and recover S = 7.

---

#### 3-of-7 — Case 4: 4 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 7 |
| Required shares | 3 |
| Selected shares | 4 |
| Maximum polynomial degree | 2 |
| Remaining shares required | 0 |
| Possible holder subsets | 35 |
| Status | Unlocked |

The threshold (3) is already satisfied. All 4 shares are checked for consistency against the unique reconstructed quadratic polynomial.

![3-of-7 — 4 selected shares](docs/graphs/configurations/3-of-7/case-4.svg)

**Observation:** Threshold already met; 1 additional share(s) provide redundancy and consistency verification.

---

#### 3-of-7 — Case 5: 5 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 7 |
| Required shares | 3 |
| Selected shares | 5 |
| Maximum polynomial degree | 2 |
| Remaining shares required | 0 |
| Possible holder subsets | 21 |
| Status | Unlocked |

The threshold (3) is already satisfied. All 5 shares are checked for consistency against the unique reconstructed quadratic polynomial.

![3-of-7 — 5 selected shares](docs/graphs/configurations/3-of-7/case-5.svg)

**Observation:** Threshold already met; 2 additional share(s) provide redundancy and consistency verification.

---

#### 3-of-7 — Case 6: 6 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 7 |
| Required shares | 3 |
| Selected shares | 6 |
| Maximum polynomial degree | 2 |
| Remaining shares required | 0 |
| Possible holder subsets | 7 |
| Status | Unlocked |

The threshold (3) is already satisfied. All 6 shares are checked for consistency against the unique reconstructed quadratic polynomial.

![3-of-7 — 6 selected shares](docs/graphs/configurations/3-of-7/case-6.svg)

**Observation:** Threshold already met; 3 additional share(s) provide redundancy and consistency verification.

---

#### 3-of-7 — Case 7: 7 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 7 |
| Required shares | 3 |
| Selected shares | 7 |
| Maximum polynomial degree | 2 |
| Remaining shares required | 0 |
| Possible holder subsets | 1 |
| Status | Unlocked |

The threshold (3) is already satisfied. All 7 shares are checked for consistency against the unique reconstructed quadratic polynomial.

![3-of-7 — 7 selected shares](docs/graphs/configurations/3-of-7/case-7.svg)

**Observation:** Threshold already met; 4 additional share(s) provide redundancy and consistency verification.

---

</details>

<a id="config-4-of-7"></a>

<details>
<summary><strong>4-of-7</strong> — Cubic (max degree 3, fault tolerance T = 3, 8 individual scenarios)</summary>

- **Total holders (`n`):** `7` | **Required threshold (`k`):** `4` | **Max degree:** `3` (Cubic) | **Fault tolerance (`T = n - k`):** `3`
- **Synthetic secret:** `S = 7` | **Polynomial:** `f(x) = 7 - 9/2x + 21/10x^2 - 1/4x^3`
- **Example shares:** `K1=(1, 87/20), K2=(2, 22/5), K3=(3, 113/20), K4=(4, 33/5), K5=(5, 23/4), K6=(6, 8/5), K7=(7, -147/20)`

#### 4-of-7 — Case 0: 0 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 7 |
| Required shares | 4 |
| Selected shares | 0 |
| Maximum polynomial degree | 3 |
| Remaining shares required | 4 |
| Possible holder subsets | 1 |
| Status | Locked |

No share points are available, so infinitely many cubic polynomials (degree ≤ 3) remain compatible with every possible secret.

![4-of-7 — 0 selected shares](docs/graphs/configurations/4-of-7/case-0.svg)

**Observation:** Zero shares provide no information about the secret; 4 distinct valid shares are required.

---

#### 4-of-7 — Case 1: 1 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 7 |
| Required shares | 4 |
| Selected shares | 1 |
| Maximum polynomial degree | 3 |
| Remaining shares required | 3 |
| Possible holder subsets | 7 |
| Status | Locked |

Multiple mathematically valid cubic polynomials (degree ≤ 3) pass through all 1 selected share(s) while intersecting `x = 0` at different heights.

![4-of-7 — 1 selected shares](docs/graphs/configurations/4-of-7/case-1.svg)

**Observation:** 1 valid share(s) do not uniquely determine the secret (3 more required).

---

#### 4-of-7 — Case 2: 2 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 7 |
| Required shares | 4 |
| Selected shares | 2 |
| Maximum polynomial degree | 3 |
| Remaining shares required | 2 |
| Possible holder subsets | 21 |
| Status | Locked |

Multiple mathematically valid cubic polynomials (degree ≤ 3) pass through all 2 selected share(s) while intersecting `x = 0` at different heights.

![4-of-7 — 2 selected shares](docs/graphs/configurations/4-of-7/case-2.svg)

**Observation:** 2 valid share(s) do not uniquely determine the secret (2 more required).

---

#### 4-of-7 — Case 3: 3 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 7 |
| Required shares | 4 |
| Selected shares | 3 |
| Maximum polynomial degree | 3 |
| Remaining shares required | 1 |
| Possible holder subsets | 35 |
| Status | Locked |

Multiple mathematically valid cubic polynomials (degree ≤ 3) pass through all 3 selected share(s) while intersecting `x = 0` at different heights.

![4-of-7 — 3 selected shares](docs/graphs/configurations/4-of-7/case-3.svg)

**Observation:** 3 valid share(s) do not uniquely determine the secret (1 more required).

---

#### 4-of-7 — Case 4: 4 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 7 |
| Required shares | 4 |
| Selected shares | 4 |
| Maximum polynomial degree | 3 |
| Remaining shares required | 0 |
| Possible holder subsets | 35 |
| Status | Unlocked |

The 4th distinct valid share provides the final independent constraint needed for Lagrange interpolation to lock in the unique cubic polynomial.

![4-of-7 — 4 selected shares](docs/graphs/configurations/4-of-7/case-4.svg)

**Observation:** 4 valid distinct shares uniquely determine the polynomial and recover S = 7.

---

#### 4-of-7 — Case 5: 5 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 7 |
| Required shares | 4 |
| Selected shares | 5 |
| Maximum polynomial degree | 3 |
| Remaining shares required | 0 |
| Possible holder subsets | 21 |
| Status | Unlocked |

The threshold (4) is already satisfied. All 5 shares are checked for consistency against the unique reconstructed cubic polynomial.

![4-of-7 — 5 selected shares](docs/graphs/configurations/4-of-7/case-5.svg)

**Observation:** Threshold already met; 1 additional share(s) provide redundancy and consistency verification.

---

#### 4-of-7 — Case 6: 6 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 7 |
| Required shares | 4 |
| Selected shares | 6 |
| Maximum polynomial degree | 3 |
| Remaining shares required | 0 |
| Possible holder subsets | 7 |
| Status | Unlocked |

The threshold (4) is already satisfied. All 6 shares are checked for consistency against the unique reconstructed cubic polynomial.

![4-of-7 — 6 selected shares](docs/graphs/configurations/4-of-7/case-6.svg)

**Observation:** Threshold already met; 2 additional share(s) provide redundancy and consistency verification.

---

#### 4-of-7 — Case 7: 7 selected share(s)

| Parameter | Value |
|---|---|
| Total holders | 7 |
| Required shares | 4 |
| Selected shares | 7 |
| Maximum polynomial degree | 3 |
| Remaining shares required | 0 |
| Possible holder subsets | 1 |
| Status | Unlocked |

The threshold (4) is already satisfied. All 7 shares are checked for consistency against the unique reconstructed cubic polynomial.

![4-of-7 — 7 selected shares](docs/graphs/configurations/4-of-7/case-7.svg)

**Observation:** Threshold already met; 3 additional share(s) provide redundancy and consistency verification.

---

</details>


---

## Lagrange Interpolation

$$
f(x) = \sum_{i=1}^{k} y_i \prod_{j 
e i} rac{x - x_j}{x_i - x_j}, \qquad S = f(0) = \sum_{i=1}^{k} y_i \prod_{j 
e i} rac{-x_j}{x_i - x_j}
$$

### Worked Numerical Example (`3-of-5` Quadratic)

For $f(x) = 7 - 2x + x^2$ (`S = 7`), holders `K1=(1, 6)`, `K2=(2, 7)`, `K4=(4, 15)` reconstruct:

| Holder | $x_i$ | $y_i$ | $L_i(0)$ | $y_i \cdot L_i(0)$ |
|---|---:|---:|---:|---:|
| `K1` | `1` | `6` | $rac{8}{3}$ | `16` |
| `K2` | `2` | `7` | `-2` | `-14` |
| `K4` | `4` | `15` | $rac{1}{3}$ | `5` |

$$
S = 16 - 14 + 5 = 7
$$

---

## Finite-Field Cryptography

In prime finite field $GF(p)$, given $m < k$ distinct shares, there are $p^{k-m}$ compatible polynomials and $p^{k-m-1}$ for every candidate secret $S' \in GF(p)$—establishing perfect secrecy below threshold.

### Worked `GF(17)` Example (`5-of-7`)

$f(x) = 7 + 3x + 5x^2 + 2x^3 + 11x^4 \pmod{17}$ produces `K1=(1, 11)`, `K2=(2, 4)`, `K3=(3, 3)`, `K4=(4, 0)`, `K5=(5, 13)`, `K6=(6, 1)`, `K7=(7, 0)`. Reconstructing from `K1..K5` via `reconstruct(pts[:5], 5, 17)` recovers **$S = 7$**.

![Discrete Finite Field GF(17)](docs/graphs/finite-field.svg)

![Possible Secrets Before vs After Reconstruction](docs/graphs/possible-secrets-before-after.svg)

---

## Security Guarantees and Limitations

- **Implemented**: Exact `GF(p)` arithmetic, `secrets.randbelow` sampling, duplicate/inconsistent share rejection, and leakage-free candidate curve generation.
- **Planned (Future Tasks)**: Production AES-256-GCM encryption, holder authentication, and Verifiable Secret Sharing (Feldman/Pedersen) to identify specific malicious shares.

---

## Fault Tolerance and Redundancy

Fault tolerance $T = n - k$ measures unavailable-holder tolerance (not automatic protection against corrupted shares):

![Fault Tolerance Comparison](docs/graphs/fault-tolerance.svg)

---

## System Architecture

```mermaid
flowchart TB
  subgraph Current["Implemented Now (Streamlit Educational Platform)"]
    App["app.py"] --> Nav["ui/navigation.py"]
    App --> Theme["ui/theme.py + assets/styles.css"]
    App --> Views["views/ (Overview, Visualizer, Vault, Key Holders, Settings)"]
    Views --> Charts["ui/charts.py (Plotly)"]
    Views --> Math["vault7_math.py (Fraction & GF(p))"]
  end
  subgraph Planned["Planned Future Architecture"]
    Auth["Holder Authentication"] -.-> Crypto["AES-256-GCM + Cryptographic SSS"]
    Crypto -.-> DB[("PostgreSQL")]
  end
```

---

## Technology Stack

- **UI**: Python, Streamlit (`>=1.40`)
- **Visualization**: Plotly (`>=5.24`), NumPy (`>=1.26`), custom SVG generator ([`generate_readme_graphs.py`](scripts/generate_readme_graphs.py))
- **Math**: `fractions.Fraction`, `secrets.randbelow`, exact modular arithmetic `GF(p)`
- **Testing**: `pytest` + `streamlit.testing.v1.AppTest`

---

## Application Screenshots

> **Environment Note:** Automated browser screenshot capture (`chrome_devtools` MCP / headless Chrome `--screenshot`) was unavailable in this Windows environment, so rendered screenshots under `docs/screenshots/` are omitted rather than fabricated. All 5 Streamlit views were verified programmatically via `streamlit.testing.v1.AppTest` and live HTTP `200` server checks.

---

## Project Directory Structure

```text
Vault7/
├── README.md
├── app.py
├── vault7_math.py
├── requirements.txt
├── .streamlit/config.toml
├── assets/styles.css
├── ui/ (charts.py, components.py, navigation.py, theme.py)
├── views/ (overview.py, visualizer.py, vault.py, key_holders.py, settings.py)
├── docs/
│   ├── assets/vault7-banner.svg
│   └── graphs/
│       ├── configurations/ (2-of-2 ... 5-of-7: 110 individual case-*.svg files)
│       ├── polynomial-degrees.svg
│       ├── threshold-heatmap.svg
│       ├── fault-tolerance.svg
│       ├── finite-field.svg
│       ├── combination-distribution.svg
│       └── possible-secrets-before-after.svg
├── scripts/generate_readme_graphs.py
└── tests/ (test_streamlit_math.py, test_streamlit_app.py, test_readme_docs.py)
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

Regenerate all 110 scenario SVGs + supporting SVGs:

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

- Production 256-bit+ prime finite-field Shamir Secret Sharing and AES-256-GCM encryption.
- Verifiable Secret Sharing (commitments) to detect malicious/corrupted shares.
- Multi-party custodian authentication, audit logs, and authorized threshold resharing.

---

## References

- Adi Shamir, *"How to Share a Secret"*, Communications of the ACM, Vol. 22, No. 11 (1979), pp. 612–613.
- NIST SP 800-57 Cryptographic Key Management Guidelines.
