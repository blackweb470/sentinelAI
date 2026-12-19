# Web-Based AI-Powered Cybersecurity Threat Detection and Prevention System

> Igbinedion University, Okada — Department of Computer Science  
> **Supervisor:** Dr. Harry Omorogbe

This repository follows a **two-phase staged build**:

1. **Phase 1 — Interactive Prototype (Demo Data First):** Build every screen, role flow, chart, simulator, and admin control using typed mock data behind a clean service layer.
2. **Phase 2 — Production Backend, Database & AI Engine:** Swap the demo service layer for a real database (SQLite/MySQL or Supabase Postgres), server-side RBAC, offline-trained Python `scikit-learn` Random Forest model, live CSV/replay processing, and lab-safe prevention.

---

## Is Login and Registration Required?

| Feature | Required? | Basis | Details |
| :--- | :---: | :---: | :--- |
| **Login (Sign In)** | **Yes — Required** | `(P)` Proposal (`FR1`, Sec. 5, 10, 13.1) | Every user must sign in with an account. Access is strictly role-based (`administrator` or `analyst`). Repeated failed attempts trigger account lockout, and every sign-in is recorded in `audit_logs`. |
| **Public Registration (Sign Up)** | **No — Excluded** | `(P)/(S)` Sec. 5.2, 10, 13.2 | Open self-registration is **not** part of the spec. Only an **Administrator** can create, disable, or assign roles to accounts inside **User Management** (least-privilege security control). |

> **Demo UX tip:** For Phase 1 presentations, you can include quick *Sign in as Admin* / *Sign in as Analyst* buttons on the Login screen, and keep account creation inside **User Management** (optionally adding a *Request Access* note on Login that does not auto-create accounts).

---

## System Roles & Permissions

- **Administrator:** Manages users, thresholds, response rules, dataset imports/replays, model versions, response approvals, and audit logs.
- **Security Analyst:** Reviews alerts, investigates event details and feature-importance explanations, updates incident status, adds notes, proposes responses, and downloads reports.
- **Monitoring Engine** *(system component, not a user)*: Validates/preprocesses events, runs the AI model, calculates risk scores, and creates alerts.

---

## Core Workflows

### 1. Detection Flow `(P)`
1. Administrator configures data sources, detection thresholds, and response rules.
2. Events enter via **CSV Upload** or **Dataset Replay** (web-only constraint — no live packet sniffing).
3. Preprocessing transforms raw records into model-ready features.
4. AI model classifies activity and assigns a risk score (`0.00–1.00`) + top contributing features.
5. Events crossing the alert threshold appear on the Dashboard and Alert List.

### 2. Response Flow `(P & S)`
1. An Analyst/Admin proposes a response (`flag` or `block_test_source`), or a response rule suggests one.
2. Action stays `proposed` until an **Administrator approves** it.
3. Approved actions run in **Simulation Mode** first, then lab-only test-source blocking with an expiry time (`expires_at`).
4. Administrator can **revert** any action at any time.
5. Every step is appended to `audit_logs`.

---

## Staged Build Process

### Phase 1 — Full Prototype with Demo Data

| Stage | Name | Scope & Deliverables |
| :--- | :--- | :--- |
| **1.1** | Foundation & Auth | App shell (sidebar/topbar), theme, Login page with lockout simulation, demo role switcher (`Admin` / `Analyst`), route guards matching the permission matrix. |
| **1.2** | Seed Data & Service Layer | Typed mock stores mirroring all 11 database tables (`users`, `data_sources`, `events`, `alerts`, `incident_notes`, `settings`, `response_rules`, `response_actions`, `blocked_sources`, `model_versions`, `audit_logs`) behind swappable services. |
| **1.3** | Dashboard & Charts | KPI cards, Alerts Over Time chart, Risk Score Distribution, Status Counts (`FR14`), Recent High-Risk Alerts table, Active Model badge, Replay status strip. |
| **1.4** | Import, Replay & Event History | CSV upload validator & preview, interactive Replay Engine (Play/Pause/Stop/Speed streaming into Dashboard & Alerts), searchable/filterable Event History + raw feature drawer. |
| **1.5** | Alert Investigation & Explainability | Filterable Alert List, Alert Detail with risk score gauge, Random Forest feature-importance bars, status transitions (`new`, `investigating`, `resolved`, `false_positive`), Incident Notes thread, *Propose Response* form. |
| **1.6** | Response Rules, Approvals & Settings | Configurable alert/high-risk threshold sliders, Simulation vs. Lab Blocking toggle, Rule Builder, Pending Approvals queue (Approve/Reject), Blocked Test Sources list with expiry & Revert button. |
| **1.7** | Admin & Reporting Screens | Model Management (versions, Precision/Recall/F1/FPR, confusion matrix), User Management (create/disable/assign role), searchable append-only Audit Log, downloadable Reports (CSV/JSON). |

### Phase 2 — Database, Backend Services, ML Pipeline & Hardening

| Stage | Name | Scope & Deliverables |
| :--- | :--- | :--- |
| **2.1** | Database & Persistence | Create the 11 normalized tables (SQLite/MySQL per doc or Supabase Postgres with migrations & RLS). Seed initial admin account and default settings. |
| **2.2** | Real Auth & Server-Side RBAC | Salted password hashing (or Supabase Auth), session enforcement, server-side role checks on every route/action (`FR1`), real login lockout tracking, append-only `audit_logs`. |
| **2.3** | Offline Python ML Pipeline | Finalize dataset (UNSW-NB15, CICIDS2017, or CSIC 2010), clean & split (train/val/test), train Random Forest (`scikit-learn`), evaluate (Precision, Recall, F1, Confusion Matrix, FPR), export pipeline with `joblib`, register in `model_versions`. |
| **2.4** | Scoring & Replay Backend | Python inference API exposing `predict()`, real validated CSV import (file type/size/columns, never executed), background replay worker (optionally managed with `supervisord` in Linux deployments). |
| **2.5** | Lab-Safe Prevention & Testing | Connect Simulation Mode → isolated lab test-source blocking with TTL expiry & reversal. Execute all 6 required tests: **Unit, Integration, Usability, Security, Model Evaluation, Prevention Safety**. |
| **2.6** | Deliverables & Defence Prep | Produce UML diagrams (Use-Case, Activity, Sequence x2, Class, System Architecture, ER), Chapters 1–5 documentation, evaluation report, test report, and short user guide. |

---

## Service Layer Contract (Phase 1 → Phase 2 Swap)

UI components never touch mock data or the database directly. All data flows through:

- `authService` — sign in, sign out, lockout check, current role, admin user creation
- `eventsService` — event search/filter, CSV import, replay control
- `alertsService` — alert queries, detail + feature importances, status updates, notes
- `responseService` — rules, proposals, approvals, rejections, reversals, blocked sources
- `settingsService` — thresholds & simulation mode toggle
- `modelsService` — model versions, metrics, confusion matrix, active model
- `auditService` — append-only event logging & search
- `reportsService` — alert summary & incident history exports

---

## Open Decisions Before Starting Phase 1.1

- **Backend / "Supervisor" stack:** Confirm whether Phase 2 uses **Supabase** (Postgres + Auth), **`supervisord`** (process manager for Python services), or **Flask/Django + SQLite/MySQL**. *(Check with Dr. Harry Omorogbe before changing any `(P)` proposal items.)*
- **Dataset schema:** Pick **UNSW-NB15** (recommended: 49 features, 9 attack types), **CICIDS2017**, or **CSIC 2010**.
- **Phase 1 frontend stack:** **React + Vite + TypeScript** (via `pnpm`) for the interactive demo prototype, or **Python Flask/Django templates** from the start.
