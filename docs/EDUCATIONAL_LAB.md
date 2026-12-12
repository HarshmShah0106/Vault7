# Educational Laboratory Guide

## 1. Structure of the Cryptography Lab

- **Threshold Simulator** (`/lab/threshold-simulator`): Dynamic `(k, n)` quorum configuration (`2 <= k <= n <= 100`), `BigInt` combinations, and interactive holder selection.
- **Foundations** (`/lab/foundations`): 7-chapter interactive learning path from Cartesian coordinates to generalized `(k, n)` threshold mathematics, plus optional Knowledge Checks.
- **Polynomial Visualizer** (`/lab/polynomials`): Graph-first Plotly explorer with presets, dynamic coefficient controls, ambiguity `lambda` slider, and the Guided 4-versus-5 Demonstration.
- **Finite Fields** (`/lab/finite-fields`): Modular arithmetic calculator, circular number wheel, and side-by-side Real vs. `GF(p)` polynomial comparison.

## 2. Frontend vs. Backend Responsibilities

- **Frontend (`frontend/src/math/`)**: Runs all interactive slider evaluations, Horner's method curve sampling, alternative polynomial construction, and small-prime finite-field arithmetic in pure TypeScript so slider updates are instantaneous with zero network latency.
- **Backend (`backend/app/api/v1/endpoints/lab.py`)**: Provides `POST /api/v1/lab/verify-polynomial` powered by **SymPy** for optional symbolic verification without burdening interactive UI controls.

## 3. Security Isolation

All values in Task 2 are synthetic. No production vault keys, real shares, or AES-256-GCM payloads are generated, stored, or exposed.
