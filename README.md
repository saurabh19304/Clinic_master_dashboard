# Welldone Health — Master Dashboard Frontend

## Project Overview
This repository contains the standalone frontend application being developed for the **Welldone Health Master Dashboard**. The dashboard is intended to provide healthcare professionals and clinical administrators (such as doctors and clinic managers) with an interactive operational workspace, including clinical and operational metrics, appointment information, analytics visualizations, service shortcuts, and an integrated clinical AI assistant.

---

## Architecture Overview

The Master Dashboard is built as a standalone, greenfield Single Page Application (SPA):

```text
Master Dashboard Frontend
        ↓
Master Dashboard Backend / BFF (/apiV1/master-dashboard/...)
        ↓
Core / other services
```

- **Backend Separation**: The frontend communicates **exclusively** with its dedicated Master Dashboard Backend / BFF. It does not call Core directly.
- **Legacy OPD Decoupling**: The legacy OPD frontend and APIs serve solely as historical reference implementations and are **NOT** the permanent API contract.

---

## Current Status

### Implemented (Done)
- **Framework & Tooling**: Vite 8, React 19, TypeScript, Tailwind CSS v4, ESLint.
- **State & Transport**: Centralized Axios client (`apiClient`) with Bearer token interceptor, TanStack Query v5 provider (`QueryProvider`), and Zustand client stores.
- **Routing & Shell**: React Router DOM tree with public `/login` and protected routes (`/dashboard`, `/users`, `/groups`, `/departments`, `/staff`, `/doctors`, `/permissions`, `/services`) wrapped in persistent `ProtectedAppShell` (collapsible sidebar + header).
- **Authentication Provider Abstraction**:
  - `AuthProvider` pluggable contract separating UI from authentication implementations.
  - `realAuthProvider` integrating with Core `POST /token/` and `POST /apiV1/refresh/`.
  - `mockAuthProvider` providing offline development authentication with synthetic tokens.
  - Development personas (`DEV_USERS`) with strict isolation (`VITE_USE_MOCK_AUTH=true`).
- **Data Layer Contracts**:
  - `context.types.ts`, `dashboard.service.ts`, `useDashboardContext.ts` for `/context/`
  - `permissions.types.ts`, `permissions.service.ts`, `useDashboardPermissions.ts` for `/permissions/`
  - `modules.types.ts`, `modules.service.ts`, `useDashboardModules.ts` for `/modules/`
  - `summary.types.ts`, `summary.service.ts`, `useDashboardSummary.ts` for `/summary/`

### Currently Under Design
- **Authenticated Dashboard Context**: Hydration of authenticated user identity, doctor profile, active role, and branch memberships.
- **Facility Context Resolution**: Gateway guard (`FacilityContextGuard`) between authentication and layout shell.
- **Multi-Facility Selection Flow**: Clean selection UX when accounts have multiple assigned clinics/hospitals and no default active facility.

### Not Yet Confirmed (Backend Decision Required)
- **Production Facility Switching Contract**: `[UNKNOWN / BACKEND DECISION]`. The backend team has not yet confirmed whether facility switching uses a dedicated BFF endpoint, session cookie update, context header, or scoped token issuance.
- **Gateway Context Transport**: Final semantics for propagating tenant/facility context to downstream microservices.

### Explicit Non-Goals (Not in this step)
- User registration / signup flows
- User and team management
- User groups and department configuration
- RBAC and permission policy redesign
- Dashboard visual redesign
- Inpatient Department (IPD) clinical workflows

---

## Technology Stack

### Currently Installed & Active
Verified against [package.json](package.json):
- **Core Framework**: React 19 (`react`, `react-dom`)
- **Routing**: React Router DOM v7 (`react-router-dom`)
- **Build Tool & Dev Server**: Vite (`vite`, `@vitejs/plugin-react`)
- **Language**: TypeScript (`typescript`)
- **Styling**: Tailwind CSS v4 (`tailwindcss`, `@tailwindcss/vite`)
- **UI Primitives**: `@base-ui/react` (shadcn/Base UI Nova style) + `lucide-react`
- **Client State**: Zustand (`zustand`)
- **Server State & Caching**: TanStack Query v5 (`@tanstack/react-query`)
- **HTTP Transport**: Axios (`axios`)
- **Analytics & Charting**: Recharts (`recharts`)
- **Dashboard Grid Engine**: `react-grid-layout`
- **Code Quality**: ESLint (`eslint`)

---

## Getting Started

### Prerequisites
- Node.js 22.x or compatible current LTS release supported by the project's tooling
- npm 10.x or compatible version

### Installation
Clone the repository, switch to the active development branch, and install dependencies:

```bash
npm install
```

### Running Locally
Start the local Vite development server:

```bash
npm run dev
```

Open your browser at the local URL printed in the terminal (typically `http://localhost:5173`).

---

## Available Scripts

The following npm scripts are defined in [package.json](package.json):

* `npm run dev` — Starts the local Vite development server with Hot Module Replacement (HMR).
* `npm run build` — Runs the TypeScript project build check (`tsc -b`) and compiles production-ready static assets via Vite (`vite build`) into `dist/`.
* `npm run lint` — Runs ESLint across the project (`eslint .`) to verify code quality and style rules.
* `npm run preview` — Starts a local static web server to preview the production bundle generated in `dist/`.

---

## Project Structure

Current repository file tree:

```text
Master-Dashboard-Frontend/
├── docs/
│   └── frontend-foundation.md    # Canonical frontend architecture and decisions
├── public/
│   ├── favicon.svg               # Application favicon
│   └── icons.svg                 # SVG sprite asset
├── src/
│   ├── assets/                   # Temporary Vite starter assets
│   │   ├── hero.png
│   │   ├── react.svg
│   │   └── vite.svg
│   ├── App.tsx                   # Root placeholder component
│   ├── index.css                 # Global stylesheet with Tailwind CSS v4 import
│   └── main.tsx                  # Application entry point and DOM root mount
├── .gitignore                    # Git ignore definitions for Node, Vite, and OS files
├── eslint.config.js              # ESLint configuration
├── index.html                    # Single-page application HTML entry document
├── package-lock.json             # Deterministic npm dependency lockfile
├── package.json                  # Project manifest, dependencies, and scripts
├── README.md                     # Documentation entry point (this file)
├── tsconfig.app.json             # TypeScript configuration for application code
├── tsconfig.json                 # TypeScript project reference root
├── tsconfig.node.json            # TypeScript configuration for build/node tools
└── vite.config.ts                # Vite build configuration with React and Tailwind plugins
```

---

## Documentation

The `docs/` directory maintains detailed architectural and technical documentation:

* **[docs/frontend-foundation.md](docs/frontend-foundation.md)**: The authoritative source of truth for frontend foundation decisions. Contains the project purpose, detailed scope boundaries, framework rationale, technology selections, rationale for not using Ant Design, and architectural rules governing state and data flow.

---

## Development Principles

All contributions to this repository should follow the principles established in [docs/frontend-foundation.md](docs/frontend-foundation.md):

1. **Figma is the UI Source of Truth**: Component visual fidelity, spacing, colors, border radii, and shadows should mirror the approved Figma console designs.
2. **State Separation**: Keep client/UI state separate from server/remote state. Zustand is intended for client/UI state, while TanStack Query is intended for server state.
3. **Decoupled HTTP Transport**: Keep network transport configuration (Axios) separated from data-fetching queries (TanStack Query). UI components should consume typed service hooks rather than making raw HTTP calls.
4. **Prefer Reusable Primitives**: Build custom Welldone domain components on top of copy-owned accessible primitives (`shadcn/ui`), avoiding bulky third-party component suites.
5. **Avoid Premature Abstractions**: Implement clear, maintainable solutions tailored to actual dashboard requirements without over-engineering.
6. **Keep Backend Details Out of UI**: Keep API contract transformation, header management, and data formatting inside the dedicated service layer.
7. **No Ant Design**: Do not introduce Ant Design into this codebase.
8. **Decoupled from Legacy Monolith**: This frontend is a standalone, greenfield repository and should remain architecturally independent from the legacy OPD system.

---

## Development Workflow

The development workflow adheres to a four-stage process:

$$\text{Understand} \longrightarrow \text{Validate} \longrightarrow \text{Design} \longrightarrow \text{Implement}$$

1. **Understand**: Review Figma mockups, functional expectations, and component boundaries.
2. **Validate**: Verify constraints, environment dependencies, and architectural rules.
3. **Design**: Document data models, component interfaces, and state boundaries before writing code.
4. **Implement**: Code the validated feature, ensuring type safety, linting compliance, and clean build output.

---

## Architecture Documentation
For comprehensive details regarding architectural decisions, library responsibilities, and implementation constraints, refer directly to:
👉 **[docs/frontend-foundation.md](docs/frontend-foundation.md)**

---

## Important Notes
* **Backend API & Authentication Contracts**: Backend endpoints, authentication flows (JWT/cookie session), and Role-Based Access Control (RBAC) permission contracts are not finalized yet. Frontend development should not invent speculative backend contracts.
* **Component Additions**: New libraries should be evaluated against the foundation document before installation.
