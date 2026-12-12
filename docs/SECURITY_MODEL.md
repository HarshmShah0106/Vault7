# Security Model & Boundaries

## 1. Environment Separation

Vault7 strictly separates:
1. **Educational Laboratory**: Synthetic values, frontend-only threshold simulation, and visual demonstrations.
2. **Production Master Vault (Future Tasks)**: Real encrypted secrets, finite-field shares, and access control.

Educational demonstration data must never be mixed with real cryptographic material.

## 2. Task 1 Security Practices

- **No hardcoded secrets**: `.env` is ignored via `.gitignore`; `.env.example` contains placeholders only.
- **No fake cryptography**: Task 1 does not simulate key generation or claim production security.
- **No sensitive browser storage**: Only UI theme (`dark`/`light`) is persisted in `localStorage`.
- **Restricted CORS**: Backend allows only configured local development origins (`http://localhost:5173`, `http://127.0.0.1:5173`).
- **Centralized error handling**: Unhandled backend exceptions return generic error envelopes without stack traces.
- **Input validation**: Enforced via Pydantic on the backend and `validateThresholdConfig` on the frontend (`2 <= k <= n <= 100`).

## 3. Future Security Controls (Tasks 2+)

- Cryptographically secure randomness (`secrets` module / CSPRNG) for polynomial coefficients.
- Exact prime finite-field arithmetic `GF(p)` to avoid floating-point side channels.
- AES-256-GCM authenticated encryption for vault payloads.
- Authorized threshold resharing protocol when modifying `(k, n)` on an existing vault.
- Non-sensitive, tamper-evident audit logging.
