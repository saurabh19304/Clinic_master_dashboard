# Welldone Health — Master Dashboard Frontend

## Project Overview
This repository contains the standalone frontend application being developed for the **Welldone Health Master Dashboard**. The dashboard is intended to provide healthcare professionals and clinical administrators (such as doctors and clinic managers) with an interactive operational workspace, including clinical and operational metrics, appointment information, analytics visualizations, service shortcuts, and an integrated clinical AI assistant.

---

## Current Status
The project is in its early setup phase. The current repository contains the initial frontend project scaffold with the base build tooling, TypeScript configuration, and Tailwind CSS setup. Application features, dashboard widgets, and UI components are not yet implemented.

---

## Scope

### Currently Implemented
- Basic frontend baseline scaffold using Vite, React 19, TypeScript, and Tailwind CSS v4.
- Initial project tooling (ESLint configuration, build scripts).
- Foundational architectural decisions documented in [docs/frontend-foundation.md](docs/frontend-foundation.md).

### Planned Functionality (Based on Approved Figma Design)
The following capabilities are approved target features to be developed:
- **Application Shell**: Collapsible sidebar navigation, header with global search, notifications, settings, and profile controls.
- **Customizable Dashboard Canvas**: 2D grid layout supporting widget dragging, reordering, resizing, removal, and layout reset.
- **Widget Library**: Modal for browsing and adding available widgets onto the canvas.
- **Clinical & Operational Widgets**:
  - Welcome Banner card with clinician greeting and summary counts.
  - Recently Visited services quick-access grid.
  - Upcoming Appointments list widget.
  - Analytics and chart widgets (e.g., OPD footfall line chart with data points).
  - Ward occupancy donut chart / progress visualization.
  - Revenue summary and sparkline card.
- **Clinical AI Assistant**: Floating Action Button (FAB) toggling an interactive AI chat/side panel with suggested action chips.
- **Design System Implementation**: Blue-based Welldone visual language featuring rounded cards, subtle borders, and soft shadows built using accessible primitives.

### Currently Out of Scope
- **Backend Implementation & Integration**: The backend for the new Master Dashboard is not currently available. Frontend development will use mock/local data where necessary until the backend API contracts are finalized.
- **DevOps & Production CI/CD Infrastructure**: Deployment pipelines, container definitions, and cloud hosting configurations are not currently in scope.
- **Inpatient Department (IPD) Workflows**: While certain dashboard widgets display summary metrics that reference IPD data (such as ward bed occupancy rates), full IPD workflow execution, patient admissions, and bed management modules are outside the current implementation scope.

---

## Technology Stack

### Currently Installed
Verified against [package.json](package.json):
- **Core Framework**: React 19 (`react`, `react-dom`)
- **Build Tool & Dev Server**: Vite (`vite`, `@vitejs/plugin-react`)
- **Language**: TypeScript (`typescript`)
- **Styling**: Tailwind CSS v4 (`tailwindcss`, `@tailwindcss/vite`)
- **Code Quality**: ESLint (`eslint`, `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`)

### Architecturally Approved (Not Yet Installed)
As documented and approved in [docs/frontend-foundation.md](docs/frontend-foundation.md):
- **UI Primitives**: `shadcn/ui` (accessible components/primitives built on Radix UI, to be owned directly in the project codebase)
- **Client / UI State Management**: `Zustand` (strictly for UI state, canvas layouts, drawer visibility, and `localStorage` persistence)
- **Server State & Data Fetching**: `TanStack Query` (React Query v5) (for asynchronous server state, caching, and loading/error states)
- **HTTP Transport Client**: `Axios` (for centralized request configuration, interceptors, and error handling)
- **Analytics & Charting**: `Recharts` (declarative SVG charts for line graphs, donut charts, and sparklines)
- **Dashboard Grid Engine**: `react-grid-layout` (for 2D matrix positioning, collision handling, widget dragging, and resizing)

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
