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

Vault7 is an educational cryptography application built with **Python**, **Streamlit**, and **Plotly** that visualizes **Shamir's Secret Sharing**, **polynomial ambiguity below threshold**, **Lagrange interpolation**, and **discrete finite-field arithmetic** for dynamic `(k, n)` thresholds (`2 <= k <= n <= 100`).

> **Educational Scope Notice:** All examples and demonstrations in this repository use **public synthetic data** and do not provide actual secret protection. Production AES-256-GCM encryption, holder authentication, and verifiable share custody are planned for future milestones.

---

## Table of Contents

1. [What is Vault7?](#what-is-vault7)
2. [Problem Statement & Real-World Applications](#problem-statement--real-world-applications)
3. [How Shamir's Secret Sharing Works](#how-shamirs-secret-sharing-works)
4. [Mathematical Foundations](#mathematical-foundations)
5. [Understanding Polynomial Degrees](#understanding-polynomial-degrees)
6. [Complete Threshold Configuration Matrix](#complete-threshold-configuration-matrix)
7. [Detailed 5-of-7 Case Study (Expanded)](#detailed-5-of-7-case-study)
8. [All Other Threshold Scenarios (17 Expandable Configs / 110 Total SVGs)](#all-other-threshold-scenarios)
9. [Lagrange Interpolation](#lagrange-interpolation)
10. [Finite-Field Cryptography](#finite-field-cryptography)
11. [Security Guarantees and Limitations](#security-guarantees-and-limitations)
12. [Fault Tolerance and Redundancy](#fault-tolerance-and-redundancy)
13. [System Architecture & Technology Stack](#system-architecture--technology-stack)
14. [Application Screenshots](#application-screenshots)
15. [Installation, Testing & Roadmap](#installation-testing--roadmap)

---

## What is Vault7?

Instead of trusting one administrator with a single master key—or copying the same password to multiple people—Vault7 demonstrates how a secret $S$ can be encoded into a polynomial of degree at most $k - 1$ and split across $n$ key holders such that any $k$ distinct valid shares reconstruct $S$, while $k - 1$ or fewer shares leave the secret undetermined.

---

## Problem Statement & Real-World Applications

| Approach | Confidentiality Risk | Availability Risk |
|---|---|---|
| **Single Master Key** | One compromise leaks the secret | One lost key permanently locks access |
| **Replicated Copies** | Copying to `n` holders multiplies exposure | High availability, weak security |
| **Shamir `(k, n)` Threshold** | `k - 1` shares yield zero information in `GF(p)` | Tolerates up to `n - k` unavailable holders |

**Real-world uses:** Root CA key ceremonies, corporate multi-custodian treasury governance, geographically distributed cold-storage backups, and HSM master key recovery.

---

## How Shamir's Secret Sharing Works

```mermaid
flowchart LR
  subgraph ShareGen["Share Generation"]
    A["Secret S = f(0)"] --> B["Sample degree <= k-1 polynomial"]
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

- **Secret ($S$):** The protected value encoded as the y-intercept $f(0) = S$.
- **Key Holders ($n$) & Shares $(x_i, y_i)$:** $n$ participants each receive a distinct nonzero evaluation $y_i = f(x_i)$.
- **Threshold ($k$) & Degree ($k - 1$):** A polynomial $f(x) = S + a_1 x + a_2 x^2 + \cdots + a_{k-1} x^{k-1}$ has $k$ coefficients. By the Polynomial Uniqueness Theorem over a field, $k$ distinct points uniquely determine $f(x)$, whereas $k - 1$ or fewer points leave $f(0)$ undetermined.
- **Ambiguity vs. Perfect Secrecy:** Continuous real-number curves illustrate *why* $m < k$ points allow multiple candidate polynomials with different intercepts. Formal **information-theoretic perfect secrecy** holds in finite fields $GF(p)$ when nonconstant coefficients are sampled independently and uniformly at random over $GF(p)$.

$$
f(x) = S + a_1x + a_2x^2 + \cdots + a_{k-1}x^{k-1}, \qquad S = f(0)
$$

---

## Understanding Polynomial Degrees

| Threshold (`k`) | Max Degree (`k - 1`) | Polynomial Type | Coefficients to Determine |
|---:|---:|---|---:|
| `k = 2` | `1` | Linear | `2` (`S, a_1`) |
| `k = 3` | `2` | Quadratic (Parabola) | `3` (`S, a_1, a_2`) |
| `k = 4` | `3` | Cubic | `4` (`S, a_1, a_2, a_3`) |
| `k = 5` | `4` | Quartic | `5` (`S, a_1, a_2, a_3, a_4`) |

![Polynomial Degree Comparison](docs/graphs/polynomial-degrees.svg)

---

## Complete Threshold Configuration Matrix

**Configuration Index:** [2-of-2](#config-2-of-2) · [2-of-3](#config-2-of-3) · [3-of-3](#config-3-of-3) · [2-of-4](#config-2-of-4) · [3-of-4](#config-3-of-4) · [4-of-4](#config-4-of-4) · [2-of-5](#config-2-of-5) · [3-of-5](#config-3-of-5) · [4-of-5](#config-4-of-5) · [5-of-5](#config-5-of-5) · [2-of-6](#config-2-of-6) · [3-of-6](#config-3-of-6) · [4-of-6](#config-4-of-6) · [5-of-6](#config-5-of-6) · [2-of-7](#config-2-of-7) · [3-of-7](#config-3-of-7) · [4-of-7](#config-4-of-7) · [5-of-7](#config-5-of-7)

![Valid Threshold Configuration Heatmap](docs/graphs/threshold-heatmap.svg)

| Config | Total (`n`) | Threshold (`k`) | Max Degree | Fault Tolerance (`n-k`) | Unlocking Teams `C(n, k)` | Scenarios (`0..n`) |
|---|---:|---:|---:|---:|---:|---:|
| [`2-of-2`](#config-2-of-2) | 2 | 2 | 1 | 0 | 1 | 3 |
| [`2-of-3`](#config-2-of-3) | 3 | 2 | 1 | 1 | 3 | 4 |
| [`3-of-3`](#config-3-of-3) | 3 | 3 | 2 | 0 | 1 | 4 |
| [`2-of-4`](#config-2-of-4) | 4 | 2 | 1 | 2 | 6 | 5 |
| [`3-of-4`](#config-3-of-4) | 4 | 3 | 2 | 1 | 4 | 5 |
| [`4-of-4`](#config-4-of-4) | 4 | 4 | 3 | 0 | 1 | 5 |
| [`2-of-5`](#config-2-of-5) | 5 | 2 | 1 | 3 | 10 | 6 |
| [`3-of-5`](#config-3-of-5) | 5 | 3 | 2 | 2 | 10 | 6 |
| [`4-of-5`](#config-4-of-5) | 5 | 4 | 3 | 1 | 5 | 6 |
| [`5-of-5`](#config-5-of-5) | 5 | 5 | 4 | 0 | 1 | 6 |
| [`2-of-6`](#config-2-of-6) | 6 | 2 | 1 | 4 | 15 | 7 |
| [`3-of-6`](#config-3-of-6) | 6 | 3 | 2 | 3 | 20 | 7 |
| [`4-of-6`](#config-4-of-6) | 6 | 4 | 3 | 2 | 15 | 7 |
| [`5-of-6`](#config-5-of-6) | 6 | 5 | 4 | 1 | 6 | 7 |
| [`2-of-7`](#config-2-of-7) | 7 | 2 | 1 | 5 | 21 | 8 |
| [`3-of-7`](#config-3-of-7) | 7 | 3 | 2 | 4 | 35 | 8 |
| [`4-of-7`](#config-4-of-7) | 7 | 4 | 3 | 3 | 35 | 8 |
| [`5-of-7`](#config-5-of-7) | 7 | 5 | 4 | 2 | 21 | 8 |
| **Total (18 configs)** | — | — | — | — | **210** | **110** |

---

## Detailed 5-of-7 Case Study

In a **5-of-7** vault (`k = 5`, `n = 7`), a quartic polynomial has **5 coefficients** (`S, a_1, a_2, a_3, a_4`). Each distinct share provides one linear equation, reducing the remaining degrees of freedom:

- **0 shares:** 5 free coefficients (no information)
- **1 share:** 4 free coefficients (`C(7, 1) = 7` subsets)
- **2 shares:** 3 free coefficients (`C(7, 2) = 21` subsets)
- **3 shares:** 2 free coefficients (`C(7, 3) = 35` subsets)
- **4 shares:** 1 free coefficient (`C(7, 4) = 35` subsets) — still undetermined
- **5 shares:** **unique solution** (`C(7, 5) = 21` unlocking teams)
- **6 shares:** unique solution + 1 consistency check (`C(7, 6) = 7` subsets)
- **7 shares:** unique solution + 2 consistency checks (`C(7, 7) = 1` subset)

> **Why the fifth share is fundamentally different:** With 4 shares, `1` coefficient remains free—so in `GF(17)` there are still $17^{5-4} = 17$ compatible polynomials, **exactly one for each of the 17 possible secrets** ($17^{5-4-1} = 1$). The 5th share collapses all 17 possibilities to a single unique secret.

<a id="config-5-of-7"></a>

**Configuration:** `n = 7` holders, `k = 5` required shares, max polynomial degree `k - 1 = 4` (Quartic), fault tolerance `T = 2`.

#### 5-of-7 — Case 0: 0 selected shares (Locked)

With no shares revealed, all 5 coefficients of the quartic polynomial remain free. Multiple independent degree-4 curves illustrate that every secret value remains possible.

![5-of-7 — 0 selected shares](docs/graphs/configurations/5-of-7/case-0.svg)

#### 5-of-7 — Case 1: 1 selected share (Locked)

Revealing the first share `K1 = (1, 311/40)` constrains one evaluation, leaving **4 free coefficients** (`7` possible `1`-holder subsets, `4` more share(s) needed).

![5-of-7 — 1 selected share](docs/graphs/configurations/5-of-7/case-1.svg)

#### 5-of-7 — Case 2: 2 selected shares (Locked)

Revealing the second share `K2 = (2, 202/25)` constrains one evaluation, leaving **3 free coefficients** (`21` possible `2`-holder subsets, `3` more share(s) needed).

![5-of-7 — 2 selected shares](docs/graphs/configurations/5-of-7/case-2.svg)

#### 5-of-7 — Case 3: 3 selected shares (Locked)

Revealing the third share `K3 = (3, 1643/200)` constrains one evaluation, leaving **2 free coefficients** (`35` possible `3`-holder subsets, `2` more share(s) needed).

![5-of-7 — 3 selected shares](docs/graphs/configurations/5-of-7/case-3.svg)

#### 5-of-7 — Case 4: 4 selected shares (Locked)

Revealing the fourth share `K4 = (4, 203/25)` leaves **1 free coefficient** (`35` possible subsets). Only 1 share short of threshold, multiple degree-4 curves still pass through all 4 points with different intercepts.

![5-of-7 — 4 selected shares](docs/graphs/configurations/5-of-7/case-4.svg)

#### 5-of-7 — Case 5: 5 selected shares (Unlocked)

Adding the fifth distinct share `K5 = (5, 59/8)` eliminates the final degree of freedom (`21` possible `5`-holder unlocking teams). Lagrange interpolation uniquely reconstructs the polynomial and recovers `S = 7`.

![5-of-7 — 5 selected shares](docs/graphs/configurations/5-of-7/case-5.svg)

#### 5-of-7 — Case 6: 6 selected shares (Unlocked)

Threshold already satisfied (`K6 = (6, 26/5)` added, `7` possible subsets). Provides 1 consistency check against the reconstructed quartic curve.

![5-of-7 — 6 selected shares](docs/graphs/configurations/5-of-7/case-6.svg)

#### 5-of-7 — Case 7: 7 selected shares (Unlocked)

Threshold already satisfied (`K7 = (7, 91/200)` added, `1` possible subsets). Provides 2 consistency checks against the reconstructed quartic curve.

![5-of-7 — 7 selected shares](docs/graphs/configurations/5-of-7/case-7.svg)

<details>
<summary>Reveal synthetic 5-of-7 dataset and original polynomial (Answer Key)</summary>

- **Synthetic secret:** `S = 7`
- **Original polynomial:** `f(x) = 7 + 6/5x - 11/20x^2 + 7/50x^3 - 3/200x^4`
- **All 7 synthetic shares:** `K1=(1, 311/40), K2=(2, 202/25), K3=(3, 1643/200), K4=(4, 203/25), K5=(5, 59/8), K6=(6, 26/5), K7=(7, 91/200)`

</details>


![Holder Combination Distribution n=7](docs/graphs/combination-distribution.svg)

---

## All Other Threshold Scenarios

Expand any configuration below to inspect its remaining **102 individual scenario SVGs** (`110` total across all `18` configurations):

<a id="config-2-of-2"></a>

<details>
<summary><strong>2-of-2</strong> — Linear (degree &le; 1, T = 0, 3 scenarios)</summary>

**Configuration:** `n = 2` holders, `k = 2` required shares, max polynomial degree `k - 1 = 1` (Linear), fault tolerance `T = 0`.

#### 2-of-2 — Case 0: 0 selected shares (Locked)

With no shares revealed, all 2 coefficients of the linear polynomial remain free. Multiple independent degree-1 curves illustrate that every secret value remains possible.

![2-of-2 — 0 selected shares](docs/graphs/configurations/2-of-2/case-0.svg)

#### 2-of-2 — Case 1: 1 selected share (Locked)

Revealing the first share `K1 = (1, 17/2)` leaves **1 free coefficient** (`2` possible subsets). Only 1 share short of threshold, multiple degree-1 curves still pass through all 1 points with different intercepts.

![2-of-2 — 1 selected share](docs/graphs/configurations/2-of-2/case-1.svg)

#### 2-of-2 — Case 2: 2 selected shares (Unlocked)

Adding the second distinct share `K2 = (2, 10)` eliminates the final degree of freedom (`1` possible `2`-holder unlocking teams). Lagrange interpolation uniquely reconstructs the polynomial and recovers `S = 7`.

![2-of-2 — 2 selected shares](docs/graphs/configurations/2-of-2/case-2.svg)

<details>
<summary>Reveal synthetic 2-of-2 dataset and original polynomial (Answer Key)</summary>

- **Synthetic secret:** `S = 7`
- **Original polynomial:** `f(x) = 7 + 3/2x`
- **All 2 synthetic shares:** `K1=(1, 17/2), K2=(2, 10)`

</details>

</details>

<a id="config-2-of-3"></a>

<details>
<summary><strong>2-of-3</strong> — Linear (degree &le; 1, T = 1, 4 scenarios)</summary>

**Configuration:** `n = 3` holders, `k = 2` required shares, max polynomial degree `k - 1 = 1` (Linear), fault tolerance `T = 1`.

#### 2-of-3 — Case 0: 0 selected shares (Locked)

With no shares revealed, all 2 coefficients of the linear polynomial remain free. Multiple independent degree-1 curves illustrate that every secret value remains possible.

![2-of-3 — 0 selected shares](docs/graphs/configurations/2-of-3/case-0.svg)

#### 2-of-3 — Case 1: 1 selected share (Locked)

Revealing the first share `K1 = (1, 17/2)` leaves **1 free coefficient** (`3` possible subsets). Only 1 share short of threshold, multiple degree-1 curves still pass through all 1 points with different intercepts.

![2-of-3 — 1 selected share](docs/graphs/configurations/2-of-3/case-1.svg)

#### 2-of-3 — Case 2: 2 selected shares (Unlocked)

Adding the second distinct share `K2 = (2, 10)` eliminates the final degree of freedom (`3` possible `2`-holder unlocking teams). Lagrange interpolation uniquely reconstructs the polynomial and recovers `S = 7`.

![2-of-3 — 2 selected shares](docs/graphs/configurations/2-of-3/case-2.svg)

#### 2-of-3 — Case 3: 3 selected shares (Unlocked)

Threshold already satisfied (`K3 = (3, 23/2)` added, `1` possible subsets). Provides 1 consistency check against the reconstructed linear curve.

![2-of-3 — 3 selected shares](docs/graphs/configurations/2-of-3/case-3.svg)

<details>
<summary>Reveal synthetic 2-of-3 dataset and original polynomial (Answer Key)</summary>

- **Synthetic secret:** `S = 7`
- **Original polynomial:** `f(x) = 7 + 3/2x`
- **All 3 synthetic shares:** `K1=(1, 17/2), K2=(2, 10), K3=(3, 23/2)`

</details>

</details>

<a id="config-3-of-3"></a>

<details>
<summary><strong>3-of-3</strong> — Quadratic (degree &le; 2, T = 0, 4 scenarios)</summary>

**Configuration:** `n = 3` holders, `k = 3` required shares, max polynomial degree `k - 1 = 2` (Quadratic), fault tolerance `T = 0`.

#### 3-of-3 — Case 0: 0 selected shares (Locked)

With no shares revealed, all 3 coefficients of the quadratic polynomial remain free. Multiple independent degree-2 curves illustrate that every secret value remains possible.

![3-of-3 — 0 selected shares](docs/graphs/configurations/3-of-3/case-0.svg)

#### 3-of-3 — Case 1: 1 selected share (Locked)

Revealing the first share `K1 = (1, 27/5)` constrains one evaluation, leaving **2 free coefficients** (`3` possible `1`-holder subsets, `2` more share(s) needed).

![3-of-3 — 1 selected share](docs/graphs/configurations/3-of-3/case-1.svg)

#### 3-of-3 — Case 2: 2 selected shares (Locked)

Revealing the second share `K2 = (2, 27/5)` leaves **1 free coefficient** (`3` possible subsets). Only 1 share short of threshold, multiple degree-2 curves still pass through all 2 points with different intercepts.

![3-of-3 — 2 selected shares](docs/graphs/configurations/3-of-3/case-2.svg)

#### 3-of-3 — Case 3: 3 selected shares (Unlocked)

Adding the third distinct share `K3 = (3, 7)` eliminates the final degree of freedom (`1` possible `3`-holder unlocking teams). Lagrange interpolation uniquely reconstructs the polynomial and recovers `S = 7`.

![3-of-3 — 3 selected shares](docs/graphs/configurations/3-of-3/case-3.svg)

<details>
<summary>Reveal synthetic 3-of-3 dataset and original polynomial (Answer Key)</summary>

- **Synthetic secret:** `S = 7`
- **Original polynomial:** `f(x) = 7 - 12/5x + 4/5x^2`
- **All 3 synthetic shares:** `K1=(1, 27/5), K2=(2, 27/5), K3=(3, 7)`

</details>

</details>

<a id="config-2-of-4"></a>

<details>
<summary><strong>2-of-4</strong> — Linear (degree &le; 1, T = 2, 5 scenarios)</summary>

**Configuration:** `n = 4` holders, `k = 2` required shares, max polynomial degree `k - 1 = 1` (Linear), fault tolerance `T = 2`.

#### 2-of-4 — Case 0: 0 selected shares (Locked)

With no shares revealed, all 2 coefficients of the linear polynomial remain free. Multiple independent degree-1 curves illustrate that every secret value remains possible.

![2-of-4 — 0 selected shares](docs/graphs/configurations/2-of-4/case-0.svg)

#### 2-of-4 — Case 1: 1 selected share (Locked)

Revealing the first share `K1 = (1, 17/2)` leaves **1 free coefficient** (`4` possible subsets). Only 1 share short of threshold, multiple degree-1 curves still pass through all 1 points with different intercepts.

![2-of-4 — 1 selected share](docs/graphs/configurations/2-of-4/case-1.svg)

#### 2-of-4 — Case 2: 2 selected shares (Unlocked)

Adding the second distinct share `K2 = (2, 10)` eliminates the final degree of freedom (`6` possible `2`-holder unlocking teams). Lagrange interpolation uniquely reconstructs the polynomial and recovers `S = 7`.

![2-of-4 — 2 selected shares](docs/graphs/configurations/2-of-4/case-2.svg)

#### 2-of-4 — Case 3: 3 selected shares (Unlocked)

Threshold already satisfied (`K3 = (3, 23/2)` added, `4` possible subsets). Provides 1 consistency check against the reconstructed linear curve.

![2-of-4 — 3 selected shares](docs/graphs/configurations/2-of-4/case-3.svg)

#### 2-of-4 — Case 4: 4 selected shares (Unlocked)

Threshold already satisfied (`K4 = (4, 13)` added, `1` possible subsets). Provides 2 consistency checks against the reconstructed linear curve.

![2-of-4 — 4 selected shares](docs/graphs/configurations/2-of-4/case-4.svg)

<details>
<summary>Reveal synthetic 2-of-4 dataset and original polynomial (Answer Key)</summary>

- **Synthetic secret:** `S = 7`
- **Original polynomial:** `f(x) = 7 + 3/2x`
- **All 4 synthetic shares:** `K1=(1, 17/2), K2=(2, 10), K3=(3, 23/2), K4=(4, 13)`

</details>

</details>

<a id="config-3-of-4"></a>

<details>
<summary><strong>3-of-4</strong> — Quadratic (degree &le; 2, T = 1, 5 scenarios)</summary>

**Configuration:** `n = 4` holders, `k = 3` required shares, max polynomial degree `k - 1 = 2` (Quadratic), fault tolerance `T = 1`.

#### 3-of-4 — Case 0: 0 selected shares (Locked)

With no shares revealed, all 3 coefficients of the quadratic polynomial remain free. Multiple independent degree-2 curves illustrate that every secret value remains possible.

![3-of-4 — 0 selected shares](docs/graphs/configurations/3-of-4/case-0.svg)

#### 3-of-4 — Case 1: 1 selected share (Locked)

Revealing the first share `K1 = (1, 23/5)` constrains one evaluation, leaving **2 free coefficients** (`4` possible `1`-holder subsets, `2` more share(s) needed).

![3-of-4 — 1 selected share](docs/graphs/configurations/3-of-4/case-1.svg)

#### 3-of-4 — Case 2: 2 selected shares (Locked)

Revealing the second share `K2 = (2, 19/5)` leaves **1 free coefficient** (`6` possible subsets). Only 1 share short of threshold, multiple degree-2 curves still pass through all 2 points with different intercepts.

![3-of-4 — 2 selected shares](docs/graphs/configurations/3-of-4/case-2.svg)

#### 3-of-4 — Case 3: 3 selected shares (Unlocked)

Adding the third distinct share `K3 = (3, 23/5)` eliminates the final degree of freedom (`4` possible `3`-holder unlocking teams). Lagrange interpolation uniquely reconstructs the polynomial and recovers `S = 7`.

![3-of-4 — 3 selected shares](docs/graphs/configurations/3-of-4/case-3.svg)

#### 3-of-4 — Case 4: 4 selected shares (Unlocked)

Threshold already satisfied (`K4 = (4, 7)` added, `1` possible subsets). Provides 1 consistency check against the reconstructed quadratic curve.

![3-of-4 — 4 selected shares](docs/graphs/configurations/3-of-4/case-4.svg)

<details>
<summary>Reveal synthetic 3-of-4 dataset and original polynomial (Answer Key)</summary>

- **Synthetic secret:** `S = 7`
- **Original polynomial:** `f(x) = 7 - 16/5x + 4/5x^2`
- **All 4 synthetic shares:** `K1=(1, 23/5), K2=(2, 19/5), K3=(3, 23/5), K4=(4, 7)`

</details>

</details>

<a id="config-4-of-4"></a>

<details>
<summary><strong>4-of-4</strong> — Cubic (degree &le; 3, T = 0, 5 scenarios)</summary>

**Configuration:** `n = 4` holders, `k = 4` required shares, max polynomial degree `k - 1 = 3` (Cubic), fault tolerance `T = 0`.

#### 4-of-4 — Case 0: 0 selected shares (Locked)

With no shares revealed, all 4 coefficients of the cubic polynomial remain free. Multiple independent degree-3 curves illustrate that every secret value remains possible.

![4-of-4 — 0 selected shares](docs/graphs/configurations/4-of-4/case-0.svg)

#### 4-of-4 — Case 1: 1 selected share (Locked)

Revealing the first share `K1 = (1, 87/20)` constrains one evaluation, leaving **3 free coefficients** (`4` possible `1`-holder subsets, `3` more share(s) needed).

![4-of-4 — 1 selected share](docs/graphs/configurations/4-of-4/case-1.svg)

#### 4-of-4 — Case 2: 2 selected shares (Locked)

Revealing the second share `K2 = (2, 22/5)` constrains one evaluation, leaving **2 free coefficients** (`6` possible `2`-holder subsets, `2` more share(s) needed).

![4-of-4 — 2 selected shares](docs/graphs/configurations/4-of-4/case-2.svg)

#### 4-of-4 — Case 3: 3 selected shares (Locked)

Revealing the third share `K3 = (3, 113/20)` leaves **1 free coefficient** (`4` possible subsets). Only 1 share short of threshold, multiple degree-3 curves still pass through all 3 points with different intercepts.

![4-of-4 — 3 selected shares](docs/graphs/configurations/4-of-4/case-3.svg)

#### 4-of-4 — Case 4: 4 selected shares (Unlocked)

Adding the fourth distinct share `K4 = (4, 33/5)` eliminates the final degree of freedom (`1` possible `4`-holder unlocking teams). Lagrange interpolation uniquely reconstructs the polynomial and recovers `S = 7`.

![4-of-4 — 4 selected shares](docs/graphs/configurations/4-of-4/case-4.svg)

<details>
<summary>Reveal synthetic 4-of-4 dataset and original polynomial (Answer Key)</summary>

- **Synthetic secret:** `S = 7`
- **Original polynomial:** `f(x) = 7 - 9/2x + 21/10x^2 - 1/4x^3`
- **All 4 synthetic shares:** `K1=(1, 87/20), K2=(2, 22/5), K3=(3, 113/20), K4=(4, 33/5)`

</details>

</details>

<a id="config-2-of-5"></a>

<details>
<summary><strong>2-of-5</strong> — Linear (degree &le; 1, T = 3, 6 scenarios)</summary>

**Configuration:** `n = 5` holders, `k = 2` required shares, max polynomial degree `k - 1 = 1` (Linear), fault tolerance `T = 3`.

#### 2-of-5 — Case 0: 0 selected shares (Locked)

With no shares revealed, all 2 coefficients of the linear polynomial remain free. Multiple independent degree-1 curves illustrate that every secret value remains possible.

![2-of-5 — 0 selected shares](docs/graphs/configurations/2-of-5/case-0.svg)

#### 2-of-5 — Case 1: 1 selected share (Locked)

Revealing the first share `K1 = (1, 17/2)` leaves **1 free coefficient** (`5` possible subsets). Only 1 share short of threshold, multiple degree-1 curves still pass through all 1 points with different intercepts.

![2-of-5 — 1 selected share](docs/graphs/configurations/2-of-5/case-1.svg)

#### 2-of-5 — Case 2: 2 selected shares (Unlocked)

Adding the second distinct share `K2 = (2, 10)` eliminates the final degree of freedom (`10` possible `2`-holder unlocking teams). Lagrange interpolation uniquely reconstructs the polynomial and recovers `S = 7`.

![2-of-5 — 2 selected shares](docs/graphs/configurations/2-of-5/case-2.svg)

#### 2-of-5 — Case 3: 3 selected shares (Unlocked)

Threshold already satisfied (`K3 = (3, 23/2)` added, `10` possible subsets). Provides 1 consistency check against the reconstructed linear curve.

![2-of-5 — 3 selected shares](docs/graphs/configurations/2-of-5/case-3.svg)

#### 2-of-5 — Case 4: 4 selected shares (Unlocked)

Threshold already satisfied (`K4 = (4, 13)` added, `5` possible subsets). Provides 2 consistency checks against the reconstructed linear curve.

![2-of-5 — 4 selected shares](docs/graphs/configurations/2-of-5/case-4.svg)

#### 2-of-5 — Case 5: 5 selected shares (Unlocked)

Threshold already satisfied (`K5 = (5, 29/2)` added, `1` possible subsets). Provides 3 consistency checks against the reconstructed linear curve.

![2-of-5 — 5 selected shares](docs/graphs/configurations/2-of-5/case-5.svg)

<details>
<summary>Reveal synthetic 2-of-5 dataset and original polynomial (Answer Key)</summary>

- **Synthetic secret:** `S = 7`
- **Original polynomial:** `f(x) = 7 + 3/2x`
- **All 5 synthetic shares:** `K1=(1, 17/2), K2=(2, 10), K3=(3, 23/2), K4=(4, 13), K5=(5, 29/2)`

</details>

</details>

<a id="config-3-of-5"></a>

<details>
<summary><strong>3-of-5</strong> — Quadratic (degree &le; 2, T = 2, 6 scenarios)</summary>

**Configuration:** `n = 5` holders, `k = 3` required shares, max polynomial degree `k - 1 = 2` (Quadratic), fault tolerance `T = 2`.

#### 3-of-5 — Case 0: 0 selected shares (Locked)

With no shares revealed, all 3 coefficients of the quadratic polynomial remain free. Multiple independent degree-2 curves illustrate that every secret value remains possible.

![3-of-5 — 0 selected shares](docs/graphs/configurations/3-of-5/case-0.svg)

#### 3-of-5 — Case 1: 1 selected share (Locked)

Revealing the first share `K1 = (1, 19/5)` constrains one evaluation, leaving **2 free coefficients** (`5` possible `1`-holder subsets, `2` more share(s) needed).

![3-of-5 — 1 selected share](docs/graphs/configurations/3-of-5/case-1.svg)

#### 3-of-5 — Case 2: 2 selected shares (Locked)

Revealing the second share `K2 = (2, 11/5)` leaves **1 free coefficient** (`10` possible subsets). Only 1 share short of threshold, multiple degree-2 curves still pass through all 2 points with different intercepts.

![3-of-5 — 2 selected shares](docs/graphs/configurations/3-of-5/case-2.svg)

#### 3-of-5 — Case 3: 3 selected shares (Unlocked)

Adding the third distinct share `K3 = (3, 11/5)` eliminates the final degree of freedom (`10` possible `3`-holder unlocking teams). Lagrange interpolation uniquely reconstructs the polynomial and recovers `S = 7`.

![3-of-5 — 3 selected shares](docs/graphs/configurations/3-of-5/case-3.svg)

#### 3-of-5 — Case 4: 4 selected shares (Unlocked)

Threshold already satisfied (`K4 = (4, 19/5)` added, `5` possible subsets). Provides 1 consistency check against the reconstructed quadratic curve.

![3-of-5 — 4 selected shares](docs/graphs/configurations/3-of-5/case-4.svg)

#### 3-of-5 — Case 5: 5 selected shares (Unlocked)

Threshold already satisfied (`K5 = (5, 7)` added, `1` possible subsets). Provides 2 consistency checks against the reconstructed quadratic curve.

![3-of-5 — 5 selected shares](docs/graphs/configurations/3-of-5/case-5.svg)

<details>
<summary>Reveal synthetic 3-of-5 dataset and original polynomial (Answer Key)</summary>

- **Synthetic secret:** `S = 7`
- **Original polynomial:** `f(x) = 7 - 4x + 4/5x^2`
- **All 5 synthetic shares:** `K1=(1, 19/5), K2=(2, 11/5), K3=(3, 11/5), K4=(4, 19/5), K5=(5, 7)`

</details>

</details>

<a id="config-4-of-5"></a>

<details>
<summary><strong>4-of-5</strong> — Cubic (degree &le; 3, T = 1, 6 scenarios)</summary>

**Configuration:** `n = 5` holders, `k = 4` required shares, max polynomial degree `k - 1 = 3` (Cubic), fault tolerance `T = 1`.

#### 4-of-5 — Case 0: 0 selected shares (Locked)

With no shares revealed, all 4 coefficients of the cubic polynomial remain free. Multiple independent degree-3 curves illustrate that every secret value remains possible.

![4-of-5 — 0 selected shares](docs/graphs/configurations/4-of-5/case-0.svg)

#### 4-of-5 — Case 1: 1 selected share (Locked)

Revealing the first share `K1 = (1, 87/20)` constrains one evaluation, leaving **3 free coefficients** (`5` possible `1`-holder subsets, `3` more share(s) needed).

![4-of-5 — 1 selected share](docs/graphs/configurations/4-of-5/case-1.svg)

#### 4-of-5 — Case 2: 2 selected shares (Locked)

Revealing the second share `K2 = (2, 22/5)` constrains one evaluation, leaving **2 free coefficients** (`10` possible `2`-holder subsets, `2` more share(s) needed).

![4-of-5 — 2 selected shares](docs/graphs/configurations/4-of-5/case-2.svg)

#### 4-of-5 — Case 3: 3 selected shares (Locked)

Revealing the third share `K3 = (3, 113/20)` leaves **1 free coefficient** (`10` possible subsets). Only 1 share short of threshold, multiple degree-3 curves still pass through all 3 points with different intercepts.

![4-of-5 — 3 selected shares](docs/graphs/configurations/4-of-5/case-3.svg)

#### 4-of-5 — Case 4: 4 selected shares (Unlocked)

Adding the fourth distinct share `K4 = (4, 33/5)` eliminates the final degree of freedom (`5` possible `4`-holder unlocking teams). Lagrange interpolation uniquely reconstructs the polynomial and recovers `S = 7`.

![4-of-5 — 4 selected shares](docs/graphs/configurations/4-of-5/case-4.svg)

#### 4-of-5 — Case 5: 5 selected shares (Unlocked)

Threshold already satisfied (`K5 = (5, 23/4)` added, `1` possible subsets). Provides 1 consistency check against the reconstructed cubic curve.

![4-of-5 — 5 selected shares](docs/graphs/configurations/4-of-5/case-5.svg)

<details>
<summary>Reveal synthetic 4-of-5 dataset and original polynomial (Answer Key)</summary>

- **Synthetic secret:** `S = 7`
- **Original polynomial:** `f(x) = 7 - 9/2x + 21/10x^2 - 1/4x^3`
- **All 5 synthetic shares:** `K1=(1, 87/20), K2=(2, 22/5), K3=(3, 113/20), K4=(4, 33/5), K5=(5, 23/4)`

</details>

</details>

<a id="config-5-of-5"></a>

<details>
<summary><strong>5-of-5</strong> — Quartic (degree &le; 4, T = 0, 6 scenarios)</summary>

**Configuration:** `n = 5` holders, `k = 5` required shares, max polynomial degree `k - 1 = 4` (Quartic), fault tolerance `T = 0`.

#### 5-of-5 — Case 0: 0 selected shares (Locked)

With no shares revealed, all 5 coefficients of the quartic polynomial remain free. Multiple independent degree-4 curves illustrate that every secret value remains possible.

![5-of-5 — 0 selected shares](docs/graphs/configurations/5-of-5/case-0.svg)

#### 5-of-5 — Case 1: 1 selected share (Locked)

Revealing the first share `K1 = (1, 311/40)` constrains one evaluation, leaving **4 free coefficients** (`5` possible `1`-holder subsets, `4` more share(s) needed).

![5-of-5 — 1 selected share](docs/graphs/configurations/5-of-5/case-1.svg)

#### 5-of-5 — Case 2: 2 selected shares (Locked)

Revealing the second share `K2 = (2, 202/25)` constrains one evaluation, leaving **3 free coefficients** (`10` possible `2`-holder subsets, `3` more share(s) needed).

![5-of-5 — 2 selected shares](docs/graphs/configurations/5-of-5/case-2.svg)

#### 5-of-5 — Case 3: 3 selected shares (Locked)

Revealing the third share `K3 = (3, 1643/200)` constrains one evaluation, leaving **2 free coefficients** (`10` possible `3`-holder subsets, `2` more share(s) needed).

![5-of-5 — 3 selected shares](docs/graphs/configurations/5-of-5/case-3.svg)

#### 5-of-5 — Case 4: 4 selected shares (Locked)

Revealing the fourth share `K4 = (4, 203/25)` leaves **1 free coefficient** (`5` possible subsets). Only 1 share short of threshold, multiple degree-4 curves still pass through all 4 points with different intercepts.

![5-of-5 — 4 selected shares](docs/graphs/configurations/5-of-5/case-4.svg)

#### 5-of-5 — Case 5: 5 selected shares (Unlocked)

Adding the fifth distinct share `K5 = (5, 59/8)` eliminates the final degree of freedom (`1` possible `5`-holder unlocking teams). Lagrange interpolation uniquely reconstructs the polynomial and recovers `S = 7`.

![5-of-5 — 5 selected shares](docs/graphs/configurations/5-of-5/case-5.svg)

<details>
<summary>Reveal synthetic 5-of-5 dataset and original polynomial (Answer Key)</summary>

- **Synthetic secret:** `S = 7`
- **Original polynomial:** `f(x) = 7 + 6/5x - 11/20x^2 + 7/50x^3 - 3/200x^4`
- **All 5 synthetic shares:** `K1=(1, 311/40), K2=(2, 202/25), K3=(3, 1643/200), K4=(4, 203/25), K5=(5, 59/8)`

</details>

</details>

<a id="config-2-of-6"></a>

<details>
<summary><strong>2-of-6</strong> — Linear (degree &le; 1, T = 4, 7 scenarios)</summary>

**Configuration:** `n = 6` holders, `k = 2` required shares, max polynomial degree `k - 1 = 1` (Linear), fault tolerance `T = 4`.

#### 2-of-6 — Case 0: 0 selected shares (Locked)

With no shares revealed, all 2 coefficients of the linear polynomial remain free. Multiple independent degree-1 curves illustrate that every secret value remains possible.

![2-of-6 — 0 selected shares](docs/graphs/configurations/2-of-6/case-0.svg)

#### 2-of-6 — Case 1: 1 selected share (Locked)

Revealing the first share `K1 = (1, 17/2)` leaves **1 free coefficient** (`6` possible subsets). Only 1 share short of threshold, multiple degree-1 curves still pass through all 1 points with different intercepts.

![2-of-6 — 1 selected share](docs/graphs/configurations/2-of-6/case-1.svg)

#### 2-of-6 — Case 2: 2 selected shares (Unlocked)

Adding the second distinct share `K2 = (2, 10)` eliminates the final degree of freedom (`15` possible `2`-holder unlocking teams). Lagrange interpolation uniquely reconstructs the polynomial and recovers `S = 7`.

![2-of-6 — 2 selected shares](docs/graphs/configurations/2-of-6/case-2.svg)

#### 2-of-6 — Case 3: 3 selected shares (Unlocked)

Threshold already satisfied (`K3 = (3, 23/2)` added, `20` possible subsets). Provides 1 consistency check against the reconstructed linear curve.

![2-of-6 — 3 selected shares](docs/graphs/configurations/2-of-6/case-3.svg)

#### 2-of-6 — Case 4: 4 selected shares (Unlocked)

Threshold already satisfied (`K4 = (4, 13)` added, `15` possible subsets). Provides 2 consistency checks against the reconstructed linear curve.

![2-of-6 — 4 selected shares](docs/graphs/configurations/2-of-6/case-4.svg)

#### 2-of-6 — Case 5: 5 selected shares (Unlocked)

Threshold already satisfied (`K5 = (5, 29/2)` added, `6` possible subsets). Provides 3 consistency checks against the reconstructed linear curve.

![2-of-6 — 5 selected shares](docs/graphs/configurations/2-of-6/case-5.svg)

#### 2-of-6 — Case 6: 6 selected shares (Unlocked)

Threshold already satisfied (`K6 = (6, 16)` added, `1` possible subsets). Provides 4 consistency checks against the reconstructed linear curve.

![2-of-6 — 6 selected shares](docs/graphs/configurations/2-of-6/case-6.svg)

<details>
<summary>Reveal synthetic 2-of-6 dataset and original polynomial (Answer Key)</summary>

- **Synthetic secret:** `S = 7`
- **Original polynomial:** `f(x) = 7 + 3/2x`
- **All 6 synthetic shares:** `K1=(1, 17/2), K2=(2, 10), K3=(3, 23/2), K4=(4, 13), K5=(5, 29/2), K6=(6, 16)`

</details>

</details>

<a id="config-3-of-6"></a>

<details>
<summary><strong>3-of-6</strong> — Quadratic (degree &le; 2, T = 3, 7 scenarios)</summary>

**Configuration:** `n = 6` holders, `k = 3` required shares, max polynomial degree `k - 1 = 2` (Quadratic), fault tolerance `T = 3`.

#### 3-of-6 — Case 0: 0 selected shares (Locked)

With no shares revealed, all 3 coefficients of the quadratic polynomial remain free. Multiple independent degree-2 curves illustrate that every secret value remains possible.

![3-of-6 — 0 selected shares](docs/graphs/configurations/3-of-6/case-0.svg)

#### 3-of-6 — Case 1: 1 selected share (Locked)

Revealing the first share `K1 = (1, 3)` constrains one evaluation, leaving **2 free coefficients** (`6` possible `1`-holder subsets, `2` more share(s) needed).

![3-of-6 — 1 selected share](docs/graphs/configurations/3-of-6/case-1.svg)

#### 3-of-6 — Case 2: 2 selected shares (Locked)

Revealing the second share `K2 = (2, 3/5)` leaves **1 free coefficient** (`15` possible subsets). Only 1 share short of threshold, multiple degree-2 curves still pass through all 2 points with different intercepts.

![3-of-6 — 2 selected shares](docs/graphs/configurations/3-of-6/case-2.svg)

#### 3-of-6 — Case 3: 3 selected shares (Unlocked)

Adding the third distinct share `K3 = (3, -1/5)` eliminates the final degree of freedom (`20` possible `3`-holder unlocking teams). Lagrange interpolation uniquely reconstructs the polynomial and recovers `S = 7`.

![3-of-6 — 3 selected shares](docs/graphs/configurations/3-of-6/case-3.svg)

#### 3-of-6 — Case 4: 4 selected shares (Unlocked)

Threshold already satisfied (`K4 = (4, 3/5)` added, `15` possible subsets). Provides 1 consistency check against the reconstructed quadratic curve.

![3-of-6 — 4 selected shares](docs/graphs/configurations/3-of-6/case-4.svg)

#### 3-of-6 — Case 5: 5 selected shares (Unlocked)

Threshold already satisfied (`K5 = (5, 3)` added, `6` possible subsets). Provides 2 consistency checks against the reconstructed quadratic curve.

![3-of-6 — 5 selected shares](docs/graphs/configurations/3-of-6/case-5.svg)

#### 3-of-6 — Case 6: 6 selected shares (Unlocked)

Threshold already satisfied (`K6 = (6, 7)` added, `1` possible subsets). Provides 3 consistency checks against the reconstructed quadratic curve.

![3-of-6 — 6 selected shares](docs/graphs/configurations/3-of-6/case-6.svg)

<details>
<summary>Reveal synthetic 3-of-6 dataset and original polynomial (Answer Key)</summary>

- **Synthetic secret:** `S = 7`
- **Original polynomial:** `f(x) = 7 - 24/5x + 4/5x^2`
- **All 6 synthetic shares:** `K1=(1, 3), K2=(2, 3/5), K3=(3, -1/5), K4=(4, 3/5), K5=(5, 3), K6=(6, 7)`

</details>

</details>

<a id="config-4-of-6"></a>

<details>
<summary><strong>4-of-6</strong> — Cubic (degree &le; 3, T = 2, 7 scenarios)</summary>

**Configuration:** `n = 6` holders, `k = 4` required shares, max polynomial degree `k - 1 = 3` (Cubic), fault tolerance `T = 2`.

#### 4-of-6 — Case 0: 0 selected shares (Locked)

With no shares revealed, all 4 coefficients of the cubic polynomial remain free. Multiple independent degree-3 curves illustrate that every secret value remains possible.

![4-of-6 — 0 selected shares](docs/graphs/configurations/4-of-6/case-0.svg)

#### 4-of-6 — Case 1: 1 selected share (Locked)

Revealing the first share `K1 = (1, 87/20)` constrains one evaluation, leaving **3 free coefficients** (`6` possible `1`-holder subsets, `3` more share(s) needed).

![4-of-6 — 1 selected share](docs/graphs/configurations/4-of-6/case-1.svg)

#### 4-of-6 — Case 2: 2 selected shares (Locked)

Revealing the second share `K2 = (2, 22/5)` constrains one evaluation, leaving **2 free coefficients** (`15` possible `2`-holder subsets, `2` more share(s) needed).

![4-of-6 — 2 selected shares](docs/graphs/configurations/4-of-6/case-2.svg)

#### 4-of-6 — Case 3: 3 selected shares (Locked)

Revealing the third share `K3 = (3, 113/20)` leaves **1 free coefficient** (`20` possible subsets). Only 1 share short of threshold, multiple degree-3 curves still pass through all 3 points with different intercepts.

![4-of-6 — 3 selected shares](docs/graphs/configurations/4-of-6/case-3.svg)

#### 4-of-6 — Case 4: 4 selected shares (Unlocked)

Adding the fourth distinct share `K4 = (4, 33/5)` eliminates the final degree of freedom (`15` possible `4`-holder unlocking teams). Lagrange interpolation uniquely reconstructs the polynomial and recovers `S = 7`.

![4-of-6 — 4 selected shares](docs/graphs/configurations/4-of-6/case-4.svg)

#### 4-of-6 — Case 5: 5 selected shares (Unlocked)

Threshold already satisfied (`K5 = (5, 23/4)` added, `6` possible subsets). Provides 1 consistency check against the reconstructed cubic curve.

![4-of-6 — 5 selected shares](docs/graphs/configurations/4-of-6/case-5.svg)

#### 4-of-6 — Case 6: 6 selected shares (Unlocked)

Threshold already satisfied (`K6 = (6, 8/5)` added, `1` possible subsets). Provides 2 consistency checks against the reconstructed cubic curve.

![4-of-6 — 6 selected shares](docs/graphs/configurations/4-of-6/case-6.svg)

<details>
<summary>Reveal synthetic 4-of-6 dataset and original polynomial (Answer Key)</summary>

- **Synthetic secret:** `S = 7`
- **Original polynomial:** `f(x) = 7 - 9/2x + 21/10x^2 - 1/4x^3`
- **All 6 synthetic shares:** `K1=(1, 87/20), K2=(2, 22/5), K3=(3, 113/20), K4=(4, 33/5), K5=(5, 23/4), K6=(6, 8/5)`

</details>

</details>

<a id="config-5-of-6"></a>

<details>
<summary><strong>5-of-6</strong> — Quartic (degree &le; 4, T = 1, 7 scenarios)</summary>

**Configuration:** `n = 6` holders, `k = 5` required shares, max polynomial degree `k - 1 = 4` (Quartic), fault tolerance `T = 1`.

#### 5-of-6 — Case 0: 0 selected shares (Locked)

With no shares revealed, all 5 coefficients of the quartic polynomial remain free. Multiple independent degree-4 curves illustrate that every secret value remains possible.

![5-of-6 — 0 selected shares](docs/graphs/configurations/5-of-6/case-0.svg)

#### 5-of-6 — Case 1: 1 selected share (Locked)

Revealing the first share `K1 = (1, 311/40)` constrains one evaluation, leaving **4 free coefficients** (`6` possible `1`-holder subsets, `4` more share(s) needed).

![5-of-6 — 1 selected share](docs/graphs/configurations/5-of-6/case-1.svg)

#### 5-of-6 — Case 2: 2 selected shares (Locked)

Revealing the second share `K2 = (2, 202/25)` constrains one evaluation, leaving **3 free coefficients** (`15` possible `2`-holder subsets, `3` more share(s) needed).

![5-of-6 — 2 selected shares](docs/graphs/configurations/5-of-6/case-2.svg)

#### 5-of-6 — Case 3: 3 selected shares (Locked)

Revealing the third share `K3 = (3, 1643/200)` constrains one evaluation, leaving **2 free coefficients** (`20` possible `3`-holder subsets, `2` more share(s) needed).

![5-of-6 — 3 selected shares](docs/graphs/configurations/5-of-6/case-3.svg)

#### 5-of-6 — Case 4: 4 selected shares (Locked)

Revealing the fourth share `K4 = (4, 203/25)` leaves **1 free coefficient** (`15` possible subsets). Only 1 share short of threshold, multiple degree-4 curves still pass through all 4 points with different intercepts.

![5-of-6 — 4 selected shares](docs/graphs/configurations/5-of-6/case-4.svg)

#### 5-of-6 — Case 5: 5 selected shares (Unlocked)

Adding the fifth distinct share `K5 = (5, 59/8)` eliminates the final degree of freedom (`6` possible `5`-holder unlocking teams). Lagrange interpolation uniquely reconstructs the polynomial and recovers `S = 7`.

![5-of-6 — 5 selected shares](docs/graphs/configurations/5-of-6/case-5.svg)

#### 5-of-6 — Case 6: 6 selected shares (Unlocked)

Threshold already satisfied (`K6 = (6, 26/5)` added, `1` possible subsets). Provides 1 consistency check against the reconstructed quartic curve.

![5-of-6 — 6 selected shares](docs/graphs/configurations/5-of-6/case-6.svg)

<details>
<summary>Reveal synthetic 5-of-6 dataset and original polynomial (Answer Key)</summary>

- **Synthetic secret:** `S = 7`
- **Original polynomial:** `f(x) = 7 + 6/5x - 11/20x^2 + 7/50x^3 - 3/200x^4`
- **All 6 synthetic shares:** `K1=(1, 311/40), K2=(2, 202/25), K3=(3, 1643/200), K4=(4, 203/25), K5=(5, 59/8), K6=(6, 26/5)`

</details>

</details>

<a id="config-2-of-7"></a>

<details>
<summary><strong>2-of-7</strong> — Linear (degree &le; 1, T = 5, 8 scenarios)</summary>

**Configuration:** `n = 7` holders, `k = 2` required shares, max polynomial degree `k - 1 = 1` (Linear), fault tolerance `T = 5`.

#### 2-of-7 — Case 0: 0 selected shares (Locked)

With no shares revealed, all 2 coefficients of the linear polynomial remain free. Multiple independent degree-1 curves illustrate that every secret value remains possible.

![2-of-7 — 0 selected shares](docs/graphs/configurations/2-of-7/case-0.svg)

#### 2-of-7 — Case 1: 1 selected share (Locked)

Revealing the first share `K1 = (1, 17/2)` leaves **1 free coefficient** (`7` possible subsets). Only 1 share short of threshold, multiple degree-1 curves still pass through all 1 points with different intercepts.

![2-of-7 — 1 selected share](docs/graphs/configurations/2-of-7/case-1.svg)

#### 2-of-7 — Case 2: 2 selected shares (Unlocked)

Adding the second distinct share `K2 = (2, 10)` eliminates the final degree of freedom (`21` possible `2`-holder unlocking teams). Lagrange interpolation uniquely reconstructs the polynomial and recovers `S = 7`.

![2-of-7 — 2 selected shares](docs/graphs/configurations/2-of-7/case-2.svg)

#### 2-of-7 — Case 3: 3 selected shares (Unlocked)

Threshold already satisfied (`K3 = (3, 23/2)` added, `35` possible subsets). Provides 1 consistency check against the reconstructed linear curve.

![2-of-7 — 3 selected shares](docs/graphs/configurations/2-of-7/case-3.svg)

#### 2-of-7 — Case 4: 4 selected shares (Unlocked)

Threshold already satisfied (`K4 = (4, 13)` added, `35` possible subsets). Provides 2 consistency checks against the reconstructed linear curve.

![2-of-7 — 4 selected shares](docs/graphs/configurations/2-of-7/case-4.svg)

#### 2-of-7 — Case 5: 5 selected shares (Unlocked)

Threshold already satisfied (`K5 = (5, 29/2)` added, `21` possible subsets). Provides 3 consistency checks against the reconstructed linear curve.

![2-of-7 — 5 selected shares](docs/graphs/configurations/2-of-7/case-5.svg)

#### 2-of-7 — Case 6: 6 selected shares (Unlocked)

Threshold already satisfied (`K6 = (6, 16)` added, `7` possible subsets). Provides 4 consistency checks against the reconstructed linear curve.

![2-of-7 — 6 selected shares](docs/graphs/configurations/2-of-7/case-6.svg)

#### 2-of-7 — Case 7: 7 selected shares (Unlocked)

Threshold already satisfied (`K7 = (7, 35/2)` added, `1` possible subsets). Provides 5 consistency checks against the reconstructed linear curve.

![2-of-7 — 7 selected shares](docs/graphs/configurations/2-of-7/case-7.svg)

<details>
<summary>Reveal synthetic 2-of-7 dataset and original polynomial (Answer Key)</summary>

- **Synthetic secret:** `S = 7`
- **Original polynomial:** `f(x) = 7 + 3/2x`
- **All 7 synthetic shares:** `K1=(1, 17/2), K2=(2, 10), K3=(3, 23/2), K4=(4, 13), K5=(5, 29/2), K6=(6, 16), K7=(7, 35/2)`

</details>

</details>

<a id="config-3-of-7"></a>

<details>
<summary><strong>3-of-7</strong> — Quadratic (degree &le; 2, T = 4, 8 scenarios)</summary>

**Configuration:** `n = 7` holders, `k = 3` required shares, max polynomial degree `k - 1 = 2` (Quadratic), fault tolerance `T = 4`.

#### 3-of-7 — Case 0: 0 selected shares (Locked)

With no shares revealed, all 3 coefficients of the quadratic polynomial remain free. Multiple independent degree-2 curves illustrate that every secret value remains possible.

![3-of-7 — 0 selected shares](docs/graphs/configurations/3-of-7/case-0.svg)

#### 3-of-7 — Case 1: 1 selected share (Locked)

Revealing the first share `K1 = (1, 3)` constrains one evaluation, leaving **2 free coefficients** (`7` possible `1`-holder subsets, `2` more share(s) needed).

![3-of-7 — 1 selected share](docs/graphs/configurations/3-of-7/case-1.svg)

#### 3-of-7 — Case 2: 2 selected shares (Locked)

Revealing the second share `K2 = (2, 3/5)` leaves **1 free coefficient** (`21` possible subsets). Only 1 share short of threshold, multiple degree-2 curves still pass through all 2 points with different intercepts.

![3-of-7 — 2 selected shares](docs/graphs/configurations/3-of-7/case-2.svg)

#### 3-of-7 — Case 3: 3 selected shares (Unlocked)

Adding the third distinct share `K3 = (3, -1/5)` eliminates the final degree of freedom (`35` possible `3`-holder unlocking teams). Lagrange interpolation uniquely reconstructs the polynomial and recovers `S = 7`.

![3-of-7 — 3 selected shares](docs/graphs/configurations/3-of-7/case-3.svg)

#### 3-of-7 — Case 4: 4 selected shares (Unlocked)

Threshold already satisfied (`K4 = (4, 3/5)` added, `35` possible subsets). Provides 1 consistency check against the reconstructed quadratic curve.

![3-of-7 — 4 selected shares](docs/graphs/configurations/3-of-7/case-4.svg)

#### 3-of-7 — Case 5: 5 selected shares (Unlocked)

Threshold already satisfied (`K5 = (5, 3)` added, `21` possible subsets). Provides 2 consistency checks against the reconstructed quadratic curve.

![3-of-7 — 5 selected shares](docs/graphs/configurations/3-of-7/case-5.svg)

#### 3-of-7 — Case 6: 6 selected shares (Unlocked)

Threshold already satisfied (`K6 = (6, 7)` added, `7` possible subsets). Provides 3 consistency checks against the reconstructed quadratic curve.

![3-of-7 — 6 selected shares](docs/graphs/configurations/3-of-7/case-6.svg)

#### 3-of-7 — Case 7: 7 selected shares (Unlocked)

Threshold already satisfied (`K7 = (7, 63/5)` added, `1` possible subsets). Provides 4 consistency checks against the reconstructed quadratic curve.

![3-of-7 — 7 selected shares](docs/graphs/configurations/3-of-7/case-7.svg)

<details>
<summary>Reveal synthetic 3-of-7 dataset and original polynomial (Answer Key)</summary>

- **Synthetic secret:** `S = 7`
- **Original polynomial:** `f(x) = 7 - 24/5x + 4/5x^2`
- **All 7 synthetic shares:** `K1=(1, 3), K2=(2, 3/5), K3=(3, -1/5), K4=(4, 3/5), K5=(5, 3), K6=(6, 7), K7=(7, 63/5)`

</details>

</details>

<a id="config-4-of-7"></a>

<details>
<summary><strong>4-of-7</strong> — Cubic (degree &le; 3, T = 3, 8 scenarios)</summary>

**Configuration:** `n = 7` holders, `k = 4` required shares, max polynomial degree `k - 1 = 3` (Cubic), fault tolerance `T = 3`.

#### 4-of-7 — Case 0: 0 selected shares (Locked)

With no shares revealed, all 4 coefficients of the cubic polynomial remain free. Multiple independent degree-3 curves illustrate that every secret value remains possible.

![4-of-7 — 0 selected shares](docs/graphs/configurations/4-of-7/case-0.svg)

#### 4-of-7 — Case 1: 1 selected share (Locked)

Revealing the first share `K1 = (1, 87/20)` constrains one evaluation, leaving **3 free coefficients** (`7` possible `1`-holder subsets, `3` more share(s) needed).

![4-of-7 — 1 selected share](docs/graphs/configurations/4-of-7/case-1.svg)

#### 4-of-7 — Case 2: 2 selected shares (Locked)

Revealing the second share `K2 = (2, 22/5)` constrains one evaluation, leaving **2 free coefficients** (`21` possible `2`-holder subsets, `2` more share(s) needed).

![4-of-7 — 2 selected shares](docs/graphs/configurations/4-of-7/case-2.svg)

#### 4-of-7 — Case 3: 3 selected shares (Locked)

Revealing the third share `K3 = (3, 113/20)` leaves **1 free coefficient** (`35` possible subsets). Only 1 share short of threshold, multiple degree-3 curves still pass through all 3 points with different intercepts.

![4-of-7 — 3 selected shares](docs/graphs/configurations/4-of-7/case-3.svg)

#### 4-of-7 — Case 4: 4 selected shares (Unlocked)

Adding the fourth distinct share `K4 = (4, 33/5)` eliminates the final degree of freedom (`35` possible `4`-holder unlocking teams). Lagrange interpolation uniquely reconstructs the polynomial and recovers `S = 7`.

![4-of-7 — 4 selected shares](docs/graphs/configurations/4-of-7/case-4.svg)

#### 4-of-7 — Case 5: 5 selected shares (Unlocked)

Threshold already satisfied (`K5 = (5, 23/4)` added, `21` possible subsets). Provides 1 consistency check against the reconstructed cubic curve.

![4-of-7 — 5 selected shares](docs/graphs/configurations/4-of-7/case-5.svg)

#### 4-of-7 — Case 6: 6 selected shares (Unlocked)

Threshold already satisfied (`K6 = (6, 8/5)` added, `7` possible subsets). Provides 2 consistency checks against the reconstructed cubic curve.

![4-of-7 — 6 selected shares](docs/graphs/configurations/4-of-7/case-6.svg)

#### 4-of-7 — Case 7: 7 selected shares (Unlocked)

Threshold already satisfied (`K7 = (7, -147/20)` added, `1` possible subsets). Provides 3 consistency checks against the reconstructed cubic curve.

![4-of-7 — 7 selected shares](docs/graphs/configurations/4-of-7/case-7.svg)

<details>
<summary>Reveal synthetic 4-of-7 dataset and original polynomial (Answer Key)</summary>

- **Synthetic secret:** `S = 7`
- **Original polynomial:** `f(x) = 7 - 9/2x + 21/10x^2 - 1/4x^3`
- **All 7 synthetic shares:** `K1=(1, 87/20), K2=(2, 22/5), K3=(3, 113/20), K4=(4, 33/5), K5=(5, 23/4), K6=(6, 8/5), K7=(7, -147/20)`

</details>

</details>


---

## Lagrange Interpolation

$$
f(x) = \sum_{i=1}^{k} y_i \prod_{j \ne i} \frac{x - x_j}{x_i - x_j}, \qquad S = f(0) = \sum_{i=1}^{k} y_i \prod_{j \ne i} \frac{-x_j}{x_i - x_j}
$$

### Worked Numerical Example (`3-of-5` Quadratic)

For $f(x) = 7 - 2x + x^2$ (`S = 7`), holders `K1=(1, 6)`, `K2=(2, 7)`, `K4=(4, 15)` reconstruct:

| Holder | $x_i$ | $y_i$ | $L_i(0)$ | $y_i \cdot L_i(0)$ |
|---|---:|---:|---:|---:|
| `K1` | `1` | `6` | $\frac{8}{3}$ | `16` |
| `K2` | `2` | `7` | `-2` | `-14` |
| `K4` | `4` | `15` | $\frac{1}{3}$ | `5` |

$$
S = 16 - 14 + 5 = 7
$$

---

## Finite-Field Cryptography

In prime finite field $GF(p)$, given $m < k$ distinct shares, the number of compatible degree $\le k - 1$ polynomials is $p^{k-m}$, with $p^{k-m-1}$ compatible polynomials for every candidate secret $S' \in GF(p)$:

- In $GF(17)$ for `5-of-7`: at $m = 4$, there are $17^{5-4} = 17$ compatible polynomials ($1$ per secret). At $m = 5$, only $1$ polynomial and $1$ secret remain.
- **Worked `GF(17)` Example:** $f(x) = 7 + 3x + 5x^2 + 2x^3 + 11x^4 \pmod{17}$ gives `K1=(1, 11)`, `K2=(2, 4)`, `K3=(3, 3)`, `K4=(4, 0)`, `K5=(5, 13)`, `K6=(6, 1)`, `K7=(7, 0)`. `reconstruct(pts[:5], 5, 17)` returns `7`.

![Discrete Finite Field GF(17)](docs/graphs/finite-field.svg)

![Possible Secrets Before vs After Reconstruction](docs/graphs/possible-secrets-before-after.svg)

---

## Security Guarantees and Limitations

- **Implemented (Educational):** Exact `GF(p)` arithmetic, `secrets.randbelow` coefficient sampling in `vault7_math.field`, duplicate/inconsistent share rejection, and candidate curves constructed independently of the hidden secret.
- **Planned (Future Milestones):** Production 256-bit+ finite-field SSS, AES-256-GCM payload encryption, custodian authentication, and Verifiable Secret Sharing (commitments) to identify specific malicious shares.

---

## Fault Tolerance and Redundancy

Fault tolerance $T = n - k$ measures unavailable-holder tolerance (not automatic protection against corrupted shares):

![Fault Tolerance Comparison](docs/graphs/fault-tolerance.svg)

---

## System Architecture & Technology Stack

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

- **Stack:** Python, Streamlit (`>=1.40`), Plotly (`>=5.24`), NumPy (`>=1.26`), `fractions.Fraction`, `secrets.randbelow`, `pytest`, and `streamlit.testing.v1.AppTest`.

---

## Application Screenshots

> **Environment Note:** Automated browser screenshot capture (`chrome_devtools` MCP / headless Chrome `--screenshot`) was unavailable in this Windows environment, so rendered screenshots under `docs/screenshots/` are omitted rather than fabricated. All 5 Streamlit views were verified programmatically via `streamlit.testing.v1.AppTest` and live HTTP `200` server checks.

---

## Installation, Testing & Roadmap

```powershell
git clone https://github.com/HarshmShah0106/Vault7.git
cd Vault7
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m streamlit run app.py
```

Regenerate all 110 scenario SVGs + supporting SVGs, and run tests:

```powershell
.\.venv\Scripts\python.exe scripts\generate_readme_graphs.py
.\.venv\Scripts\python.exe -m pytest -v
```

**References:** Adi Shamir, *"How to Share a Secret"*, CACM 22(11), 1979; NIST SP 800-57.
