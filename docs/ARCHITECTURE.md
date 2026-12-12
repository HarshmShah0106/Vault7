# Vault7 Architecture

## High-Level System Architecture

Vault7 is organized as a decoupled full-stack application with strict boundaries between the **Educational Laboratory** and **Production Vault** modules.

```mermaid
flowchart LR
  User["User / Key Holder"] --> UI["React + TypeScript SPA (Vite)"]
  UI -->|"GET /api/v1/health, /info"| API["FastAPI v1 Router"]
  API --> Core["Core Config, Logging, Exceptions"]
  API --> DB["SQLAlchemy + Alembic"]
  DB --> PG[("PostgreSQL")]

  subgraph Future["Planned Backend Modules (Task 2+)"]
    Math["mathematics/ (GF(p), Lagrange)"]
    Crypto["cryptography/ (SSS, AES-256-GCM)"]
    Vault["vault/ & authentication/ & audit/"]
  end
```

## Frontend Structure (`frontend/src/`)

- `layouts/AppLayout.tsx`: Collapsible sidebar, mobile drawer, theme toggle, explanation mode toggle, and live API status badge.
- `pages/`: Route-level views (`OverviewPage`, `FoundationsPage`, `ThresholdSimulatorPage`, `DocumentationPage`, `SettingsPage`, and `UnderDevelopmentPage`).
- `features/threshold/`: Dynamic `(k, n)` configuration panel and interactive threshold simulator.
- `components/education/`: Reusable learning components (`ConceptCard`, `FormulaContainer`, `ExpandableTechnical`, `SecurityNote`, `StepWalkthrough`, `ModeToggle`).
- `utils/combinations.ts`: Exact `BigInt` combination calculator `C(n, k)` and threshold validation (`2 <= k <= n <= 100`).
- `services/api.ts`: Typed fetch client for `/api/v1/health` and `/api/v1/info`.

## Backend Structure (`backend/app/`)

- `main.py`: FastAPI factory with restricted CORS, structured logging, and centralized exception handlers.
- `core/config.py`: `pydantic-settings` environment loader.
- `core/logging.py`: Structured JSON formatter without sensitive payload logging.
- `core/exceptions.py`: Unified error envelope (`Vault7Exception`, validation, and 500 handler).
- `database/session.py`: Lazy SQLAlchemy engine/session setup and non-blocking `check_database_status()`.
- `alembic/`: Migration infrastructure initialized without premature vault tables.
- `cryptography/`, `mathematics/`, `authentication/`, `vault/`, `audit/`: Reserved package boundaries for upcoming tasks.
