# HIREME

> **Your Time. Your Skills. Your Earning Opportunities.**

HIREME is an India-wide workforce and services marketplace connecting eligible individuals (18+) who want to monetize their time and skills with individuals, households, and businesses seeking physical or digital services.

---

## Core Marketplace Engines

1. **Service Marketplace** — Workers publish priced service packages (fixed, hourly, daily, per task, per unit, package, or custom quotation) that customers can discover and book.
2. **Task Marketplace** — Customers post immediate, scheduled, one-time, recurring, or multi-worker requirements; eligible available workers apply with quotations or alternative schedules.
3. **Business Workforce Marketplace** — Organizations manage authorized team members, shifts, bulk headcount requirements, attendance, and recurring engagements.

All three engines share unified user profiles, 5-tier granular verification, availability scheduling, immutable booking records, transaction-linked reviews, and ledger-backed settlements.

---

## Approved Technology Stack

| Layer | Technology | Role |
|---|---|---|
| **Frontend** | React, TypeScript, Vite, Modular CSS | Mobile-first responsive SPA hosted on GitHub Pages |
| **Backend** | Google Apps Script (`.gs` Web App `/exec`) | Modular monolith API, validation, RBAC, orchestration |
| **Database** | Google Sheets (via `Database.gs` abstraction) | Relational tabular store with `LockService` and batch I/O |
| **Storage** | Google Drive | Segregated `PUBLIC/`, `PRIVATE/`, `TRANSACTIONS/`, `SYSTEM/` folders |
| **Auth & Meetings** | Google Identity Services, Google Calendar + Meet | Server-side ID token verification and automated Meet links |
| **Payments** | Approved Indian Marketplace Payment Provider | Compliant split/marketplace settlement and signed webhooks |
| **CI/CD** | GitHub Actions + `@google/clasp` | Automated frontend test/deploy and controlled backend releases |

> **Architectural Boundary:** Express.js, Node.js production servers, Firebase Auth/Firestore, Supabase, and MongoDB are explicitly excluded unless formally approved in a future migration stage.

---

## Repository Structure

```text
hireme/
├── frontend/               # React + TypeScript + Vite SPA
│   ├── public/             # Static images, illustrations, icons
│   └── src/                # app, components, layouts, pages, features, hooks, services, api, stores, types, utils, styles
├── backend/                # Google Apps Script modular monolith
│   ├── src/                # 24 .gs modules (Core, Router, Auth, Database, Security, domain services)
│   └── appsscript.json     # GAS manifest & scopes
├── config/                 # Environment template & feature flags (no secrets)
├── docs/                   # PRD, architecture, DB schema, API contract, security policy
├── tests/                  # Frontend unit tests, GAS backend smoke tests, GAS /exec integration PoC
├── .github/workflows/      # GitHub Actions pipelines for frontend tests and GitHub Pages deploy
├── .gitignore
├── package.json
└── README.md
