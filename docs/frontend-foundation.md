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
- **Backend Implementation**: Backend implementation is outside the scope of this frontend repository and is maintained separately in the `Master-Dashboard-Backend` repository. The frontend integrates with the confirmed Master Dashboard BFF contracts as endpoints become available. Backend service implementation, Core integration, gateway infrastructure, and backend deployment remain outside this repository's implementation boundary.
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
│       │   ├── useDashboardContext.ts      # TanStack Query hook for Context API
│       │   ├── useDashboardPermissions.ts  # TanStack Query hook for Permissions API
│       │   ├── useDashboardModules.ts      # TanStack Query hook for Modules API
│       │   └── useDashboardSummary.ts      # TanStack Query hook for Summary API
│       ├── services/
│       │   ├── dashboard.service.ts        # Dashboard Context API service calls
│       │   ├── permissions.service.ts      # Dashboard Permissions API service calls
│       │   ├── modules.service.ts          # Dashboard Modules API service calls
│       │   └── summary.service.ts          # Dashboard Summary API service calls
│       ├── stores/               # Feature-scoped Zustand stores (placeholder)
│       ├── types/
│       │   ├── context.types.ts            # Contract-aligned context TypeScript declarations
│       │   ├── permissions.types.ts        # Contract-aligned permissions TypeScript declarations
│       │   ├── modules.types.ts            # Contract-aligned modules TypeScript declarations
│       │   └── summary.types.ts            # Contract-aligned summary TypeScript declarations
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

### 21.5 Dashboard Data-Layer Architecture & Flow

The Master Dashboard data layer enforces a strict unidirectional pipeline decoupling presentation components from network transport, server state management, and backend routing:

```text
React Component
      ↓ (consumes { data, isLoading, error })
TanStack Query Hook           [Caching, request deduplication, staleTime, background revalidation]
      ↓ (invokes queryFn reference)
Feature API Service           [Encapsulates endpoint URI, unwraps standardized ApiResponse<T>]
      ↓ (HTTP transport)
Shared Axios apiClient        [BaseURL, timeout, standard headers, Bearer token interceptor]
      ↓ (HTTP GET /apiV1/master-dashboard/*)
Master Dashboard BFF          [Validates Core Bearer token, checks branch tenancy & RBAC permissions]
      ↓ (Internal Core API delegation)
Core Monolith                 [Authoritative database, users, doctor profiles, branch memberships]
```

#### Layer Responsibilities:
- **React Component**: Consumes data, loading, and error states from hooks to render presentation UI. Contains zero data-fetching or HTTP logic.
- **TanStack Query Hook**: Manages server-state fetching, caching (`staleTime: 5 min`), in-flight request deduplication across concurrent components, loading/error states, and query cache identity via stable query keys.
- **Feature API Service**: Owns the domain endpoint URI, invokes the shared Axios client with explicit generic envelope typing, and unwraps the standardized `ApiResponse<T>` envelope, returning only domain data (`Promise<T>`).
- **Shared Axios apiClient**: Centralizes network transport configuration (`baseURL`, 15-second timeout, JSON headers) and executes the request interceptor that injects the Core access token (`Authorization: Bearer <token>`).
- **Master Dashboard BFF**: Authoritative backend-for-frontend layer terminating session verification, validating facility/branch tenancy, executing permission checks, and aggregating data from Core.

---

### 21.6 Implemented Dashboard API Integrations (Data Layer)

#### 21.6.1 Context API (`GET /apiV1/master-dashboard/context/`)
- **BFF Endpoint**: `GET /apiV1/master-dashboard/context/`
- **Frontend Service**: `src/features/dashboard/services/dashboard.service.ts` (`getDashboardContext`)
- **TypeScript Types**: `src/features/dashboard/types/context.types.ts` (`DashboardContext`, `DashboardUserInfo`, `DashboardDoctorInfo`, `DashboardRoleInfo`, `DashboardBranch`)
- **TanStack Query Hook**: `src/features/dashboard/hooks/useDashboardContext.ts` (`useDashboardContext`)
- **Stable Query Key**: `DASHBOARD_CONTEXT_QUERY_KEY = ['dashboard', 'context'] as const`
- **Architecture**: Uses the shared Axios `apiClient` and TanStack Query for server-state caching (`staleTime: 5 min`). Provides current user identity, doctor profile, active role, current branch, and available branches.

#### 21.6.2 Permissions API (`GET /apiV1/master-dashboard/permissions/`)
- **BFF Endpoint**: `GET /apiV1/master-dashboard/permissions/`
- **Frontend Service**: `src/features/dashboard/services/permissions.service.ts` (`getDashboardPermissions`)
- **TypeScript Types**: `src/features/dashboard/types/permissions.types.ts` (`DashboardPermissions`, `DashboardRoleDetails`, `KnownDashboardPermission`)
- **TanStack Query Hook**: `src/features/dashboard/hooks/useDashboardPermissions.ts` (`useDashboardPermissions`)
- **Stable Query Key**: `DASHBOARD_PERMISSIONS_QUERY_KEY = ['dashboard', 'permissions'] as const`
- **Architecture**: Uses the shared Axios `apiClient` and TanStack Query for server-state caching. Delivers the authenticated user's facility-scoped role (`id`, `key`, `label`, `source`), facility ID, mapping version, and authorized capability strings array (`permissions: string[]`). Evaluates capability strings (e.g. `dashboard.view`, `modules.view`) rather than numeric role IDs.

#### 21.6.3 Modules API (`GET /apiV1/master-dashboard/modules/`)
- **BFF Endpoint**: `GET /apiV1/master-dashboard/modules/`
- **Frontend Service**: `src/features/dashboard/services/modules.service.ts` (`getDashboardModules`)
- **TypeScript Types**: `src/features/dashboard/types/modules.types.ts` (`DashboardModules`, `DashboardModuleItem`, `KnownDashboardModuleKey`)
- **TanStack Query Hook**: `src/features/dashboard/hooks/useDashboardModules.ts` (`useDashboardModules`)
- **Stable Query Key**: `DASHBOARD_MODULES_QUERY_KEY = ['dashboard', 'modules'] as const`
- **Architecture**: Uses the shared Axios `apiClient` and TanStack Query for server-state caching.
- **Important Confirmed Modules Contract**:
  - The backend Modules API currently returns only the five confirmed module keys:
    - `opd_appointments`
    - `opd_registry`
    - `patient_profiles`
    - `abha`
    - `billing`
  - Each module entity strictly contains:
    - `key`: `KnownDashboardModuleKey` (`'opd_appointments' | 'opd_registry' | 'patient_profiles' | 'abha' | 'billing'`)
    - `label`: `string` (display name, e.g. `"OPD Appointments"`)
    - `path`: `string` (legacy OPD app route, e.g. `"/equeue"`, `"/opd-register"`)
    - `permission`: `string` (required capability string, e.g. `"opd_appointments_module.view"`)
  - The frontend intentionally does **NOT** model speculative fields such as `id`, `icon`, `order`, `enabled`, `is_enabled`, `badge`, `title`, `route`, or `total`.
  - The backend performs permission-based filtering server-side (`require('modules.view')` + specific module capability checks) and returns **only modules accessible to the current user/facility role** (*"Sirf allowed modules return hote hain"*). If a user lacks a module's permission, that module is excluded from the array entirely.

#### 21.6.4 Summary API (`GET /apiV1/master-dashboard/summary/`)
- **BFF Endpoint**: `GET /apiV1/master-dashboard/summary/`
- **Frontend Service**: `src/features/dashboard/services/summary.service.ts`
- **Service Function**: `getDashboardSummary`
- **TypeScript Types**: `src/features/dashboard/types/summary.types.ts` (`DashboardSummary`, `DashboardSummaryFacility`, `DashboardSummaryUser`, `DashboardSummaryDoctor`, `DashboardSummaryRole`, `DashboardSummaryCounts`)
- **TanStack Query Hook**: `src/features/dashboard/hooks/useDashboardSummary.ts` (`useDashboardSummary`)
- **Stable Query Key**: `DASHBOARD_SUMMARY_QUERY_KEY = ['dashboard', 'summary'] as const`
- **Architecture**: Uses the shared Axios `apiClient` and TanStack Query for server-state caching (`staleTime: 5 min`).
- **Summary Contract Details**:
  - The Summary payload contains:
    - `facility`: Active clinic establishment and branch identifiers (`id`, `establishment_name`, `branch_name`).
    - `user`: Authenticated user identity (`name`).
    - `doctor`: Clinician registration details (`id`, `display_name`, `specialty`) — **nullable** (`DashboardSummaryDoctor | null`), set to `null` for non-clinician / administrative users.
    - `role`: Facility-level team role details (`id`, `key`, `label`).
    - `counts`: Operational consultation breakdown for the active branch (`total`, `completed`, `open`, `in_review`, `delayed`, `first_visit_completed`, `returning_completed`).
    - `completed_percentage`: Precalculated percentage of completed consultations (`number`).
    - `generated_at`: ISO-8601 UTC timestamp of summary generation (`string`).
  - **Operational Scope**: `counts` represent the **active branch's current-day operational summary** (Core `DashboardV2` aggregated across the entire facility).
  - **Doctor Nullability**: `doctor` may be `null` when the active account does not have an associated clinician registration profile in Core.
  - **Exclusion of Unsupported Figma Fields**: Unsupported proposed fields (such as `shiftName`, `avatarUrl`, `urgentAlertCount`, or a separate `cancelled` count) are intentionally excluded from the data model as they are not provided by the backend contract.

---

### 21.7 TypeScript & TanStack Query Implementation Patterns

The data layer adheres to consistent TypeScript and TanStack Query engineering practices across all feature services and hooks:

- **`ApiResponse<T>` Generic Typing**: The standardized BFF success envelope `{ status: 'success', data: T, message: string, error: null }` is typed generically so that `apiClient.get<ApiResponse<T>>()` resolves `response.data.data` directly to `T`.
- **`Promise<T>` Function Signatures**: Feature service functions explicitly declare their return signature (e.g. `getDashboardModules(): Promise<DashboardModules>`), guaranteeing compile-time contract safety.
- **Typed Axios Responses**: Response unwrapping is strictly typed via Axios generics without resorting to type assertions (`as DashboardModules`) or `any`.
- **Generic `useQuery<T>()`**: Hooks invoke `useQuery<T>({ queryKey, queryFn })`, ensuring `data` is strongly typed as `T | undefined` with accurate loading and error states.
- **Stable Query Keys with `as const`**: Query keys (e.g. `['dashboard', 'modules'] as const`) are defined as readonly tuples, preventing TypeScript from widening the type to `string[]` and maintaining rigid query cache identity.
- **Passing `queryFn` by Reference**: Service functions are passed directly as query function references (`queryFn: getDashboardModules`) rather than invoked immediately in an inline wrapper, allowing TanStack Query to manage invocation timing, cancellation signals, and dependency context.

---

### 21.8 Confirmed Backend Contract Facts (Source of Truth)
- The Master Dashboard frontend communicates exclusively with the **Master Dashboard BFF** at route prefix `/apiV1/master-dashboard/`.
- Frontend sends the Core access token via `Authorization: Bearer <Core access token>`.
- The BFF validates/uses the Core token by calling Core's current-user API.
- There is **no separate Master Dashboard user database or login system**; identity and tenancy are derived entirely from Core.
- Confirmed live BFF endpoints:
  - `GET /apiV1/master-dashboard/context/` (integrated in frontend service & query hook)
  - `GET /apiV1/master-dashboard/permissions/` (integrated in frontend service & query hook)
  - `GET /apiV1/master-dashboard/modules/` (integrated in frontend service & query hook)
  - `GET /apiV1/master-dashboard/summary/` (integrated in frontend service & query hook)
- Backend authorization sequence: 1. Token valid → 2. Patient role check → 3. Current branch exists → 4. User belongs to branch → 5. Required permission → 6. Request succeeds.
- Frontend RBAC evaluates capability/permission strings (e.g. `dashboard.view`, `dashboard_summary.view`, `modules.view`, `appointments.view`, `patient_search.view`, `revenue.view`), not hardcoded numeric role IDs.

---

### 21.9 Verification Status
- **`npm run lint`**: PASS (`eslint .` exits with 0 errors, 0 warnings).
- **`npm run build`**: PASS (`tsc -b && vite build` succeeds with zero errors; production bundle built).

---

### 21.10 Implementation Progress Matrix

> **Note**: API integrations marked as *Implemented* represent the **data layer only** (feature types, service functions, and TanStack Query hooks). No dashboard UI components, widgets, sidebars, or route guards have been connected to these hooks yet.

| Area | Status | Notes |
| :--- | :--- | :--- |
| **Project Setup & Tooling** | **Implemented** | React 19, Vite 8, TypeScript, Tailwind v4, npm, shadcn/Base UI Nova |
| **Approved Dependencies** | **Implemented** | `zustand`, `@tanstack/react-query`, `axios`, `recharts`, `react-grid-layout` |
| **Source Directory Tree** | **Implemented** | `app/`, `features/dashboard/`, `components/`, `services/`, `lib/`, `stores/`, `types/` |
| **Centralized Axios Client** | **Implemented** | `src/services/api/client.ts` with pluggable `setTokenProvider`, 15s timeout, envelope types |
| **Environment Configuration** | **Implemented** | `.env.example` with `VITE_API_BASE_URL=` |
| **TanStack Query Provider** | **Implemented** | `QueryProvider.tsx` mounted in `App.tsx` (5-min staleTime, retry: 1) |
| **Context API Data Layer** | **Implemented** | `context.types.ts`, `dashboard.service.ts`, `useDashboardContext.ts` for `/context/` (data layer only) |
| **Permissions API Data Layer** | **Implemented** | `permissions.types.ts`, `permissions.service.ts`, `useDashboardPermissions.ts` for `/permissions/` (data layer only) |
| **Modules API Data Layer** | **Implemented** | `modules.types.ts`, `modules.service.ts`, `useDashboardModules.ts` for `/modules/` (data layer only) |
| **Summary API Data Layer** | **Implemented** | `summary.types.ts`, `summary.service.ts`, `useDashboardSummary.ts` for `/summary/` (data layer only) |
| **Authentication / Login Screen** | **Implemented** | Login page, AuthStore, token persistence, and refresh flow implemented |
| **Route Guards & RBAC UI** | **Implemented** | Routing tree, ProtectedRoute, AppShell, and FacilityContextGuard foundation |
| **Facility Context & Selection** | **Under Design** | Architectural models, state ownership, and FacilityContextGuard specified |
| **Facility Switching Contract** | *Unconfirmed* | `[UNKNOWN / BACKEND DECISION]` pending Master Dashboard backend team specification |

---

## 22. Application Initialization, Authentication & Facility Context Architecture

### 22.1 Initialization Flow & Lifecycle `[PROPOSED]`

The Master Dashboard application initialization follows a strict linear sequence from credential challenge to scoped operational rendering:

```text
/login (Public Route)
  ↓
Authentication Process (POST /token/ or Mock Provider)
  ↓
AuthStore Authenticated (JWT tokens stored, status: 'authenticated')
  ↓
Dashboard Context Resolution (GET /apiV1/master-dashboard/context/)
  ↓
Facility Context Resolution (FacilityContextGuard evaluates available_branches)
  ↓
Protected Application Shell (Persistent DashboardHeader + DashboardSidebar)
  ↓
Active Domain Route (/dashboard, /users, /groups, /staff, /doctors, etc.)
```

### 22.2 Clear Separation of Core Concerns `[CONFIRMED]`

To prevent coupling and state pollution, the platform cleanly isolates three distinct architectural questions:

1. **Authentication ("Who are you?")**:
   - Concerns: User identity, password verification, token issuance (`access`, `refresh`), session longevity.
   - Owner: `useAuthStore` + Centralized Auth Provider layer.
2. **Facility Context ("Which clinic/hospital are you operating in?")**:
   - Concerns: Multi-tenant organizational scoping, physical branch binding, clinic operating hours.
   - Owner: TanStack Query (`GET /apiV1/master-dashboard/context/`) + `useFacilityStore` (transient UI).
3. **Authorization & RBAC ("What are you allowed to do there?")**:
   - Concerns: Granular capabilities (`appointments.view`, `billing.manage`), action gating, widget visibility.
   - Owner: `GET /apiV1/master-dashboard/permissions/` evaluated in the active facility context.

---

### 22.3 Facility State Ownership Matrix `[PROPOSED]`

The Master Dashboard architecture strictly enforces where each piece of facility-related state resides:

| State Slice | Owner | Storage / Scope | Rationale |
|---|---|---|---|
| **Available Facilities** | **TanStack Query** | Server Cache (`['dashboard', 'context']`) | Authoritative list of facility memberships authored by the backend. Automatic background caching and deduplication. |
| **Current Facility (Authoritative)** | **TanStack Query** | Server Cache (`['dashboard', 'context']`) | **The backend is the sole source of truth for the active facility.** The server defines which facility is active in the session (`current_branch`). |
| **Temporary Facility Selection** | **Component Local State** | React `useState` (Modal / Screen) | Captures unconfirmed user clicks inside a facility picker before the switch is confirmed. |
| **Switching Progress & UI State** | **Zustand (`useFacilityStore`)** | Memory (Transient Client State) | Tracks `isSwitching: boolean`, `switchError: string \| null`, and modal open/closed state. |
| **Remembered Facility Preference** | **Client `localStorage`** | `welldone_last_facility_hint` | **HINT ONLY.** May be used to suggest a default selection, but **MUST NOT** be treated as the authoritative current facility. |

---

### 22.4 Facility Context Guard Architecture `[PROPOSED]`

The route hierarchy introduces a contextual gate between authentication and layout:

```text
<ProtectedRoute>          // 1. Verifies authStore.status === 'authenticated'
  ↓
<FacilityContextGuard>    // 2. Resolves GET /apiV1/master-dashboard/context/
  ↓
<ProtectedAppShell>       // 3. Renders persistent Header, Sidebar, and Main Canvas
  ↓
<Outlet />                // 4. Mounts active route (/dashboard, /users, etc.)
```

#### Responsibilities of `FacilityContextGuard`:
- **Loading State**: Displays a workspace preparation screen (`"Initializing workspace... Resolving facility context"`) with branded loading indicator.
- **Context Error State**: If `GET /apiV1/master-dashboard/context/` fails, renders an isolated recovery screen with a **Retry** action and a **Sign Out** button (preventing trapped sessions).
- **Zero Facilities State**: If `available_branches.length === 0`, blocks dashboard access and renders a *"No Assigned Facilities"* notification instructing the user to contact their administrator, alongside a **Sign Out** action.
- **Single Facility State**: If `available_branches.length === 1`, automatically activates that single facility and proceeds immediately into `ProtectedAppShell`.
- **Multiple Facilities State**:
  - *Case A (Backend confirmed)*: If the backend context already provides a valid `current_branch` matching one of `available_branches`, the guard proceeds directly to `ProtectedAppShell` without forcing an unnecessary selection screen.
  - *Case B (Unset context)*: If `current_branch` is null or unassigned, renders an accessible facility selection screen requiring the user to choose an operating branch before entering the dashboard.
- **Invalid / Revoked Facility State**: If an active facility is revoked on the backend, the guard re-evaluates context and directs the user to select another valid facility.

---

### 22.5 Multi-Facility Behavior Matrix `[PROPOSED]`

| Scenario | System Behavior | UX / Screen Treatment |
|---|---|---|
| **User has exactly 1 facility** | Automatically proceed. | Seamless, instantaneous transition directly to `/dashboard`. |
| **User has multiple facilities (current set)** | Use backend `current_branch`. | Lands on `/dashboard`. Active facility displayed in header with switcher trigger. |
| **User has multiple facilities (current unset)** | Require explicit selection. | Full-screen facility picker displaying Name and Branch Code with confirmation action. |
| **User has 0 facilities** | Block application access. | Informational notice: *"Your account has no active facility assignments."* with **Sign Out**. |
| **Current facility revoked** | Invalidate context query. | If other facilities remain, prompt selection; otherwise show 0-facilities screen. |
| **Context API failure (500 / Network)** | Retryable boundary. | *"Unable to load facility context"* alert with **Retry** and **Sign Out** buttons. |
| **Facility switching failure** | Revert client state. | Retain current facility context. Display non-intrusive error toast: *"Failed to switch facility."* |
| **Session / Token expires** | Centralized 401 handling. | Token refresh attempted. On failure, `authStore.logout()` triggers redirect to `/login`. |

---

### 22.6 Facility-Scoped Server State & Invalidation Rules `[PROPOSED]`

Because clinical data, roles, and service catalogs are strictly tenant- and facility-scoped, changing active facility invalidates all facility-scoped query caches:

#### Known Existing Facility-Scoped Queries:
1. `['dashboard', 'context']`: Active facility details and branch memberships.
2. `['dashboard', 'permissions']`: Role capabilities (a user can be Doctor Owner in Hospital A, but Staff in Clinic B).
3. `['dashboard', 'modules']`: Active service catalog and quick-access shortcuts enabled for that facility.
4. `['dashboard', 'summary']`: Daily operational KPIs, consultation counts, patient footfall, and revenue.

#### Future Facility-Scoped Queries (Planned):
- Administrative directories: `['users']`, `['groups']`, `['departments']`, `['staff']`, `['doctors']`, `['services']`.
*(Note: These APIs are under design and do not yet exist on the backend).*

#### Cache Invalidation Action:
```typescript
// On confirmed facility change:
await queryClient.invalidateQueries({ queryKey: ['dashboard'] })
queryClient.removeQueries({ queryKey: ['domain'] }) // Purges stale facility data from client memory
```

---

### 22.7 Development Mock Authentication & Context Strategy `[CONFIRMED]`

To allow rapid frontend development when the Master Dashboard backend is unreachable, the system incorporates an offline mock development layer governed by:

```bash
VITE_USE_MOCK_AUTH=true
```

#### Fictional Personas (`DEV_USERS` — STRICTLY DEVELOPMENT ONLY):
- **User 1 (Admin / Owner)**:
  - Credentials: `9999900001` / `Dev@123`
  - Context: 2 facilities (`101: Welldone Central Hospital`, `102: Welldone Express Clinic`), `current_branch: 101`
  - Groups: `Admin Group`, `Doctor Group`
- **User 2 (Doctor)**:
  - Credentials: `9999900002` / `Dev@123`
  - Context: 1 facility (`101: Welldone Central Hospital`), `current_branch: 101`
  - Groups: `Doctor Group`
- **User 3 (Receptionist)**:
  - Credentials: `9999900003` / `Dev@123`
  - Context: 1 facility (`101: Welldone Central Hospital`), `current_branch: 101`
  - Groups: `Reception Group`

#### Development Guardrails:
- **No DevUserSwitcher**: Personas must authenticate through the standard `/login` credentials form.
- **No Auth Bypass**: Routes remain strictly protected behind `ProtectedRoute`.
- **No Demo Buttons**: The login UI remains identical to production.
- **Strict Isolation**: When `VITE_USE_MOCK_AUTH=false`, all authentication and context calls route strictly to the live Master Dashboard BFF.

| **Dashboard Widgets** | *Pending* | Banner, quick access, appointment roster, footfall, occupancy, revenue widgets |
| **Grid Canvas & Customization** | *Pending* | `react-grid-layout` integration, drag-and-drop, card resizing, widget library |
| **Zustand Client Stores** | *Pending* | Dashboard layout persistence and UI preference stores not created yet |
| **Recharts Visualizations** | *Pending* | Chart rendering components not implemented yet |
| **IPD Full Workflows** | *Out of Scope* | Inpatient care, admissions, and ward management strictly out of scope |
| **Layout Server Persistence** | *TBD* | Server-side layout sync pending backend endpoint decision |
| **Production Deployment** | *Pending* | CI/CD pipeline, ingress, and production hosting configuration deferred |
