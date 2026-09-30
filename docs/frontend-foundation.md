# Welldone Health Master Dashboard — Frontend Foundation

## 1. Project Purpose
The purpose of this project is to build the brand-new, modern frontend for the **Welldone Health Master Dashboard**. It serves as a unified, customizable operational console for healthcare professionals and administrators (e.g., doctors, clinic managers), providing at-a-glance clinical metrics, appointment management, workflow shortcuts, analytics visualizations, and an integrated clinical AI assistant.

---

## 2. Current Scope
The current implementation scope is strictly focused on the **Master Dashboard Frontend**:
- **Application Navigation & Shell**:
  - Collapsible/minimal application sidebar navigation (Home, shortcuts, user profile).
  - Top header navigation bar including Welldone branding, global search input, notifications, help, settings, and doctor profile menu.
- **Console & Dashboard Canvas**:
  - Top action controls: "Reset Layout" and "+ Add Widgets".
  - Grid/canvas workspace displaying customizable dashboard cards and widgets.
  - Widget customization capabilities: dragging/reordering, removal, and resizing.
  - "Widget Library" modal for browsing, selecting, and adding widgets to the active canvas.
- **Dashboard Widgets**:
  - Welcome Banner card with clinician greetings, quick stats (e.g., rounds, follow-ups), and patient care highlights.
  - Quick-access / "Recently visited" services grid (OPD Appointments, IPD Patients, Growth Charts, Patient Profiles, OPD Registry, ABHA Dashboard, etc.).
  - Appointment list widgets (scheduled patient consults, timestamps, doctor assignments).
  - Analytics & chart widgets (OPD footfall line graphs with data points).
  - Donut / progress visualization widgets (e.g., ward occupancy breakdown across Emergency, ICU, Private, General Ward).
  - Transaction & revenue summary widgets (e.g., OPD revenue metrics and trendlines).
- **AI Integration Interface**:
  - Floating Action Button (FAB) toggling the AI drawer/panel.
  - AI Side Panel / Chat with welcome prompts, contextual action suggestion chips, message history, voice input trigger, and text input box.
- **Visual & Component Language**:
  - Rounded cards, subtle borders, soft shadows, clean spacing, and modern typography adhering to the blue-based Welldone visual identity.

---

## 3. Out of Scope
- **Backend Implementation**: The backend is a completely separate system and is not yet implemented. All data at this stage is frontend-only (mock data or contract stubs). Backend architecture is NOT being decided here.
- **IPD Full Application / IPD Bed Management Systems**: While certain widgets on the dashboard canvas reference IPD summary metrics (such as bed occupancy breakdown), full IPD workflow execution, inpatient admissions, and detailed bed management systems are strictly out of scope.
- **OPD Application Migration / Monolith Refactoring**: Existing legacy OPD modules are outside the boundary of this standalone repository.

---

## 4. Framework Decision — [DECIDED]
* **Decision**: **React (Single Page Application — SPA)**
* **Rationale**:
  - The Master Dashboard is a private, authenticated, interactive administrative console.
  - No public search engine indexing (SEO) or social link previews are required, making SSR/SSG unnecessary overhead.
  - An SPA provides instantaneous client-side navigation between widgets, modals, and panel states with zero server round-trips.
  - Decoupled client architecture allows straightforward hosting as static assets (CDN/Nginx/Cloud Storage) communicating directly with the external backend API.

---

## 5. Language Decision — [DECIDED]
* **Decision**: **TypeScript**
* **Rationale**:
  - Provides strict compile-time type safety across complex healthcare domains (clinicians, appointments, metrics, widget schemas, permissions).
  - Serves as living, self-documenting code contracts when coordinating with the backend team.
  - Catches many type-related errors at compile time, simplifies refactoring, and ensures strict typing for widget layouts, drag-and-drop payloads, and UI component props.

---

## 6. Build Tool Decision — [DECIDED]
* **Decision**: **Vite**
* **Rationale**:
  - Extremely fast development server powered by native ES modules (instant HMR).
  - Highly optimized production bundle builds powered by Rollup.
  - Standard, modern tooling with zero configuration bloat.

---

## 7. Package Manager Decision — [DECIDED]
* **Decision**: **npm**
* **Rationale**:
  - Installed natively with Node.js (`v22.14.0`, npm `10.9.2`).
  - Maximum reliability and zero team friction across Windows, Linux, and macOS without requiring teammates to install secondary runtimes.
  - Universal CI/CD pipeline compatibility and deterministic dependency tracking via `package-lock.json`.

---

## 8. Styling Decision — [DECIDED]
* **Decision**: **Tailwind CSS**
* **Rationale**:
  - Utility-first CSS provides total styling control without leaking global stylesheets.
  - Perfectly models the customized Welldone design system (custom brand blues, border radii, card elevation shadows).
  - Excellent performance with zero unused styles compiled into production.

---

## 9. UI Primitive Strategy — [DECIDED]
* **Decision**: **shadcn/ui**
* **Rationale**:
  - Provides copy-owned, customizable UI components and primitives built on top of accessible primitives.
  - Component code is owned directly within the project source tree (`src/components/ui`), not locked into an opaque third-party `node_modules` dependency.
  - Offers fully accessible keyboard navigation, focus management, and ARIA compliance out of the box for dialogs, popovers, dropdowns, and buttons.
* **Implementation Configuration**:
  - Configured with `@base-ui/react` (`^1.8.0`) utilizing the Base Nova style (`components.json`), Geist variable font (`@fontsource-variable/geist`), Lucide icons, and Tailwind CSS v4.

---

## 10. Custom Component Strategy — [DECIDED]
* **Decision**: **Custom Welldone Component Layer built on top of accessible primitives**
* **Rationale**:
  - All Figma-specific elements (rounded dashboard cards, custom stat badges, AI drawer, widget headers, action buttons, icon containers) will be built as dedicated Welldone components wrapping headless primitives.
  - Ensures 100% fidelity to the Welldone visual design while retaining underlying accessibility.

---

## 11. Why We Are NOT Using Ant Design for the New Frontend — [DECIDED]
* **Rationale**:
  1. **Strict Design Alignment**: The Welldone Master Dashboard Figma features a custom, modern aesthetic (tailored border radius, soft drop shadows, specific blue hues, custom layout paradigms) that heavily conflicts with Ant Design's opinionated, rigid enterprise look and feel.
  2. **Styling Overrides Overhead**: Customizing Ant Design to match custom Figma tokens requires fighting complex Less/CSS-in-JS style rules, high-specificity overrides, and theme token limitations.
  3. **Bundle Weight**: Ant Design ships a heavy component runtime and icon set, whereas Tailwind + headless primitives only bundle what is actually used.
  4. **Direct Code Ownership**: Adopting Tailwind + shadcn/ui primitives gives the team full control over the markup, styling, and behavior of every component without external design system constraints.

---

## 12. Charting Library — [DECIDED]
* **Selected Technology**: **Recharts**
* **Responsibilities**:
  - Declarative SVG rendering for dashboard analytics visualizations:
    - Multi-series OPD footfall line chart with discrete circular data points and area/fill gradient effects.
    - Ward occupancy donut chart with customizable segments and center stats.
    - OPD revenue sparkline inside summary metric cards.
  - Rendering custom interactive tooltips styled with Tailwind CSS to match the Welldone design tokens.
  - Handling responsive SVG re-sizing via `<ResponsiveContainer>` across different widget sizes.
* **What it Explicitly Does NOT Own**:
  - Does NOT fetch, transform, or cache analytics data from the server.
  - Does NOT own dashboard card shells, widget headers, or layout placement.
  - Does NOT manage cross-widget filtering or time-range selection state.
* **Why it Was Selected**:
  - Pure React component model (declarative JSX) integrating seamlessly with Tailwind CSS and SVG styling.
  - Direct alignment with the Shadcn UI charts ecosystem.
  - Native support for custom React component tooltips, eliminating messy DOM string manipulation.
  - Moderate bundle size compared to heavy alternatives like Apache ECharts.
* **Important Trade-offs**:
  - Optimized for standard business dashboard telemetry; not designed for high-frequency real-time streaming data (e.g., thousands of ticks per second), which is not required for this dashboard.
* **Implementation Constraints**:
  - Always wrap charts in `<ResponsiveContainer>` with explicit aspect ratios or height bounds inside resizable cards to avoid SVG rendering collapse.

---

## 13. Dashboard Grid Engine (Drag / Resize) — [DECIDED]
* **Selected Technology**: **`react-grid-layout`**
* **Responsibilities**:
  - Calculating and maintaining 2D coordinate positions (`x`, `y`, `w`, `h`) across a multi-column responsive grid (e.g., 12 columns).
  - Real-time collision resolution, push-down physics, and item packing during drag and resize interactions.
  - Multi-handle widget resizing with defined `minW`, `maxW`, `minH`, and `maxH` constraints.
  - Managing responsive breakpoint rearrangements (`lg`, `md`, `sm`).
  - Emitting clean, serializable layout arrays for persistence and layout resets.
* **What it Explicitly Does NOT Own**:
  - Does NOT own widget internal UI, content rendering, or card visual styles.
  - Does NOT own the Widget Library catalog modal UI or widget metadata.
  - Does NOT manage persistent storage logic directly (delegated to Zustand + localStorage).
* **Why it Was Selected**:
  - It is a specialized 2D grid matrix engine. Building equivalent 2D collision physics, matrix compaction, and multi-handle resizing from scratch using simple drag-and-drop primitives like `@dnd-kit` would require excessive custom geometry and maintenance overhead.
* **Important Trade-offs**:
  - Uses absolute positioning and inline styles for grid coordinates; requires careful styling of child cards and custom resize handles to maintain visual fidelity with the Figma design.
* **Implementation Constraints**:
  - Do not introduce `@dnd-kit` for the main dashboard grid unless a future requirement specifically demands drag interactions that `react-grid-layout` cannot provide.
  - Ensure every grid child has a unique, stable `key` corresponding to the widget ID.

---

## 14. Client / UI State Management — [DECIDED]
* **Selected Technology**: **Zustand**
* **Responsibilities**:
  - Managing transient and persistent client/UI state only:
    - Active dashboard widget layout coordinates and breakpoints.
    - Widget visibility / added vs. removed widget set.
    - Active layout preset selection and "Reset Layout" restoration.
    - AI side panel drawer open/closed state.
    - Application sidebar expansion/collapse state.
    - User UI preferences (e.g., active filters, view modes).
  - Syncing layout and UI preferences with `localStorage` via Zustand's built-in `persist` middleware.
* **What it Explicitly Does NOT Own**:
  - **Does NOT store or cache server/backend data** (appointments, doctor metrics, patient rosters, revenue totals).
  - Does NOT handle asynchronous network fetching, loading/error states, or caching lifecycles.
* **Why it Was Selected**:
  - Extremely lightweight hook-based API with zero boilerplate or provider tree wrapping.
  - High performance via selective component subscriptions (prevents unnecessary re-renders when layout coordinates change).
  - Built-in `persist` middleware makes layout persistence to `localStorage` trivial.
  - First-class TypeScript support with clean interface typings.
* **Important Trade-offs**:
  - Lacks built-in opinionated structure like Redux; requires disciplined code organization (splitting UI stores by domain).
* **Implementation Constraints**:
  - **Zustand is strictly for client/UI state.** Do not place API responses or server entities into Zustand stores.
  - Do not introduce Redux unless a future concrete requirement specifically justifies it.

---

## 15. Server State & Data-Fetching Strategy — [DECIDED]
* **Selected Technology**: **TanStack Query (React Query v5)**
* **Responsibilities**:
  - Orchestrating asynchronous server state lifecycles:
    - Fetching, caching, and synchronizing clinical and administrative data (appointments, footfall metrics, revenue figures, ward occupancy).
    - Managing declarative `isLoading`, `isError`, `data`, and `isFetching` states across all dashboard widgets.
    - Automatic request deduplication across independent widgets requesting shared endpoints.
    - Window focus refetching, background data revalidation (stale-while-revalidate), and exponential retry logic.
    - Handling mutations and optimistic updates for data modifications.
* **What it Explicitly Does NOT Own**:
  - Does NOT make raw HTTP network requests directly; delegates HTTP transport entirely to the Axios service layer.
  - Does NOT manage client UI states (e.g., whether the AI drawer is open or widget coordinates on the canvas).
* **Why it Was Selected**:
  - Eliminates manual `useEffect` async data-fetching boilerplate and state synchronization bugs.
  - Provides instant cache hydration and smooth background revalidation, keeping dashboard numbers fresh without blocking the UI.
  - Seamlessly bridges mock service data stubs today with real backend REST endpoints tomorrow without changing UI component logic.
* **Important Trade-offs**:
  - Adds a learning curve around query key management, stale-time invalidation strategies, and cache garbage collection.
* **Implementation Constraints**:
  - **TanStack Query must always call functions from the Axios service layer** rather than making raw HTTP requests directly inside UI components.

---

## 16. HTTP Transport Client — [DECIDED]
* **Selected Technology**: **Axios**
* **Responsibilities**:
  - Serving as the unified HTTP transport/client layer.
  - Configuring centralized base URLs, request timeouts, and default headers.
  - Providing request and response interceptors for future authentication handling (injecting Bearer tokens, catching 401 Unauthorized, queueing refresh token requests).
  - Automatic JSON request payload serialization and response data parsing.
  - Normalizing HTTP error structures (throwing errors for non-2xx status codes).
* **What it Explicitly Does NOT Own**:
  - Does NOT manage asynchronous state, component caching, or re-render triggers (delegated to TanStack Query).
  - Does NOT own UI presentation or mock data generation logic.
* **Why it Was Selected**:
  - Robust, battle-tested interceptor model makes future JWT authentication and token refresh cycles simple and centralized.
  - Automatically rejects non-2xx HTTP responses, integrating cleanly with TanStack Query's error boundaries.
  - Consistent behavior across all browsers and environments.
* **Important Trade-offs**:
  - Adds a small library dependency (~11 KB) compared to browser-native `fetch`.
* **Implementation Constraints**:
  - Keep all Axios instance definitions and interceptors inside a dedicated service layer (`src/services/api/` or `src/lib/api.ts`). UI components and queries must consume typed service functions, never raw Axios calls.

---

## 17. Backend Integration Architecture (BFF) — [DECIDED]
* **Confirmed Architecture Model**:
  The backend team has confirmed that the Master Dashboard integrates with the backend via a **Backend-For-Frontend (BFF)** (`Master-Dashboard-Backend`) that sits between the frontend and the existing Core monolith backend:
  ```text
  Frontend
      ↓
  Gateway / Reverse Proxy (Owner: OPEN DECISION)
      ↓
  Master-Dashboard-Backend (BFF)
      ↓
  Core Backend
  ```
  The frontend treats the Master Dashboard BFF as its backend API boundary. Gateway ownership and deployment infrastructure remain an OPEN decision by the backend/DevOps team.

* **API Route Convention — [DECIDED]**:
  - The confirmed Master Dashboard API prefix is: `/apiV1/master-dashboard/`.
  - The existing Core backend uses `/apiV1/`, and the backend team has confirmed the Master Dashboard BFF follows this route convention. Do not replace this with `/api/v1/`.

* **First Real API Endpoint — [CONFIRMED]**:
  - Endpoint: `GET /apiV1/master-dashboard/context/`
  - Responsibility: Provides the authenticated user's dashboard context, including:
    - User information
    - Doctor information
    - Role information
    - Current facility/branch
    - Available branches
  - *Constraint*: Specific role IDs, role names, and permissions are NOT hardcoded in the frontend architecture documentation because RBAC mapping is still open on the backend.

* **Branch Context Flow — [CONFIRMED]**:
  - Branch switching flow:
    1. `POST /apiV1/change-branch/` (via Core)
    2. Followed by: `GET /apiV1/master-dashboard/context/` (via BFF)
  - The frontend refreshes relevant TanStack Query server state (invalidating context and active dashboard queries) after a branch switch.
  - Multi-branch combined data is currently unsupported by the backend.

* **Hybrid Real API + Temporary Mock Development Strategy — [DECIDED]**:
  - Use real backend APIs whenever the required endpoint is available (e.g., `/context/`).
  - Use temporary mock data only for widgets whose backend endpoint is still under development (e.g., appointments, analytics, revenue).
  - Mock data must remain behind the same API/service abstraction used by real data.
  - UI components must not directly depend on mock arrays.
  - Replacing temporary mock data with the real API should not require rewriting the UI components.
  ```text
  Real API:
  UI → TanStack Query → API Service → Axios → BFF

  Temporary Mock:
  UI → TanStack Query → API Service → Temporary Mock Implementation
  ```
  *Mocks are a temporary parallel-development technique, NOT the production architecture.*

---

## 18. Authentication & Authorization Status — [PARTIALLY DECIDED / TBD]
* **Confirmed Authentication Transport**:
  - Frontend API requests use:
    ```http
    Authorization: Bearer <Core access token>
    ```
  - Token refresh remains handled through the existing Core refresh endpoint (`POST /apiV1/refresh/`).
  - The initial login and session entry flow remains TBD pending backend confirmation on whether the Master Dashboard hosts its own login screen or receives an existing session/token.

* **Confirmed Backend Decisions (Updated)**:
  1. **Standardized Response Envelope**:
     - Success:
       ```json
       {
         "status": "success",
         "data": {},
         "message": "...",
         "error": null
       }
       ```
     - Error:
       ```json
       {
         "status": "error",
         "data": null,
         "message": "...",
         "error": {
           "code": "...",
           "errors": null
         }
       }
       ```
  2. **Permission-Based RBAC Model**:
     - The backend has implemented permission-based RBAC. Frontend authorization should evaluate capability/permission strings (e.g., `dashboard.view`, `dashboard_summary.view`, `modules.view`, `appointments.view`, `patient_search.view`, `revenue.view`) rather than hardcoding numeric role IDs.
  3. **Backend Authorization Flow**:
     - Sequence: 1. Token valid → 2. Patient role access check → 3. Current branch exists → 4. User belongs to branch → 5. Required permission check → 6. Request succeeds.

* **Current Backend-Dependent / TBD Items**:
  The following items remain strictly backend-dependent and pending:
  1. Login/session entry flow (standalone login page vs. SSO/session handoff from Core/legacy OPD).
  2. Server-side dashboard layout persistence (server storage approval pending on backend).
  3. Patient search API (UHID search endpoint via Core).
  4. Gateway ownership and deployment infrastructure.

---

## 19. Testing Strategy — [TBD]
* **Status**: `TBD`
* **Pending Evaluation**:
  - Unit and component testing framework (e.g., Vitest + React Testing Library).
  - End-to-end testing suite (e.g., Playwright).
  - Mocking approach for API contracts and chart renders.

---

## 20. Core Architectural Rules

To maintain high code quality and architectural integrity as development proceeds, the following ten rules are binding:

1. **Zustand is strictly for Client/UI state**:
   - Permitted: Widget layout coordinates, widget visibility, dashboard preferences, active layout presets, sidebar collapse state, AI drawer open/closed state.
   - Forbidden: Storing remote entity collections, appointment records, or API responses.
2. **TanStack Query is strictly for Server State**:
   - Permitted: Context data, appointments, revenue metrics, footfall counts, occupancy data, clinician rosters, and future backend data.
3. **Axios is purely the HTTP Transport Layer**:
   - Manages base URLs, timeouts, headers, and interceptors. Does not manage UI component state or caching.
4. **Decoupled API Consumption**:
   - TanStack Query hooks must call typed service functions in the Axios service layer. UI components must never issue raw HTTP requests.
5. **Dashboard Grid Responsibility**:
   - `react-grid-layout` owns 2D matrix positioning, collision handling, drag reordering, resizing, and responsive breakpoint behavior.
6. **Chart Rendering Responsibility**:
   - Recharts owns chart and SVG visualization rendering only. It does not fetch data or manage external card layout.
7. **No Redux**:
   - Do not introduce Redux / Redux Toolkit unless a future concrete requirement specifically justifies it.
8. **No Premature Drag Libraries**:
   - Do not introduce `@dnd-kit` for the main dashboard grid unless a future requirement specifically demands drag interactions that `react-grid-layout` cannot provide.
9. **Backend Integration Boundary**:
   - The frontend communicates with the Master Dashboard BFF (`/apiV1/master-dashboard/`). Gateway routing and Core monolith delegation are backend responsibilities.
10. **Auth Header Standard & RBAC Deferred**:
    - Authenticated requests use `Authorization: Bearer <Core access token>`. Specific RBAC permissions, role definitions, and login entry flows remain deferred until confirmed by backend.

---

## 21. Implementation Progress & Engineering Verification (Through Step 5)

This section documents the actual implementation completed through Step 5 of the frontend roadmap.

### 21.1 Project Foundation & Installed Stack
- **Framework**: React 19 (`react: ^19.2.8`, `react-dom: ^19.2.8`)
- **Language**: TypeScript (`typescript: ~6.0.2`, `target: es2023`, strict bundling, `allowImportingTsExtensions: true`)
- **Build Tool**: Vite 8 (`vite: ^8.3.0`, `@vitejs/plugin-react: ^6.1.1`)
- **Package Manager**: npm (lockfile `package-lock.json` maintained deterministically)
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite: ^4.3.3`, `tailwindcss: ^4.3.3`, `src/index.css`)
- **UI Primitives**: shadcn/ui configured with Base UI (`@base-ui/react: ^1.8.0`) and Base Nova style (`components.json`), Geist variable font (`@fontsource-variable/geist`), Lucide icons (`lucide-react: ^1.48.0`). Primitive present: `src/components/ui/button.tsx`.
- **Installed Core Dependencies**:
  - `zustand`: `^5.0.15` (UI / client-owned state)
  - `@tanstack/react-query`: `^5.104.0` (asynchronous server state)
  - `axios`: `^1.20.0` (HTTP transport client)
  - `recharts`: `^3.10.1` (dashboard charting)
  - `react-grid-layout`: `^2.2.4` (2D dashboard grid canvas)

### 21.2 Source Code Architecture & File Tree
The repository structure under `src/` enforces clean separation of concerns:

```text
src/
├── app/
│   ├── App.tsx                   # Root component wrapped with QueryProvider
│   ├── providers/
│   │   └── QueryProvider.tsx     # TanStack Query client & context provider
│   └── router/                   # Application routing configuration (placeholder)
├── components/
│   ├── shared/                   # Cross-cutting presentation components (placeholder)
│   └── ui/
│       └── button.tsx            # Primitive UI button component
├── features/
│   └── dashboard/                # Feature-scoped module
│       ├── components/           # Dashboard UI components (placeholder)
│       ├── hooks/
│       │   └── useDashboardContext.ts  # TanStack Query hook for context API
│       ├── services/
│       │   └── dashboard.service.ts    # Dashboard API service calls
│       ├── stores/               # Feature-scoped Zustand stores (placeholder)
│       ├── types/
│       │   └── context.types.ts  # Contract-aligned context TypeScript declarations
│       └── utils/                # Feature helpers (placeholder)
├── lib/
│   └── utils.ts                  # ClassName merging and shared utility helpers
├── services/
│   └── api/
│       └── client.ts             # Centralized Axios client & transport configuration
├── stores/                       # Cross-feature application Zustand stores (placeholder)
├── types/                        # Global shared TypeScript types (placeholder)
├── index.css                     # Global Tailwind CSS tokens and base styles
└── main.tsx                      # Application DOM bootstrap mounting App.tsx
```

#### Directory Roles:
- **`app/`**: Application composition, global providers, routing, root bootstrap.
- **`components/ui/`**: Headless primitive components (shadcn/Base UI).
- **`components/shared/`**: Reusable non-feature-specific UI components.
- **`features/dashboard/`**: Complete domain boundary for the Master Dashboard (hooks, services, types, stores, UI).
- **`lib/`**: Generic library utilities (e.g., `cn` helper).
- **`services/`**: Application-wide network transport infrastructure (`services/api/client.ts`).
- **`stores/`**: Global client-owned Zustand stores across multiple features (none created yet).
- **`types/`**: Application-wide global TypeScript interfaces.

### 21.3 Centralized Axios HTTP Client
- **Location**: `src/services/api/client.ts`
- **Configuration**:
  - Created via `axios.create()`.
  - Base URL resolved dynamically via `import.meta.env.VITE_API_BASE_URL || ''`.
  - Documented in `.env.example` (`VITE_API_BASE_URL=`).
  - Standard headers: `Content-Type: application/json`, `Accept: application/json`.
  - Timeout: 15 seconds (`15000` ms).
- **Pluggable Token Provider Abstraction**:
  - `type TokenProvider = () => string | null | Promise<string | null>`
  - `setTokenProvider(provider: TokenProvider | null): void`
  - Request interceptor dynamically injects `Authorization: Bearer <Core access token>` when a provider is registered.
  - *Explicit Boundaries*: Token storage, auth store, login UI, token persistence (`localStorage`), refresh token rotation, and session management are **intentionally NOT implemented yet**. This transport layer is completely decoupled from storage.
- **Contract-Aligned Envelope Types**:
  - `ApiResponse<T>`: `{ status: 'success', data: T, message: string, error: null }`
  - `ApiErrorDetail`: `{ code: string, errors: unknown }`
  - `ApiErrorResponse`: `{ status: 'error', data: null, message: string, error: ApiErrorDetail | null }`
  - Response interceptor passes responses through transparently while preserving typed error envelopes for downstream handling.

### 21.4 TanStack Query Foundation
- **Location**: `src/app/providers/QueryProvider.tsx`
- **Configuration**:
  - Instantiated with default options:
    - `staleTime: 1000 * 60 * 5` (5 minutes)
    - `retry: 1`
    - `refetchOnWindowFocus: false`
  - Mounted at application root inside `src/app/App.tsx`.
- **Architectural Separation**:
  - Server state (all remote data fetched from BFF/Core) is strictly managed via TanStack Query (caching, deduplication, loading/error states, revalidation).
  - Zustand is strictly reserved for client-owned, transient/persistent UI state (no server responses in Zustand).

### 21.5 First Real API Integration: `GET /apiV1/master-dashboard/context/`
- **BFF Endpoint**: `GET /apiV1/master-dashboard/context/`
- **TypeScript Types** (`src/features/dashboard/types/context.types.ts`):
  - Defines `DashboardContext`, `DashboardUserInfo`, `DashboardDoctorInfo`, `DashboardRoleInfo`, and `DashboardBranch`.
  - *Note on Typing*: These interfaces are contract-aligned provisional placeholders reflecting the backend's functional description (user, doctor, role, current branch, available branches). They use index signatures (`[key: string]: unknown`) and optional fields to ensure forward compatibility without assuming unconfirmed rigid schemas.
- **Dashboard Service** (`src/features/dashboard/services/dashboard.service.ts`):
  - Function: `getDashboardContext(): Promise<DashboardContext>`
  - Calls `apiClient.get<ApiResponse<DashboardContext>>('/apiV1/master-dashboard/context/')`
  - Unwraps `response.data.data` from the standardized BFF envelope.
- **TanStack Query Hook** (`src/features/dashboard/hooks/useDashboardContext.ts`):
  - Stable query key: `DASHBOARD_CONTEXT_QUERY_KEY = ['dashboard', 'context']`
  - Consumes `getDashboardContext` via `useQuery<DashboardContext>`.
- **Data Flow**:
  ```text
  React Component
      ↓ (reads data, isLoading, error)
  useDashboardContext()       [TanStack Query Hook: caching, deduplication, staleTime]
      ↓ (invokes query function)
  getDashboardContext()       [Dashboard API Service: endpoint URI & payload unwrapping]
      ↓ (HTTP transport)
  apiClient                   [Axios Instance: baseURL, headers, Bearer interceptor]
      ↓ (HTTP GET /apiV1/master-dashboard/context/)
  Master Dashboard BFF        [Validates Core Bearer token, checks tenant & branch authorization]
      ↓ (Internal Core API)
  Core Backend                [Supplies authoritative user, doctor, role, and facility data]
  ```

### 21.6 Confirmed Backend Contract Facts (Source of Truth)
- The Master Dashboard frontend communicates exclusively with the **Master Dashboard BFF** at route prefix `/apiV1/master-dashboard/`.
- Frontend sends the Core access token via `Authorization: Bearer <Core access token>`.
- The BFF validates/uses the Core token by calling Core's current-user API.
- There is **no separate Master Dashboard user database or login system**; identity and tenancy are derived entirely from Core.
- Confirmed live BFF endpoints:
  - `GET /apiV1/master-dashboard/context/` (integrated in frontend service & query hook)
  - `GET /apiV1/master-dashboard/permissions/` (backend live; frontend integration pending)
  - `GET /apiV1/master-dashboard/modules/` (backend live; frontend integration pending)
  - `GET /apiV1/master-dashboard/summary/` (backend live; frontend integration pending)
- Backend authorization sequence: 1. Token valid → 2. Patient role check → 3. Current branch exists → 4. User belongs to branch → 5. Required permission → 6. Request succeeds.
- Frontend RBAC should evaluate capability/permission strings (e.g. `dashboard.view`, `dashboard_summary.view`, `modules.view`, `appointments.view`, `patient_search.view`, `revenue.view`), not hardcoded numeric role IDs.

### 21.7 Verification Status
- **`npm run lint`**: PASS (`eslint .` exits with 0 errors, 0 warnings).
- **`npm run build`**: PASS (`tsc -b && vite build` succeeds with zero errors; production bundle built).

### 21.8 Implementation Progress Matrix

| Area | Status | Notes |
| :--- | :--- | :--- |
| **Project Setup & Tooling** | **Implemented** | React 19, Vite 8, TypeScript, Tailwind v4, npm, shadcn/Base UI Nova |
| **Approved Dependencies** | **Implemented** | `zustand`, `@tanstack/react-query`, `axios`, `recharts`, `react-grid-layout` |
| **Source Directory Tree** | **Implemented** | `app/`, `features/dashboard/`, `components/`, `services/`, `lib/`, `stores/`, `types/` |
| **Centralized Axios Client** | **Implemented** | `src/services/api/client.ts` with pluggable `setTokenProvider`, 15s timeout, envelope types |
| **Environment Configuration** | **Implemented** | `.env.example` with `VITE_API_BASE_URL=` |
| **TanStack Query Provider** | **Implemented** | `QueryProvider.tsx` mounted in `App.tsx` (5-min staleTime, retry: 1) |
| **Context API Integration** | **Implemented** | `context.types.ts`, `dashboard.service.ts`, `useDashboardContext.ts` for `/context/` |
| **Permissions API Integration** | *Pending* | `GET /apiV1/master-dashboard/permissions/` (live on BFF; pending frontend step) |
| **Modules API Integration** | *Pending* | `GET /apiV1/master-dashboard/modules/` (live on BFF; pending frontend step) |
| **Summary API Integration** | *Pending* | `GET /apiV1/master-dashboard/summary/` (live on BFF; pending frontend step) |
| **Authentication / Login Screen** | *Pending / TBD* | Login UI, auth store, token persistence, and refresh flow not implemented |
| **Route Guards & RBAC UI** | *Pending* | Capability checking hooks and permission-gated rendering deferred to later steps |
| **Dashboard Widgets** | *Pending* | Banner, quick access, appointment roster, footfall, occupancy, revenue widgets |
| **Grid Canvas & Customization** | *Pending* | `react-grid-layout` integration, drag-and-drop, card resizing, widget library |
| **Zustand Client Stores** | *Pending* | Dashboard layout persistence and UI preference stores not created yet |
| **Recharts Visualizations** | *Pending* | Chart rendering components not implemented yet |
| **IPD Full Workflows** | *Out of Scope* | Inpatient care, admissions, and ward management strictly out of scope |
| **Layout Server Persistence** | *TBD* | Server-side layout sync pending backend endpoint decision |
| **Production Deployment** | *Pending* | CI/CD pipeline, ingress, and production hosting configuration deferred |

