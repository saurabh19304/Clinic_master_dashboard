# Master Dashboard — Backend Architecture & Frontend ↔ Backend Contract

---

## Decision & Status Classification Guide

To ensure complete clarity during backend engineering discussions, every technical statement, requirement, and architectural topic in this document is explicitly classified using the following taxonomy:

- **`[KNOWN]`**: Directly supported by existing project documentation, approved designs (Figma), or already agreed-upon frontend architecture decisions (documented in `docs/frontend-foundation.md`).
- **`[PROPOSED]`**: A recommended design pattern, convention, or structure offered by the frontend team for review and alignment.
- **`[PROPOSED EXAMPLE]`**: An illustrative data payload, endpoint, role, permission, or parameter provided solely for discussion, **NOT** an established requirement.
- **`[TBD]`**: Currently unresolved; pending formal technical decision.
- **`[BACKEND DECISION]`**: Belongs exclusively to backend architecture sovereignty (e.g., service boundaries, databases, internal protocols, auth implementation).
- **`[FRONTEND DECISION]`**: Belongs to frontend architecture (e.g., component state, client rendering, React Query caching).
- **`[JOINT DECISION]`**: Requires mutual agreement between frontend and backend teams (e.g., API schemas, headers, error contracts).

---

## 1. Purpose

This document establishes the formal engineering contract, integration requirements, and discussion baseline between the **Master Dashboard Frontend** team and the **Backend Engineering** team before live API implementation and integration begin.

The primary objectives of this document are to:
1. Articulate the exact operational and clinical data required by the new Master Dashboard user interface `[KNOWN]`.
2. Separate frontend presentation concerns from backend business domain ownership in a **Microservices Architecture** `[KNOWN]`.
3. Establish architectural clarity that **Frontend Feature $\neq$ API $\neq$ Microservice** `[KNOWN]`.
4. Outline communication options, candidate protocols, authentication/RBAC questions, multi-tenancy models, filtering requirements, layout persistence, and error handling for technical agreement `[JOINT DECISION]`.
5. Provide a prioritized, actionable engineering checklist for upcoming backend alignment meetings.

---

## 2. Scope

### In Scope
- **Master Dashboard Application**: Greenfield standalone Single Page Application (SPA) `[KNOWN]`.
- **Dashboard Widgets & Visualizations**: KPI summary cards, analytics line charts, donut/utilization charts, appointment rosters, quick-access shortcuts, and revenue trendlines derived from approved Figma designs `[KNOWN]`.
- **Dashboard Global & Local Filters**: Date ranges, clinic, branch, doctor/provider, department, and appointment status `[PROPOSED]`.
- **Dashboard Canvas Customization & Persistence**: 2D grid positioning (`x`, `y`, `w`, `h`), widget visibility, ordering, layout versioning, and default layout resets `[PROPOSED]`.
- **Tenant, Clinic, and Branch Context**: Multitenancy propagation, branch switching, and contextual data scoping `[JOINT DECISION]`.
- **Authentication & Authorization Contract**: Session transport, token exchange, RBAC/capabilities contract, and permission-driven UX gating `[JOINT DECISION]`.
- **Frontend $\leftrightarrow$ Microservice Interaction Model**: API Gateway vs. BFF vs. Direct Service calls evaluation `[JOINT DECISION]`.
- **API Contracts & Aggregation**: Request/response schemas, error structures, pagination, sorting, date-time conventions, and mock API decoupling `[JOINT DECISION]`.

### Out of Scope
- **Inpatient Department (IPD) Workflows**: Inpatient admissions, bed management, clinical ward transfers, and nursing care plans are **strictly out of scope** `[KNOWN]`.
  > *Clarification on Ward Occupancy Widget*: The approved Figma design includes a read-only ward bed occupancy visualization. This represents **only a dashboard telemetry data dependency**; it does **NOT** mean we are designing IPD workflows, clinical inpatient systems, or IPD microservices in this document.
- **Machine Learning / Artificial Intelligence (ML/AI) Architecture**: The clinical AI assistant is a **completely separate workstream** `[KNOWN]`. AI model selection, vector databases, RAG pipelines, LLM orchestration, and AI microservices are strictly excluded. The dashboard only provides the visual Floating Action Button (FAB) / side drawer container.
- **Legacy OPD Application Architecture**: Monolith refactoring, legacy PHP/Java/Node backend internals, and existing legacy OPD form rendering `[KNOWN]`.
- **DevOps, Cloud Hosting, & Infrastructure**: CI/CD deployment pipelines, container orchestration, Kubernetes cluster sizing, and database indexing `[BACKEND DECISION]`.
- **Final Microservice Boundary Decisions**: The backend team retains full sovereignty over database schemas, event brokers, and service decomposition `[BACKEND DECISION]`.

---

## 3. Current System Context

```
+----------------------------------------------------+       +---------------------------------------------+
|    Legacy Welldone OPD Frontend (Existing/Active)  |       |   New Master Dashboard Frontend (In Dev)    |
|    - Monolithic / legacy workflow UI               |       |   - Standalone React 19 + Vite + TS SPA     |
|    - Direct legacy API coupling                    |       |   - Tailwind CSS v4 + shadcn/Base UI (Nova) |
|    - Tightly bound to existing clinic operations   |       |   - Zustand (Client UI) + TanStack Query    |
+----------------------------------------------------+       +---------------------------------------------+
                         |                                                                  |
                         | (Legacy Calls)                                                   | (Proposed REST API / BFF / Gateway)
                         v                                                                  v
+----------------------------------------------------+       +---------------------------------------------+
|              Legacy Backend Services               |       |        Target Backend Architecture          |
|              - Monolithic database                 | <---> |        - Microservices Architecture [TBD]   |
|              - Legacy auth & session management    |       |        - API Gateway / BFF / Direct [TBD]   |
+----------------------------------------------------+       +---------------------------------------------+
```

### Context Items & Status
- **Core Architecture & Layering**: The intended architecture is strictly:
  ```text
  Master Dashboard Frontend
          ↓
  Master Dashboard Backend / BFF (/apiV1/master-dashboard/...)
          ↓
  Core / other services
  ```
  The Master Dashboard frontend communicates **exclusively** with its dedicated Master Dashboard Backend / BFF. The frontend must **not** directly depend on legacy OPD APIs or directly call Core services `[CONFIRMED]`.
- **Legacy OPD as Reference Only**: The legacy OPD frontend and APIs serve solely as a historical reference to understand existing clinical workflows and business entities. They are **NOT** the permanent API contract of the Master Dashboard `[CONFIRMED]`.
- **Greenfield Frontend Repository**: The new Master Dashboard is a standalone repository decoupled from the legacy OPD web application `[KNOWN]`.
- **Figma as Visual Source of Truth**: Card shapes, canvas layout, visual hierarchy, and component interactions are based on approved Figma designs `[KNOWN]`.
- **Frontend Architecture & State Separation**: Strictly enforced: `Zustand` owns transient client/UI state; `TanStack Query` owns asynchronous server state; `Axios` handles HTTP transport `[KNOWN]`.
- **Microservices Direction**: The backend team is building the new backend using a **Microservices Architecture** `[KNOWN]`.
- **API Routing / Ingress Topology**: The Master Dashboard BFF routes under `/apiV1/master-dashboard/` aggregating data from Core and downstream services `[CONFIRMED]`.
- **Authentication Infrastructure**: Core token authentication via `POST /token/` and `POST /apiV1/refresh/` using `Authorization: Bearer <access_token>` `[CONFIRMED]`.
- **Canonical Domain Boundaries**: Final service decomposition governing healthcare domains (Appointments, Patients, Staff, Billing, Tenancy) is undecided `[TBD - Backend Decision Required]`.

---

## 4. Master Dashboard Functional Requirements

The following table maps user-facing dashboard requirements identified from the Figma designs to candidate business domains. **Candidate services are non-binding suggestions for discussion; final microservice boundaries belong to the backend team.**

| Feature | Frontend Requirement `[KNOWN]` | Data Required `[PROPOSED]` | Business Domain `[PROPOSED]` | Candidate Service `[TBD]` | API Needed `[TBD]` | Persistence `[TBD]` | Architectural Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Welcome Banner** | Greeting, clinician shift overview, care highlights, pending alerts | Doctor profile name, shift status, summary counts of today's consults / pending items | Provider & Clinical Operations | `Provider Service` + `Clinical Ops` | Aggregated banner summary API | Server (read-only) | `PROPOSED` |
| **Quick Access Services** | Grid of shortcuts to internal modules with dynamic badge indicators | Service registry list, active module status, unread/pending badges per module | Navigation & Core Platform | `App Navigation Service` / `BFF` | Get module shortcuts | Server (Role-based) | `PROPOSED` |
| **Upcoming Appointments** | Tabular/list view of upcoming consults, queue tokens, and statuses | Patient ID/Name, appointment time, token number, doctor, visit type, status | Appointment Management | `Appointment Service` | Appointment query API | Server (Transactional) | `PROPOSED` |
| **OPD Footfall Chart** | Multi-series line chart showing patient arrivals over hourly/daily ranges | Timestamp intervals, new patient count, follow-up count, total volume | Clinic Analytics & OPD | `Analytics Service` / `OPD Service` | Footfall time-series API | Server (Aggregated read) | `PROPOSED` |
| **Ward Occupancy Chart** | Donut/progress chart showing bed occupancy breakdown across wards | Ward category (ICU, Emergency, General, Private), total beds, occupied beds | Inpatient Telemetry (Read-only KPI) | `Facility Service` | Ward occupancy summary API | Server (Read-only telemetry) | `PROPOSED` |
| **Revenue Metric Card** | Total revenue metric, % delta vs. prior period, sparkline trendline | Total amount, currency symbol, percentage change, period-over-period sparkline points | Financial / Billing | `Billing Service` | Financial KPI summary API | Server (Aggregated read) | `PROPOSED` |
| **Doctor Availability Roster**| List of active doctors on duty, shift timings, room/OPD counter | Doctor ID, doctor name, specialization, OPD counter room, on-duty status | Provider / Staff Management | `Provider Service` | On-duty doctors API | Server (Transactional) | `PROPOSED` |
| **Global Dashboard Filters** | Header dropdowns for Clinic, Branch, Doctor, Date Range, Status | Active clinic list, branch list, provider list, current filter state | Identity & Tenancy | `Tenant Service` + Domain Services | Tenant/Branch/Provider list APIs | Client (Session / Store) | `PROPOSED` |
| **Customizable Grid Canvas** | 2D drag-and-drop, resize, reorder, and remove cards on 12-col grid | Active widget IDs, coordinates (`x, y, w, h`), visibility flags, layout version | User Preferences | `User Preference Service` | Get / Put layout preference API | Server + LocalStorage fallback | `PROPOSED` |
| **Widget Library Modal** | Catalog modal allowing users to browse, toggle, and add widgets | List of available widget definitions, category, default dimensions | UI Metadata & Catalog | `User Preference Service` / Frontend | Static catalog or Catalog API | `JOINT DECISION` | `PROPOSED` |
| **Reset Layout Action** | Restore default 12-column grid configuration based on user role | Default role layout coordinates and widget IDs | UI Metadata / User Prefs | `User Preference Service` / Frontend | Delete / Reset layout preference API | Server / Client | `PROPOSED` |

---

## 5. Widget-by-Widget Data Contract

The fields, endpoints, and structures below are **illustrative proposed examples** provided to clarify frontend data consumption needs. Final field naming, types, and endpoints remain `[TBD - Joint / Backend Decision Required]`.

### 5.1 Welcome Banner Widget
- **Purpose**: Displays a personalized greeting to the logged-in doctor/admin, summarizing immediate operational responsibilities `[KNOWN]`.
- **Expected UI**: Gradient/accent card with clinician avatar, personalized greeting text, 2–4 high-level stat pill badges, and current date/shift indicator `[KNOWN]`.
- **Data Required**: Clinician name, greeting salutation, shift label, summary counts array `[PROPOSED]`.
- **Business Domain**: Provider Identity & Daily Operations `[PROPOSED]`.
- **Candidate Backend Service**: `Provider Service` (or aggregated via `Dashboard BFF`) `[TBD - BACKEND DECISION]`.
- **Proposed Example Fields**:
  - *Required*: `doctorName: string`, `shiftName: string`, `summaryStats: Array<{ label: string, count: number }>`
  - *Optional*: `avatarUrl?: string`, `greetingMessageOverride?: string`, `urgentAlertCount?: number`
- **Aggregation**: Combines clinician identity with operational queue counts `[JOINT DECISION]`.
- **Filters**: Scoped to the authenticated doctor and active branch context `[PROPOSED]`.
- **Date Range**: Current operational date/shift `[PROPOSED]`.
- **Sorting / Pagination**: N/A `[PROPOSED]`.
- **Refresh Behavior**: `TBD [JOINT DECISION]` — Options: on window focus, background revalidation, or manual refresh button.
- **Loading State**: Skeleton card with avatar shimmer and placeholder stat chips `[FRONTEND DECISION]`.
- **Empty State**: Neutral greeting with zero-count indicators `[FRONTEND DECISION]`.
- **Error State**: Displays clinician name from session with inline message: *"Operational highlights unavailable"* `[FRONTEND DECISION]`.
- **API Endpoint**: `TBD` (`PROPOSED EXAMPLE: GET /api/v1/dashboard/welcome-summary`).
- **Service Owner**: `TBD [BACKEND DECISION]`.
- **Cross-Service Dependency**: High if merging Provider profile with Appointment/Queue counters `[TBD]`.
- **Open Questions**: Does backend pre-aggregate greeting chips, or should frontend aggregate them from independent queue queries?

---

### 5.2 Recently Visited / Quick Access Services Widget
- **Purpose**: Provides quick navigation tiles to core clinical modules with dynamic operational badges `[KNOWN]`.
- **Expected UI**: Responsive grid of icon tiles (OPD Appointments, IPD Patients, Growth Charts, Patient Profiles, OPD Registry, ABHA Dashboard, Billing) `[KNOWN]`.
- **Data Required**: List of enabled modules, display titles, route URLs, icon identifiers, and dynamic badge indicators `[PROPOSED]`.
- **Business Domain**: Application Navigation, RBAC, and User Preferences `[PROPOSED]`.
- **Candidate Backend Service**: `Core Platform / User Preference Service` `[TBD - BACKEND DECISION]`.
- **Proposed Example Fields**:
  - *Required*: `modules: Array<{ moduleId: string, title: string, path: string, icon: string, isEnabled: boolean }>`
  - *Optional*: `badgeCount?: number`, `badgeType?: string`
- **Aggregation**: Filters module catalog by user's RBAC role and decorates with active queue counts `[JOINT DECISION]`.
- **Filters**: User role and branch subscription `[PROPOSED]`.
- **Date Range / Sorting / Pagination**: N/A `[PROPOSED]`.
- **Refresh Behavior**: `TBD [JOINT DECISION]` — Stale-while-revalidate; changes infrequently during an active session.
- **Loading / Empty / Error State**: Skeleton tiles; fallback to hardcoded default navigation paths on error `[FRONTEND DECISION]`.
- **API Endpoint**: `TBD` (`PROPOSED EXAMPLE: GET /api/v1/users/me/shortcuts`).
- **Service Owner**: `TBD [BACKEND DECISION]`.
- **Cross-Service Dependency**: Medium (requires permission checks across modules) `[TBD]`.
- **Open Questions**: Are badge counts live dynamic indicators, or should shortcuts be pure navigation links?

---

### 5.3 Upcoming Appointments List Widget
- **Purpose**: Displays a chronological roster of patient consultations scheduled for the current session `[KNOWN]`.
- **Expected UI**: Card containing a searchable/filterable mini-table or roster list showing appointment time, patient name/MRN, age/gender, visit type, token number, assigned doctor, and status badge `[KNOWN]`.
- **Data Required**: Array of appointment objects, total count, queue summary counts `[PROPOSED]`.
- **Business Domain**: Appointment & Scheduling Management `[PROPOSED]`.
- **Candidate Backend Service**: `Appointment Service` `[TBD - BACKEND DECISION]`.
- **Proposed Example Fields**:
  - *Required*: `appointmentId: string`, `tokenNumber: string`, `scheduledTime: string (ISO-8601)`, `patientId: string`, `patientName: string`, `status: string` (`PROPOSED STATUS ENUM EXAMPLES: "SCHEDULED", "ARRIVED", "IN_CONSULTATION", "COMPLETED", "CANCELLED"`)
  - *Optional*: `patientGender?: string`, `patientAge?: number`, `visitType?: string`, `doctorId?: string`, `doctorName?: string`, `roomNumber?: string`
- **Aggregation**: Direct query against appointment domain `[TBD]`.
- **Filters**: `branchId`, `doctorId`, `date`, `status` `[PROPOSED]`.
- **Date Range**: Default today; customizable via date picker `[PROPOSED]`.
- **Sorting**: Ascending by `scheduledTime` or `tokenNumber` `[PROPOSED]`.
- **Pagination**: `TBD [JOINT DECISION]` — Cursor or limit-offset pagination (e.g., default limit: 10 items for card view).
- **Refresh Behavior**: `TBD [JOINT DECISION]` — Options: polling, WebSocket/SSE push, or manual refresh button.
- **Loading / Empty / Error State**: Table skeleton; placeholder icon for zero records; localized retry alert on error `[FRONTEND DECISION]`.
- **API Endpoint**: `TBD` (`PROPOSED EXAMPLE: GET /api/v1/appointments`).
- **Service Owner**: `TBD [BACKEND DECISION]`.
- **Cross-Service Dependency**: Medium (depends on whether Patient demographic fields are embedded or joined) `[TBD]`.
- **Open Questions**: Does `Appointment Service` embed denormalized patient demographic fields (`name`, `age`, `gender`), or must they be resolved via a separate Patient service?

---

### 5.4 OPD Footfall Analytics Chart Widget
- **Purpose**: Visualizes patient traffic patterns over time to help assess peak hours and clinic capacity `[KNOWN]`.
- **Expected UI**: Multi-series line chart (using Recharts) featuring distinct colored series for New Patients, Follow-up Patients, and Total Visits, with tooltips and interval toggles `[KNOWN]`.
- **Data Required**: Time-series array containing timestamp buckets and volume metrics per series `[PROPOSED]`.
- **Business Domain**: Clinical Analytics & OPD Operations `[PROPOSED]`.
- **Candidate Backend Service**: `Analytics Service` / `Reporting Service` / `OPD Service` `[TBD - BACKEND DECISION]`.
- **Proposed Example Fields**:
  - *Required*: `period: string`, `dataPoints: Array<{ timestamp: string, label: string, newPatients: number, followUpPatients: number, total: number }>`
  - *Optional*: `comparisonDataPoints?: Array<{ ... }>`, `peakBucketLabel?: string`
- **Aggregation**: High (requires time-bucket aggregation across appointment or check-in records) `[BACKEND DECISION]`.
- **Filters**: `clinicId`, `branchId`, `doctorId`, `dateFrom`, `dateTo`, `interval` `[PROPOSED]`.
- **Date Range**: Past 24 hours, past 7 days, past 30 days, or custom `[PROPOSED]`.
- **Sorting**: Chronological by timestamp `[PROPOSED]`.
- **Pagination**: N/A (bounded time series) `[PROPOSED]`.
- **Refresh Behavior**: `TBD [JOINT DECISION]` — On filter change or manual refresh; cached on backend.
- **Loading / Empty / Error State**: Chart wireframe shimmer; empty canvas placeholder; localized retry card `[FRONTEND DECISION]`.
- **API Endpoint**: `TBD` (`PROPOSED EXAMPLE: GET /api/v1/analytics/opd-footfall`).
- **Service Owner**: `TBD [BACKEND DECISION]`.
- **Cross-Service Dependency**: High if analytics pulls from an operational data store or event bus `[TBD]`.
- **Open Questions**: Is footfall computed on the fly from transactional tables, or served from a pre-aggregated analytics store / read replica?

---

### 5.5 Ward Bed Occupancy Donut Chart Widget
- **Purpose**: Provides operational telemetry on inpatient bed capacity and ward occupancy rates `[KNOWN]`.
  > *Scope Boundary*: This widget is **strictly a read-only dashboard telemetry KPI visualization** from the approved Figma design. It does **NOT** represent inpatient clinical workflows, bed booking systems, or nursing management systems.
- **Expected UI**: Donut chart with centered percentage score, legend with color-coded categories, and total bed counts `[KNOWN]`.
- **Data Required**: Aggregated occupancy breakdown across ward categories `[PROPOSED]`.
- **Business Domain**: Facility & Ward Telemetry (Read-only) `[PROPOSED]`.
- **Candidate Backend Service**: `Facility Service` `[TBD - BACKEND DECISION]`.
- **Proposed Example Fields**:
  - *Required*: `overallOccupancyRate: number`, `totalBeds: number`, `occupiedBeds: number`, `wards: Array<{ wardType: string, label: string, occupied: number, capacity: number }>`
  - *Optional*: `availableBeds?: number`, `maintenanceBeds?: number`
- **Aggregation**: Aggregated count of occupied vs. total beds grouped by ward type `[BACKEND DECISION]`.
- **Filters**: `branchId` `[PROPOSED]`.
- **Date Range**: Current point-in-time snapshot `[PROPOSED]`.
- **Sorting / Pagination**: N/A `[PROPOSED]`.
- **Refresh Behavior**: `TBD [JOINT DECISION]` — Options: polling, push, or manual refresh.
- **Loading / Empty / Error State**: Circular skeleton shimmer; grayed donut ring for zero beds; error alert on failure `[FRONTEND DECISION]`.
- **API Endpoint**: `TBD` (`PROPOSED EXAMPLE: GET /api/v1/facilities/ward-occupancy`).
- **Service Owner**: `TBD [BACKEND DECISION]`.
- **Cross-Service Dependency**: Low/Medium (confined to facility telemetry domain) `[TBD]`.
- **Open Questions**: Is bed status tracked in near real-time, or updated via periodic batch snapshots?

---

### 5.6 OPD Revenue Summary Card Widget
- **Purpose**: Summarizes revenue generated from OPD consultations, procedures, and pharmacy orders over a specified period `[KNOWN]`.
- **Expected UI**: Metric card with total monetary figure, currency indicator, percentage delta pill badge vs. prior period, and a compact SVG sparkline trendline `[KNOWN]`.
- **Data Required**: Total revenue amount, prior period revenue, growth rate percentage, sparkline time series `[PROPOSED]`.
- **Business Domain**: Financial & Billing Management `[PROPOSED]`.
- **Candidate Backend Service**: `Billing Service` / `Finance Service` `[TBD - BACKEND DECISION]`.
- **Proposed Example Fields**:
  - *Required*: `totalAmount: number`, `currency: string`, `percentageDelta: number`, `periodLabel: string`, `sparkline: Array<{ date: string, amount: number }>`
  - *Optional*: `cashAmount?: number`, `insuranceAmount?: number`, `upiAmount?: number`
- **Aggregation**: High (sums finalized transactions across date range and compares against prior window) `[BACKEND DECISION]`.
- **Filters**: `branchId`, `dateFrom`, `dateTo`, `doctorId` `[PROPOSED]`.
- **Date Range**: Today, This Week, This Month, or custom window `[PROPOSED]`.
- **Sorting / Pagination**: Chronological sparkline; no pagination `[PROPOSED]`.
- **Refresh Behavior**: `TBD [JOINT DECISION]` — Manual refresh or revalidation on filter change.
- **Loading / Empty / Error State**: Metric skeleton; ₹0.00 zero state; localized retry error card `[FRONTEND DECISION]`.
- **API Endpoint**: `TBD` (`PROPOSED EXAMPLE: GET /api/v1/billing/revenue-summary`).
- **Service Owner**: `TBD [BACKEND DECISION]`.
- **Cross-Service Dependency**: High (requires payment reconciliation and branch scoping) `[TBD]`.
- **Open Questions**: What specific roles are permitted to view financial metrics? Is this endpoint restricted to Clinic Admins?

---

### 5.7 Doctor Availability / On-Duty Roster Widget
- **Purpose**: Informs staff which physicians are actively on duty, their room assignment, and current consultation status `[KNOWN]`.
- **Expected UI**: Card with avatar roster, doctor name, specialization, assigned room/counter number, and availability badge `[KNOWN]`.
- **Data Required**: Array of doctor records with shift and availability markers `[PROPOSED]`.
- **Business Domain**: Staff Management & Provider Scheduling `[PROPOSED]`.
- **Candidate Backend Service**: `Provider Service` / `Roster Service` `[TBD - BACKEND DECISION]`.
- **Proposed Example Fields**:
  - *Required*: `doctorId: string`, `doctorName: string`, `specialization: string`, `roomNumber: string`, `availabilityStatus: string` (`PROPOSED STATUS ENUM EXAMPLES: "AVAILABLE", "IN_CONSULT", "BREAK", "OFFLINE"`)
  - *Optional*: `activeQueueCount?: number`, `contactExtension?: string`
- **Aggregation**: Medium (joins provider profile with shift schedule and active consultation lock) `[BACKEND DECISION]`.
- **Filters**: `branchId`, `departmentId` `[PROPOSED]`.
- **Date Range**: Current active shift `[PROPOSED]`.
- **Sorting / Pagination**: Status priority, then alphabetical; vertical scroll if roster exceeds card height `[PROPOSED]`.
- **Refresh Behavior**: `TBD [JOINT DECISION]` — Options: polling, push, or manual refresh.
- **Loading / Empty / Error State**: Avatar skeleton rows; placeholder for no active clinicians; error retry card `[FRONTEND DECISION]`.
- **API Endpoint**: `TBD` (`PROPOSED EXAMPLE: GET /api/v1/providers/active-roster`).
- **Service Owner**: `TBD [BACKEND DECISION]`.
- **Cross-Service Dependency**: Medium (roster joined with queue status) `[TBD]`.
- **Open Questions**: Is availability status manually toggled by clinicians, or derived automatically from active EMR locks?

---

## 6. Microservice Architecture Considerations

### Core Principle: Frontend Feature $\neq$ API $\neq$ Microservice `[KNOWN]`
A fundamental architectural guideline is that a frontend dashboard feature must **never** be presumed to map 1:1 to a backend microservice.

```
+-----------------------------------------------------------------------------------------------+
| FRONTEND LAYER [KNOWN]                                                                        |
| [Welcome Banner Card]    [Upcoming Appointments List]    [OPD Footfall Chart]   [Filters]     |
+-----------------------------------------------------------------------------------------------+
                                               |
                                               v
+-----------------------------------------------------------------------------------------------+
| API CONSUMPTION CONTRACT [TBD - JOINT DECISION]                                               |
| (Candidate endpoints: /dashboard/summary  OR  /appointments  OR  /analytics/footfall)        |
+-----------------------------------------------------------------------------------------------+
                                               |
                                               v
+-----------------------------------------------------------------------------------------------+
| INGRESS & ROUTING LAYER (API Gateway / BFF / Ingress Proxy) [TBD - BACKEND DECISION]          |
| - Authenticates request, validates tenant/branch context, coordinates downstream routing      |
+-----------------------------------------------------------------------------------------------+
                         |                        |                        |
                         v                        v                        v
+-----------------------------+ +-----------------------------+ +-------------------------------+
| Candidate Microservice A    | | Candidate Microservice B    | | Candidate Microservice C      |
| (e.g., Appointments Domain) | | (e.g., Patient Domain)      | | (e.g., Billing Domain)        |
| - Database A                | | - Database B                | | - Database C                  |
+-----------------------------+ +-----------------------------+ +-------------------------------+
```

The table below analyzes candidate business domains for dashboard requirements. **All candidate service names and final microservice boundaries are `[TBD - BACKEND DECISION]`.**

| Dashboard Requirement | Business Domain `[PROPOSED]` | Candidate Service `[TBD]` | Data Owner `[TBD]` | API `[TBD]` | Cross-Service Dependency `[TBD]` | Aggregation Required `[TBD]` | Final Decision Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Welcome Banner** | Provider & Ops | `Provider Service` | Provider DB & Appointments DB | `/dashboard/welcome-summary` | Yes (Provider + Queue counts) | Yes (BFF / Gateway / Service) | `TBD - Joint Decision Required` |
| **Quick Shortcuts** | Platform & Navigation | `User Preference Service` | App Config & RBAC DB | `/users/me/shortcuts` | Yes (Module catalog + Role checks) | Yes (Auth / Platform) | `TBD - Backend Decision Required` |
| **Appointments List** | Appointments | `Appointment Service` | Appointments DB | `/appointments` | Potential (Patient demographics) | Optional (denormalized vs join) | `TBD - Backend Decision Required` |
| **Footfall Analytics** | Analytics & OPD | `Analytics Service` | Event Store / Read Replicas | `/analytics/opd-footfall` | Yes (Check-in events from Appointments) | Yes (Analytics Pipeline) | `TBD - Backend Decision Required` |
| **Ward Occupancy** | Inpatient Telemetry | `Facility Service` | Facility DB | `/facilities/ward-occupancy` | No (Contained within Facility domain) | No | `TBD - Backend Decision Required` |
| **Revenue Summary** | Financial / Billing | `Billing Service` | Invoicing / Ledger DB | `/billing/revenue-summary` | No (Internal to Billing domain) | Internal calculation | `TBD - Backend Decision Required` |
| **Doctor Availability** | Staff & Scheduling | `Provider Service` | Provider Shift DB | `/providers/active-roster` | Potential (Active consult locks) | Optional | `TBD - Backend Decision Required` |
| **Layout Persistence** | User Preferences | `User Preference Service` | User UI Preference DB | `/users/me/dashboard-layout` | No (Isolated to user/dashboard) | No | `TBD - Backend Decision Required` |

---

## 7. Frontend $\rightarrow$ Microservices Communication

The frontend requires an agreed-upon topological pattern to communicate with the backend microservices. Three candidate options are analyzed below for technical discussion.

```
OPTION A: API Gateway Pattern
[Frontend SPA] ---> [API Gateway (Routing & Auth)] ---> [Service A] / [Service B] / [Service C]

OPTION B: Dashboard BFF (Backend-For-Frontend) Pattern
[Frontend SPA] ---> [Dashboard BFF (Aggregation & Auth)] ---> [Service A] + [Service B] + [Service C]

OPTION C: Direct Microservice APIs (Multiple Endpoints)
[Frontend SPA] ---> [Service A API]
               ---> [Service B API]
               ---> [Service C API]
```

### Architectural Comparison Matrix

| Evaluation Dimension | Option A: API Gateway Pattern | Option B: Dashboard BFF Pattern | Option C: Direct Service APIs |
| :--- | :--- | :--- | :--- |
| **Frontend Complexity** | **Moderate**: Calls standard REST endpoints through a unified origin/base URL. | **Low**: Calls dedicated, dashboard-shaped aggregation endpoints. | **High**: Must manage multiple service base URLs, schemas, and token contexts. |
| **Backend Complexity** | **Moderate**: Requires configuring reverse proxy, path routing, and auth plugins. | **High**: Requires creating and maintaining a specialized BFF service. | **Low**: No intermediate layers; services expose raw endpoints directly. |
| **Aggregation Location** | Reverse proxy routes requests; aggregation occurs either per service or on frontend. | High-speed server-side aggregation across internal services. | Frontend must issue multiple browser requests and aggregate in JavaScript. |
| **Authentication Handling** | **Centralized**: Gateway verifies auth once and injects user/tenant context downstream. | **Centralized**: BFF terminates auth session and propagates credentials to internal services. | **Decentralized**: Every microservice must validate tokens, permissions, and session cookies. |
| **Authorization / RBAC** | Gateway checks coarse permissions; fine checks delegated to services. | BFF filters and shapes data precisely according to the user's role. | Each individual service must implement independent RBAC checks. |
| **Failure Isolation** | **Good**: A failure in Billing does not impact the Appointment route. | **Moderate**: BFF must handle partial failures gracefully to avoid failing the entire response. | **Highest**: Each network call fails independently at the browser level. |
| **Browser Request Volume**| Moderate (independent requests per dashboard domain). | Lowest (1–2 aggregated initial requests). | Highest (multiple independent requests per domain/widget). |
| **Browser Caching** | **Fine-grained**: TanStack Query caches each domain resource independently. | **Coarse**: Aggregated payloads make granular invalidation more complex. | **Fine-grained**: Direct cache control per service endpoint. |
| **Service Discovery** | Gateway handles service discovery internally. | BFF handles service discovery internally. | Frontend must be statically configured with all public service addresses. |
| **API Versioning** | Managed at gateway route level (e.g., `/api/v1/appointments`). | Managed at BFF route level (e.g., `/api/v1/dashboard/overview`). | Each service versions independently; breaking changes harder to track. |
| **Observability & Tracing** | Request tracing via correlation IDs injected at Gateway. | End-to-end tracing from BFF through internal gRPC/HTTP calls. | Difficult to correlate disparate browser calls across independent services. |
| **Scalability** | Standard stateless gateway scales horizontally easily. | BFF scales horizontally according to dashboard load. | Services scale independently based on their own query loads. |
| **Maintainability** | Clean separation of concerns; backend services stay decoupled. | High coupling between dashboard UI needs and the BFF codebase. | High risk of frontend becoming tightly coupled to internal service models. |

**Status**: `TBD - Backend Decision Required / Joint Decision Required`.

---

## 8. Dashboard Aggregation Strategy

When a user loads the Master Dashboard, data is required from multiple business domains (Appointments, Analytics, Facilities, Billing). The decision of **where** that aggregation takes place determines latency, bandwidth, and fault tolerance.

```
Aggregation Strategy Comparison:

1. Server-Side Aggregation (BFF / Aggregator Service)
   Browser ──(1 Request)──> [ BFF Aggregator ]
                                  ├──> [ Appointment Service ]
                                  ├──> [ Analytics Service ]
                                  ├──> [ Facility Service ]
                                  └──> [ Billing Service ]

2. Client-Side Aggregation (Direct / Gateway Routing)
   Browser ──(Request 1: Appointments)──> [ Gateway ] ──> [ Appointment Service ]
   Browser ──(Request 2: Analytics)───────> [ Gateway ] ──> [ Analytics Service ]
   Browser ──(Request 3: Facilities)──────> [ Gateway ] ──> [ Facility Service ]
   Browser ──(Request 4: Billing)─────────> [ Gateway ] ──> [ Billing Service ]
```

### Trade-off Considerations for Backend Discussion
1. **Server-Side Aggregation (BFF / Orchestrator)**:
   - *Pros*: Minimizes mobile/browser latency; reduces payload sizes; executes fan-out queries across internal high-speed networks; simplifies frontend state.
   - *Cons*: Introduces a single point of aggregation logic; if the BFF fails, multiple widgets can be blocked unless fallback handling is robust.
2. **Client-Side Aggregation via Individual Domain APIs**:
   - *Pros*: Maximum failure isolation (if Billing fails, Appointments and Charts still render); granular TanStack Query caching per domain; independent refetch intervals.
   - *Cons*: Repeated HTTP request overhead; duplicate transmission of tenant/auth headers; potential connection limit bottlenecks on slower connections.

**Status**: `TBD - Joint Decision Required`.

---

## 9. API Architecture

The engineering team must evaluate an Aggregated Dashboard API, Separate Domain APIs, or a Hybrid model.

```
HYBRID ARCHITECTURE (PROPOSED FOR DISCUSSION):
+---------------------------------------------------------------------------------------+
|  PROPOSED EXAMPLE 1: Fast Summary (Critical Path)                                     |
|  GET /api/v1/dashboard/summary                                                        |
|  -> Delivers: Clinician Greeting, Summary Badges, Key Counters                        |
+---------------------------------------------------------------------------------------+
|  PROPOSED EXAMPLE 2: Appointments Grid                                                |
|  GET /api/v1/appointments?date=today&limit=10                                         |
|  -> Delivers: Paginated, filterable appointment roster                                |
+---------------------------------------------------------------------------------------+
|  PROPOSED EXAMPLE 3: Analytics Footfall Time Series                                   |
|  GET /api/v1/analytics/footfall?interval=hourly&range=7d                              |
|  -> Delivers: Chart series data points (potentially cached on backend)                |
+---------------------------------------------------------------------------------------+
|  PROPOSED EXAMPLE 4: Ward Telemetry                                                   |
|  GET /api/v1/facilities/ward-occupancy                                                |
|  -> Delivers: Point-in-time bed utilization breakdown (read-only KPI)                 |
+---------------------------------------------------------------------------------------+
```

### Evaluation of Approaches
- **Pure Aggregated Dashboard API** (`PROPOSED EXAMPLE: GET /api/v1/dashboard/overview`):
  - *Risk*: Bound to the slowest backend service. If the heavy Analytics query is slow, the entire dashboard payload is delayed.
- **Pure Domain APIs** (`PROPOSED EXAMPLE: /appointments`, `/analytics`, `/billing`, `/facilities`):
  - *Advantage*: Fast widgets render immediately; slower widgets stream in independently via TanStack Query.
  - *Risk*: Multiple network requests on initial page load.
- **Hybrid Approach**:
  - A lightweight summary endpoint delivers high-priority badges and greetings, while heavy analytical charts and transactional lists load independently.

**Status**: `TBD - Joint Decision Required`.

---

## 10. API Contract Requirements

Every backend API consumed by the frontend should follow a standardized contract specification.

### Proposed Contract Template (PROPOSED FOR DISCUSSION)

```yaml
Endpoint: /api/v1/<domain>/<resource>
HTTP Method: GET | POST | PUT | PATCH | DELETE
Service Owner: TBD [BACKEND DECISION]
API Version: v1 [PROPOSED]

Security:
  Authentication: TBD [BACKEND DECISION] (PROPOSED EXAMPLE: Bearer JWT in Authorization Header)
  Authorization: TBD [BACKEND DECISION] (PROPOSED EXAMPLE: Permission check e.g. "appointments:read")
  Context: TBD [JOINT DECISION] (PROPOSED EXAMPLE: X-Tenant-ID, X-Clinic-ID, X-Branch-ID)

Request Specifications:
  Path Parameters:
    - id (String): Unique identifier
  Query Parameters:
    - branchId (String): Branch scope [Required]
    - dateFrom (ISO-8601 Date string): [Optional]
    - dateTo (ISO-8601 Date string): [Optional]
    - page (Integer): 1-indexed page number [Default: 1]
    - limit (Integer): Items per page [Default: 10]
    - sort (String): Field name with prefix +/- (PROPOSED EXAMPLE: "-scheduledTime")
  Request Body (JSON):
    schema: { ... }

Response Specifications (PROPOSED ENVELOPE EXAMPLE):
  HTTP 200 OK:
    {
      "success": true,
      "data": { ... },
      "meta": {
        "timestamp": "2026-09-29T10:00:00Z",
        "correlationId": "req-uuid-example",
        "pagination": {
          "total": 142,
          "page": 1,
          "limit": 10,
          "totalPages": 15
        }
      }
    }

Error Specifications (PROPOSED ENVELOPE EXAMPLE):
  HTTP 4xx / 5xx:
    {
      "success": false,
      "error": {
        "code": "ERROR_CODE_STRING",
        "message": "Human-readable explanation of error.",
        "details": [],
        "correlationId": "req-uuid-example"
      }
    }
```

**Status**: `TBD - Joint Decision Required`.

---

## 11. Request / Response Schema Strategy

### Raw Domain Data vs. Dashboard-Ready Shaped Data
- **Raw Domain Data**: Returns internal database entities (e.g., internal foreign keys, full database records).
  - *Problem*: Forces the browser to compute aggregates, filter out irrelevant fields, and perform heavy string parsing in JavaScript.
- **Dashboard-Ready Aggregated Data**: Returns formatted metrics, ready-to-plot chart arrays, and display-ready labels.
  - *Recommendation `[PROPOSED]`*: Backend/BFF delivers data structured for UI consumption (labels, ISO timestamps, pre-computed counts and percentages) while preserving raw IDs for click-through actions.

### Schema Conventions `[PROPOSED FOR DISCUSSION]`
- **Identifiers**: Strings (UUIDs or prefixed strings). Avoid large raw 64-bit integers that can cause JavaScript precision loss.
- **Monetary Values**: Deliver as numeric amounts accompanied by an explicit currency code (e.g., `{ "amount": 14500.50, "currency": "INR" }`). Avoid pre-formatting currency strings with embedded symbols on the backend.
- **Percentages**: Numeric format (0–100 or 0.0–1.0 ratio). Needs consistency across all endpoints.
- **Nullable vs. Omitted**: Nullable fields should be explicitly typed `T | null` rather than unpredictably omitted from JSON objects.
- **Enums**: Upper snake-case strings (e.g., `PROPOSED EXAMPLES: SCHEDULED, IN_CONSULTATION, CANCELLED`).

**Status**: `TBD - Joint Decision Required`.

---

## 12. Date and Time Contract

Healthcare operations are fundamentally bound to local clinic operating hours. An appointment scheduled for 9:00 AM at a clinic must not shift display times based on an administrator's remote device timezone.

### Date/Time Standards for Discussion `[PROPOSED]`
1. **Timestamp Serialization**: All timestamps transmitted in **ISO-8601 UTC format** with explicit timezone indicator:
   `YYYY-MM-DDTHH:mm:ss.sssZ` (e.g., `2026-09-29T03:30:00.000Z`) `[PROPOSED]`.
2. **Date-Only Fields**: Date-only values (such as birthdates or calendar date filters) transmitted in calendar format:
   `YYYY-MM-DD` (e.g., `2026-09-29`) without synthetic time strings `[PROPOSED]`.
3. **Clinic Operating Timezone**: The backend specifies the canonical timezone of the active clinic/branch (e.g., `Asia/Kolkata`) in tenant metadata. The frontend anchors daily boundaries and date pickers to this timezone `[JOINT DECISION]`.
4. **Range Semantics**: Explicit agreement required on whether `dateFrom` and `dateTo` boundaries are inclusive or exclusive `[JOINT DECISION]`.

**Status**: `TBD - Joint Decision Required`.

---

## 13. Dashboard Filters

The Master Dashboard supports global and widget-level filters based on Figma requirements.

```
+----------------------------------------------------------------------------------------------------+
| GLOBAL FILTER BAR [PROPOSED UI]:                                                                   |
| [ Clinic: Select v ] [ Branch: Select v ] [ Doctor: All Doctors v ] [ Date: Select Range v ]       |
+----------------------------------------------------------------------------------------------------+
```

### Supported Filter Matrix `[PROPOSED FOR DISCUSSION]`

| Filter Name | UI Control `[KNOWN]` | Parameter Representation `[PROPOSED EXAMPLE]` | Default Value `[PROPOSED]` | Scope `[PROPOSED]` | Persistence `[PROPOSED]` | Backend Validation `[TBD]` |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Clinic** | Select Dropdown | `clinicId: string` | User's Primary Clinic | Global (All Widgets) | Session / LocalStorage | User must have access in Tenant DB |
| **Branch** | Select Dropdown | `branchId: string` | User's Default Branch | Global (All Widgets) | Session / LocalStorage | Branch must belong to active Clinic |
| **Doctor / Provider**| Searchable Select | `doctorId: string \| "ALL"` | Logged-in Doctor or "ALL" | Global / Appointments | Transient / URL state | Provider must be active in branch |
| **Date Range** | Presets + Custom Picker | `preset: string`, `dateFrom`, `dateTo` | Current Day Preset | Global / Charts | URL State | `dateTo >= dateFrom`, maximum window validation |
| **Appointment Status**| Multi-select Chips | `status: Array<string>` | Active Status Set | Appointments Widget | Widget state | Must match valid appointment status enum |
| **Department** | Select Dropdown | `departmentId: string \| "ALL"` | `"ALL"` | Roster / Footfall | Transient | Must exist in facility registry |

**Status**: `TBD - Joint Decision Required`.

---

## 14. Tenant, Facility, and Branch Context

### 14.1 Tenancy Hierarchy `[KNOWN]`
The Welldone Health system operates as a multi-tenant platform where an organization (Tenant) may operate multiple Clinics, and each Clinic may have multiple physical Branches/Facilities:

```text
Tenancy Hierarchy:
[ Organization / Tenant ]
       │
       ├──> [ Clinic 1 ]
       │          ├──> [ Branch / Facility A ]
       │          └──> [ Branch / Facility B ]
       │
       └──> [ Clinic 2 ]
                  └──> [ Branch / Facility Main ]
```

### 14.2 Authenticated Context Contract `[CONFIRMED]`
The Master Dashboard BFF provides an authenticated context endpoint to bootstrap the user's operational session:

- **Endpoint**: `GET /apiV1/master-dashboard/context/`
- **HTTP Method**: `GET`
- **Security**: `Authorization: Bearer <access_token>`
- **Response Format**: Wrapped in the standard BFF success envelope `ApiResponse<DashboardContext>`.
- **Payload Schema (Actual Backend snake_case)**:
  ```json
  {
    "status": "success",
    "data": {
      "user": {
        "id": 101,
        "name": "Dr. Arvind Sharma",
        "email": "arvind@welldonehealth.com",
        "username": "9999900001",
        "contact": "9999900001"
      },
      "doctor": {
        "id": 18,
        "name": "Dr. Arvind Sharma",
        "specialization": "General Physician"
      },
      "role": {
        "id": 7,
        "name": "Doctor Owner",
        "permissions": ["*"]
      },
      "current_branch": {
        "id": 101,
        "name": "Welldone Central Hospital",
        "code": "WCH-01"
      },
      "available_branches": [
        {
          "id": 101,
          "name": "Welldone Central Hospital",
          "code": "WCH-01"
        },
        {
          "id": 102,
          "name": "Welldone Express Clinic",
          "code": "WEC-02"
        }
      ]
    },
    "message": "Context loaded.",
    "error": null
  }
  ```

### 14.3 Facility vs. Branch Terminology Distinction `[CONFIRMED]`
There is a semantic distinction between the backend data model and the user-facing product terminology:
- **Backend Contract**: Uses `branch`, `current_branch`, and `available_branches` reflecting underlying relational Core schema.
- **Master Dashboard Product & Frontend**: Uses `facility`, `current facility`, and `available facilities` to accurately represent hospital campuses, polyclinics, and health centers.
- **Frontend Normalization Rule**: The Master Dashboard frontend normalizes backend `branch` fields into `facility` representations at the service and TypeScript type boundary (`currentBranch = raw.currentBranch ?? raw.current_branch`).

### 14.4 Facility Switching `[UNKNOWN / BACKEND DECISION]`
> [!IMPORTANT]
> **The Master Dashboard backend currently has NO confirmed facility-switching endpoint or contract.**
> 
> - **DO NOT USE LEGACY ENDPOINTS**: The legacy OPD endpoint (`POST /apiV1/change-branch/`) is **NOT** part of the Master Dashboard BFF contract and must not be used by the new frontend.
> - **DO NOT INVENT SPECULATIVE ENDPOINTS**: No synthetic endpoints (e.g. `/apiV1/master-dashboard/facility-switch/`) should be assumed as permanent backend contracts.
> - **DO NOT ASSUME HEADERS**: Do not assume that an `X-Facility-ID` header is required or supported by the API Gateway.
> - **DO NOT ASSUME TOKEN RE-ISSUANCE**: Do not assume that switching a facility issues a new JWT access token or invalidates the refresh token.
> 
> The Master Dashboard backend team must decide and specify the exact mechanism for switching active facility context (e.g. dedicated BFF mutation endpoint, scoped session token, or gateway context header).

### 14.5 Development Mock Context Strategy `[CONFIRMED]`
Because the live Master Dashboard backend is not continuously available during frontend feature development, the frontend incorporates an isolated development-only mock context provider:
- Active strictly when `VITE_USE_MOCK_AUTH=true`.
- Simulates the exact `GET /apiV1/master-dashboard/context/` contract for predefined fictional development personas.
- Models the future Master Dashboard contract, **NOT** legacy OPD structures.
- Isolated behind the service layer adapter without leaking mock logic into production code.

**Status**: Authenticated context `[CONFIRMED]`; Facility switching mechanism `[UNKNOWN / BACKEND DECISION]`.

---

## 15. Authentication Across Microservices

```
Authentication Flow (Conceptual):
[ Browser SPA ] ──1. Login Credentials──> [ Auth Service / IDP ]
[ Browser SPA ] <──2. Access Token + Refresh Token (Scheme TBD)──
       │
       └──3. API Request + Credentials──> [ API Gateway / BFF / Services ]
                                                   │ 4. Validate Token & Unpack Identity
                                                   ├──> [ Microservice A ]
                                                   └──> [ Microservice B ]
```

### Required Authentication Contracts
- **Token Transport Mechanism**: `TBD [BACKEND DECISION]`
  - *PROPOSED OPTIONS*:
    - `Authorization: Bearer <JWT>` header in Axios requests (stored in memory, refreshed via silent refresh).
    - `httpOnly`, `Secure`, `SameSite=Strict` browser cookies managed automatically by gateway/BFF.
- **Token Lifetime & Refresh**: `TBD [BACKEND DECISION]`
  - Access token expiry duration.
  - Refresh token expiry duration.
  - Refresh endpoint specification (`PROPOSED EXAMPLE: POST /api/v1/auth/refresh`).
  - Concurrency handling: When multiple widgets issue 401s simultaneously, Axios interceptor queues requests and executes a single refresh call `[FRONTEND DECISION]`.
- **Session Termination**: `TBD [BACKEND DECISION]`
  - Logout endpoint (`PROPOSED EXAMPLE: POST /api/v1/auth/logout`) and token revocation rules.
- **Legacy Compatibility**: `TBD [BACKEND DECISION]`
  - Can the new Master Dashboard share SSO / session state with the legacy OPD system, or is authentication independent?

**Status**: `TBD - Backend Decision Required`.

---

## 16. Authorization / RBAC Across Services

Authentication establishes *who* the user is; Authorization establishes *what* they are permitted to see and do.

### Core Architectural Principle `[KNOWN]`
> **The backend is the sole source of truth for authorization.**
> Frontend authorization checks are strictly for **User Experience (UX)** (e.g., hiding unauthorized widgets or disabling restricted action buttons). The frontend can never be trusted for security enforcement.

### Data Contract for User Capabilities
On login or session initialization, the backend should return the user's role and authorized capability/permission indicators:

```json
/* PROPOSED EXAMPLE PAYLOAD FOR DISCUSSION */
{
  "userId": "usr_example_01",
  "fullName": "Clinician Name",
  "role": "PROPOSED_ROLE_EXAMPLE",
  "permissions": [
    "appointments:read",
    "appointments:write",
    "patients:read",
    "ward:read",
    "billing:read_summary"
  ],
  "clinics": [
    {
      "clinicId": "cln_example_01",
      "clinicName": "City Clinic",
      "branches": [
        { "branchId": "br_example_001", "branchName": "Main Branch", "isDefault": true }
      ]
    }
  ]
}
```

### UI Permission Gating Rules `[KNOWN / FRONTEND DECISION]`
- **Widget Visibility**: If a user lacks permission for a domain (e.g., billing), that widget is excluded from their Widget Library and canvas.
- **Action Gating**: If a user has read-only access to appointments, action buttons (Cancel, Reassign) render in a disabled state with explanatory tooltips.

**Status**: `TBD - Backend Decision Required (Roles/Permissions) / Frontend Decision (UX Gating)`.

---

## 17. Dashboard Layout Persistence

The Master Dashboard canvas (`react-grid-layout`) allows users to customize their console by rearranging, resizing, or hiding widgets `[KNOWN]`.

```
Layout Persistence Flow (Conceptual):
User drags/resizes cards on canvas
       │
       v
Zustand UI Store updates local coordinates & persists to LocalStorage [FRONTEND DECISION]
       │
       v (Debounced network call)
PUT /api/v1/users/me/dashboard-layout [PROPOSED]
       │
       v
User Preference Service saves layout JSON to database [TBD - BACKEND DECISION]
```

### Proposed Layout Payload Contract (PROPOSED FOR DISCUSSION)

```json
/* PROPOSED EXAMPLE */
{
  "layoutVersion": 1,
  "updatedAt": "2026-09-29T10:00:00Z",
  "widgets": [
    {
      "widgetId": "welcome_banner",
      "visible": true,
      "x": 0,
      "y": 0,
      "w": 12,
      "h": 3,
      "minW": 6,
      "minH": 3
    },
    {
      "widgetId": "upcoming_appointments",
      "visible": true,
      "x": 0,
      "y": 3,
      "w": 7,
      "h": 6,
      "minW": 4,
      "minH": 4
    },
    {
      "widgetId": "opd_footfall",
      "visible": true,
      "x": 7,
      "y": 3,
      "w": 5,
      "h": 6,
      "minW": 4,
      "minH": 4
    },
    {
      "widgetId": "ward_occupancy",
      "visible": true,
      "x": 0,
      "y": 9,
      "w": 6,
      "h": 5,
      "minW": 4,
      "minH": 4
    },
    {
      "widgetId": "revenue_summary",
      "visible": true,
      "x": 6,
      "y": 9,
      "w": 6,
      "h": 5,
      "minW": 4,
      "minH": 3
    }
  ]
}
```

### Layout Lifecycle Rules `[PROPOSED]`
- **Fallback Hierarchy**:
  1. User's saved layout from Backend DB (if backend persistence is supported).
  2. User's saved layout in `localStorage` (if offline or backend persistence not yet implemented).
  3. Default system layout tailored to user role.
- **Reset Layout**: Triggering "Reset Layout" clears custom overrides and restores the default layout `[KNOWN]`.
- **Layout Versioning**: If new widgets are introduced in a future release, a version migration schema prevents layout corruption `[PROPOSED]`.

**Status**: `TBD - Joint Decision Required`.

---

## 18. Error Contract

All backend services (or the API Gateway / BFF) should return standardized, machine-readable HTTP error envelopes.

### HTTP Status Code Mapping `[PROPOSED STANDARD]`

| Status Code | Semantics | Frontend Handling `[FRONTEND DECISION]` |
| :--- | :--- | :--- |
| **400 Bad Request** | Malformed syntax or invalid query params | Shows inline validation error; does not retry. |
| **401 Unauthorized** | Missing, expired, or invalid token | Triggers silent token refresh; redirects to login if refresh fails. |
| **403 Forbidden** | User lacks required RBAC permission | Renders "Access Denied" widget shell or hides feature. |
| **404 Not Found** | Resource or endpoint does not exist | Renders empty state with "Item not found" label. |
| **409 Conflict** | Concurrency conflict or duplicate record | Prompts user to refresh and resolve conflicting updates. |
| **422 Unprocessable** | Domain-level validation failure | Maps error field list to specific form inputs or filter controls. |
| **429 Too Many Req** | Rate limiting / throttling triggered | Renders back-off alert with retry countdown. |
| **500 Server Error** | Unhandled internal exception in microservice | Renders localized widget error card with "Retry" trigger. |
| **502 / 503 / 504** | Gateway/BFF cannot reach downstream service | Renders "Service temporarily unavailable" banner on affected card. |

### Proposed Standard Error Envelope (PROPOSED FOR DISCUSSION)

```json
/* PROPOSED EXAMPLE */
{
  "success": false,
  "error": {
    "code": "SERVICE_UNAVAILABLE",
    "message": "Human-readable explanation of error.",
    "correlationId": "err_example_12345",
    "timestamp": "2026-09-29T10:05:21Z",
    "details": [
      {
        "field": "branchId",
        "issue": "Branch service did not respond within timeout window"
      }
    ]
  }
}
```

**Status**: `TBD - Joint Decision Required`.

---

## 19. Loading / Empty / Partial Failure

Independent widget failure isolation is a frontend resilience goal. The implementation depends on the selected backend/API architecture. A failure in the Billing service must never crash or block the Appointment or Patient widgets.

```
Dashboard Canvas Resilience Model [KNOWN / FRONTEND DECISION]:
+------------------------------------+ +------------------------------------+
| [Upcoming Appointments Widget]     | | [OPD Footfall Chart Widget]        |
| Rendered: Fully functional (HTTP 200) | | Rendered: Fully functional (HTTP 200) |
+------------------------------------+ +------------------------------------+
+------------------------------------+ +------------------------------------+
| [Revenue Summary Card]             | | [Ward Occupancy Donut]             |
| [!] ERROR: Service Unavailable     | | Rendered: Fully functional (HTTP 200) |
| [ Click to Retry ]                 | |                                    |
+------------------------------------+ +------------------------------------+
* A failure in one widget container is strictly isolated to its own card shell.
```

### State Specifications `[FRONTEND DECISION]`
1. **Loading State**: Every widget has a corresponding skeleton state matching its final rendered layout. No full-page blocking spinners.
2. **Empty State**: Differentiates between *"No data recorded yet"* (genuine zero state) vs. *"No records match your active filter criteria"*.
3. **Partial Failure**: The dashboard shell loads successfully; failed cards display a clean localized error state with a dedicated "Retry" button.
4. **Stale Data Revalidation**: If a background refetch fails, the widget continues displaying existing cached data while showing a subtle indicator.

---

## 20. Pagination / Sorting / Filtering

### Guidelines `[PROPOSED]`
- **Transactional Lists (Appointments, Patient Rosters)**:
  - Must support standard limit/offset or cursor-based pagination.
  - Sorting should support field names prefixed with `+` (asc) or `-` (desc) (`PROPOSED EXAMPLE: sort=-scheduledTime`).
- **Aggregated Telemetry (KPIs, Charts, Footfall, Bed Counts)**:
  - **Do NOT force pagination onto aggregate APIs.**
  - Charts receive a bounded array of time buckets for the selected date window.

**Status**: `TBD - Joint Decision Required`.

---

## 21. Refresh / Real-Time Requirements

Real-time strategy is **not decided yet** `[TBD]`. The engineering team must evaluate freshness requirements per widget.

### Freshness Options Under Discussion `[TBD - JOINT DECISION]`

| Widget Category | Freshness Need `[PROPOSED]` | Candidate Options `[TBD]` | Discussion Trade-offs |
| :--- | :--- | :--- | :--- |
| **Welcome Banner** | Low | Manual refresh / On window focus / Periodic polling | Low frequency of change; push notifications not required. |
| **Upcoming Appointments**| High | Client polling / Server-Sent Events (SSE) / WebSocket / Manual refresh | Patients arriving and queue changes occur dynamically. Need to weigh polling load vs WebSocket connection overhead. |
| **OPD Footfall Chart** | Low/Medium | On filter change / Periodic polling / Manual refresh | Analytics aggregation is typically heavier; continuous streaming could cause database strain. |
| **Ward Occupancy** | Low/Medium | Periodic polling / SSE / Manual refresh | Bed movements happen periodically; near-real-time push vs polling to be evaluated. |
| **Revenue Summary** | Low | Manual refresh / Periodic cache invalidation | Financial figures rarely require sub-minute freshness on an operational dashboard. |
| **Doctor Availability**| Medium/High | Client polling / SSE / WebSocket / Manual refresh | Staff sign-in/out and room changes need reasonable operational freshness. |

*Status: Do NOT assume real-time WebSockets are mandatory. Polling, SSE, and manual refresh must be evaluated based on backend capacity and actual clinical urgency.* `[TBD - Joint Decision Required]`.

---

## 22. Performance

Performance targets and payload budgets are **not decided yet** `[TBD]`. The following considerations must be addressed collaboratively:

### Performance Considerations for Backend Discussion `[TBD - JOINT DECISION]`
- **Initial Dashboard Render**: What is the target initial load time for the dashboard shell and fast-path data?
- **Fast-Path vs. Heavy-Path Latency**: Can lightweight KPI summaries be served faster than complex multi-day analytical aggregations?
- **Concurrent Widget Requests**: If using direct microservice or gateway routes, how will backend handle 5–8 concurrent requests per client on page load?
- **HTTP/2 Multiplexing**: Will the API Gateway / BFF support HTTP/2 to prevent browser connection limit bottlenecks?
- **Payload Size Management**: How will endpoints avoid transmitting unnecessary historical dumps or unused nested relations to keep mobile/browser payload sizes lean?
- **Database Query Caching**: Can heavy analytics (footfall, period-over-period revenue) be cached at the service or Redis layer?

---

## 23. API Versioning

### Policy Proposal `[PROPOSED FOR DISCUSSION]`
- **URI Path Versioning**: Endpoints incorporate an explicit version prefix: `/api/v1/...`.
- **Backward Compatibility**: Adding optional fields or new enum members is considered non-breaking. Renaming fields, altering date formats, or removing properties constitutes a breaking change and requires a `/v2/` release.
- **Deprecation Notice**: Any deprecated endpoint should return standard `Sunset` and `Deprecation` HTTP headers with agreed-upon notice before decommissioning.

**Status**: `TBD - Joint Decision Required`.

---

## 24. API Documentation

### Requirements for Discussion `[PROPOSED]`
- **OpenAPI 3.1 Specification**: All services provide up-to-date Swagger / OpenAPI specs.
- **Payload Examples**: Endpoints include realistic JSON request/response examples (not just type names).
- **Enum Definitions**: Explicitly list all allowable string literals for enums.
- **Error Examples**: Provide example responses for 400, 401, 403, and 422 scenarios.
- **Backend Framework Agnostic**: The backend framework (Node, Go, Java, Python, etc.) is an internal backend decision; OpenAPI provides the universal language.

**Status**: `TBD - Joint Decision Required`.

---

## 25. Mock Data Contract

To allow the frontend team to build UI features without waiting for backend microservices to be deployed, a strict Mock Data Abstraction is enforced `[KNOWN / FRONTEND DECISION]`.

```
Frontend Service Abstraction Architecture [KNOWN]:
[ UI Component (e.g. AppointmentCard) ]
                   │
                   v
[ React Query Hook (useAppointmentsQuery) ]
                   │
                   v
[ API Service Interface (IAppointmentService) ]
                   │
       ┌───────────┴───────────┐
       v                       v
[ MockAppointmentService ]  [ AxiosAppointmentService ]
(Returns mock data today)   (Calls real REST API tomorrow)
```

### Decoupling Rules `[KNOWN / FRONTEND DECISION]`
1. **No Mock Data in Components**: UI components must never import mock arrays directly. They consume custom TanStack Query hooks.
2. **Contract Fidelity**: Mock data files strictly adhere to the agreed TypeScript interfaces in `src/types/api/`.
3. **Environment Switch**: An environment variable (`VITE_USE_MOCK_API=true/false`) toggles between `MockService` and real `AxiosService`.

---

## 26. Frontend Responsibilities `[KNOWN / FRONTEND DECISION]`

- **Rendering & Visual Fidelity**: Accurate reproduction of approved Figma designs, typography, and responsive behaviors.
- **Client/UI State**: Managing transient canvas layouts, drawer states, and user preferences via `Zustand`.
- **Server State & Caching**: Handling data fetching, deduplication, background invalidation, and retry policies via `TanStack Query`.
- **HTTP Transport**: Managing base URLs, request timeouts, and token injection via `Axios` interceptors.
- **UX Permission Gating**: Visually hiding or disabling unauthorized widgets and action buttons.
- **Graceful Error Presentation**: Rendering localized skeleton states, empty placeholders, and retry banners.

---

## 27. Backend Responsibilities `[KNOWN / BACKEND DECISION]`

- **Security & Identity**: Authenticating users, issuing secure tokens, and enforcing tenant isolation.
- **Authorization Enforcement**: Validating permissions on every single API request.
- **Business Domain Rules**: Validating scheduling conflicts, queue management, invoice calculations, and status transitions.
- **Data Integrity & Consistency**: Enforcing database constraints, schema validations, and audit logs.
- **Data Aggregation**: Aggregating metrics across internal databases into dashboard contracts.
- **Service-to-Service Communication**: Managing inter-service communication, circuit breakers, and network timeouts.

---

## 28. Backend Questions / Meeting Checklist

The following prioritized checklist forms the agenda for the upcoming backend alignment session:

### Priority 0 (Blocking Frontend Integration)
- [ ] **Auth Transport**: Are we using `httpOnly` cookies or `Authorization: Bearer <JWT>` headers for API calls? `[BACKEND DECISION]`
- [ ] **Gateway / BFF Decision**: Will frontend call an aggregated Dashboard BFF or separate microservices via an API Gateway? `[JOINT DECISION]`
- [ ] **Tenant / Context Transport**: How will tenant/clinic/branch context be passed (`PROPOSED OPTIONS`: HTTP headers vs JWT claims)? `[JOINT DECISION]`
- [ ] **Standard Error Envelope**: Can we agree on the standard JSON error schema (`PROPOSED EXAMPLE: code, message, details, correlationId`)? `[JOINT DECISION]`
- [ ] **First API Endpoint**: What is the first live endpoint scheduled for delivery (e.g., `GET /api/v1/appointments`)? `[JOINT DECISION]`

### Priority 1 (Important Before API Implementation)
- [ ] **Appointments Roster Schema**: Does the appointment query return denormalized patient demographic fields (`name`, `age`, `gender`), or must they be resolved separately? `[BACKEND DECISION]`
- [ ] **Date Range & Timezone**: How will clinic-local timezones be communicated to anchor calendar boundaries? `[JOINT DECISION]`
- [ ] **Layout Persistence**: Where will user dashboard layout preferences be persisted? Does a User Preference service exist, or is it frontend localStorage initially? `[JOINT DECISION]`
- [ ] **RBAC Payload**: What is the structure of the user permissions payload returned on session start? `[BACKEND DECISION]`
- [ ] **Rate Limiting**: What are the rate limits per client on the API Gateway? `[BACKEND DECISION]`

### Priority 2 (Can Be Decided Later)
- [ ] **Real-Time Strategy**: Is WebSocket/SSE needed for any widgets, or does polling/manual refresh suffice for initial release? `[JOINT DECISION]`
- [ ] **Audit Trail**: Does the frontend need to pass client device metadata / IP headers for clinical compliance? `[BACKEND DECISION]`
- [ ] **Widget Catalog Service**: Will widget catalog definitions be dynamically served from the backend or statically maintained in the frontend? `[JOINT DECISION]`

---

## 29. Service Ownership Matrix

**All service names below are candidate placeholders for technical discussion. Final service ownership is `[TBD - BACKEND DECISION]`.**

| Requirement | Business Domain `[PROPOSED]` | Candidate Service `[TBD]` | Data Owner `[TBD]` | API Owner `[TBD]` | Cross-Service? `[TBD]` | Aggregator Needed? `[TBD]` | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Welcome Summary** | Provider & Ops | `Provider Service` | Provider & Queue DB | BFF / Provider Service | Yes | Yes | `TBD [BACKEND DECISION]` |
| **Navigation Shortcuts**| Platform | `User Preference Service` | App Config DB | Core Platform | Yes | Yes | `TBD [BACKEND DECISION]` |
| **Appointment Roster** | Appointments | `Appointment Service` | Appointment DB | Appointment Service | Potential | Optional | `TBD [BACKEND DECISION]` |
| **Footfall Analytics** | Analytics | `Analytics Service` | Event Data Store | Analytics Service | Yes | Yes | `TBD [BACKEND DECISION]` |
| **Ward Occupancy** | Inpatient Telemetry | `Facility Service` | Facility DB | Facility Service | No | No | `TBD [BACKEND DECISION]` |
| **Revenue Summary** | Billing & Finance | `Billing Service` | Billing DB | Billing Service | No | No | `TBD [BACKEND DECISION]` |
| **Doctor Availability**| Staff Management | `Provider Service` | Provider Shift DB | Provider Service | Potential | Optional | `TBD [BACKEND DECISION]` |
| **Layout Persistence** | Preferences | `User Preference Service` | Preference DB | Preference Service | No | No | `TBD [BACKEND DECISION]` |

---

## 30. Decisions Log

| Decision Item | Current Status | Owner | Target Date | Notes |
| :--- | :--- | :--- | :--- | :--- |
| **Microservice Boundary Map** | `TBD` | Backend Team `[BACKEND DECISION]` | Upcoming Meeting | Final service decomposition under backend design. |
| **API Gateway vs. BFF** | `TBD` | Joint Decision `[JOINT DECISION]` | Upcoming Meeting | Evaluating latency vs. maintenance complexity. |
| **Auth Token Scheme** | `[CONFIRMED]` | Backend Team `[BACKEND DECISION]` | Completed | Bearer JWT via Authorization header; token refresh via /apiV1/refresh/. |
| **Tenant / Facility Context** | `[CONFIRMED]` | Backend Team `[BACKEND DECISION]` | Completed | Provided by GET /apiV1/master-dashboard/context/. |
| **Facility Switching Mechanism** | `[UNKNOWN / BACKEND DECISION]` | Backend Team `[BACKEND DECISION]` | Upcoming Meeting | Contract for switching active branch/facility is unconfirmed. |
| **First Milestone Endpoint** | `TBD` | Joint Decision `[JOINT DECISION]` | Upcoming Meeting | Targeting Appointment list for initial integration. |

---

## 31. Open Questions

1. **Denormalization vs. Joins**: Will appointment endpoints include patient name and phone number directly, or does the frontend need to resolve patient IDs? `[BACKEND DECISION]`
2. **Analytics Freshness**: Are footfall and revenue charts computed in real-time from transactional DBs, or served from read replicas/cache? `[BACKEND DECISION]`
3. **Multi-Branch / Facility Switching**: What is the canonical contract for changing active facility context in Master Dashboard? Does it require a dedicated BFF endpoint, session cookie mutation, context header, or scoped token issuance? `[UNKNOWN / BACKEND DECISION]`
4. **Layout Storage**: If a user logs into a different browser, should their dashboard layout follow them via backend DB storage? `[JOINT DECISION]`
5. **Role-Based Widget Defaults**: Does backend have predefined layout configurations for different clinical roles? `[JOINT DECISION]`

---

## 32. Conceptual Frontend $\leftrightarrow$ Backend Flow

### 32.1 Primary Dashboard Data Hydration Flow `[CONCEPTUAL / PROPOSED]`

```
[ User Browser ]
       │
       │  1. Mount Master Dashboard SPA [KNOWN]
       v
[ Auth Verification ] ──(GET /api/v1/users/me [PROPOSED EXAMPLE])──> [ API Gateway / BFF [TBD] ]
       │                                                                  │ Validate token & tenant
       │ <──2. Return User Profile, Roles, & Permissions [PROPOSED]───────┘
       v
[ Canvas Initialization ]
       ├──> Zustand hydrates Layout from LocalStorage / User Prefs API [PROPOSED]
       │
       v
[ Parallel Data Fetching via TanStack Query [KNOWN] ]
       │
       ├──> GET /api/v1/dashboard/welcome-summary [PROPOSED EXAMPLE] ──> [ BFF / Provider Service [TBD] ]
       │
       ├──> GET /api/v1/appointments?date=today   [PROPOSED EXAMPLE] ──> [ Appointment Service [TBD] ]
       │
       ├──> GET /api/v1/analytics/opd-footfall    [PROPOSED EXAMPLE] ──> [ Analytics Service [TBD] ]
       │
       └──> GET /api/v1/facilities/ward-occupancy [PROPOSED EXAMPLE] ──> [ Facility Service [TBD] ]
       │
       v
[ Declarative Widget Rendering [KNOWN] ]
       │
       ├──> Appointments Card renders with live roster data
       ├──> Footfall Chart renders SVG lines via Recharts
       └──> Ward Card renders donut graphic
```

### 32.2 Dashboard Layout Customization & Persistence Flow `[CONCEPTUAL / PROPOSED]`

```
User drags/resizes a widget card [KNOWN]
       │
       v
[ react-grid-layout ] emits new coordinate array `(x, y, w, h)` [KNOWN]
       │
       v
[ Zustand Layout Store ] updates immediate UI state & saves to `localStorage` [KNOWN]
       │
       v (Debounced network call [PROPOSED])
[ Axios API Layer ] ──PUT /api/v1/users/me/dashboard-layout [PROPOSED EXAMPLE]──> [ User Preference Service [TBD] ]
                                                                                         │
                                                                                         v
                                                                                  [ Preference DB [TBD] ]
                                                                                  Saves serialized layout
```

---

## 33. Integration Sequence `[PROPOSED COLLABORATION SEQUENCE]`

The proposed roadmap for frontend $\leftrightarrow$ backend collaboration:

1. **Step 1: Contract Alignment Meeting**: Review this document and resolve Priority 0 questions.
2. **Step 2: Service Ownership Agreement**: Backend team identifies domain service owners for each data requirement.
3. **Step 3: API Contract Documentation Delivered**: Backend delivers agreed API contract documentation/specification. OpenAPI/Swagger can be used if agreed by the backend team.
4. **Step 4: Mock Service Verification**: Frontend builds strongly typed mock services in `src/services/mock/` mirroring the specs.
5. **Step 5: Auth & Gateway Sandbox**: Backend deploys authentication endpoint and API Gateway sandbox.
6. **Step 6: First Endpoint Integration**: Integrate live `GET /api/v1/appointments` endpoint into the Appointments Widget.
7. **Step 7: Tenancy & Filter Verification**: Validate branch switching and date filtering across real endpoints.
8. **Step 8: Analytics & Aggregation Delivery**: Backend delivers footfall and revenue summary endpoints.
9. **Step 9: Layout Persistence Delivery**: Backend delivers layout GET/PUT preference endpoints.
10. **Step 10: Error & Edge-Case Testing**: Validate 401 token refresh, 403 access denial, 500 partial failures, and network timeouts.
11. **Step 11: End-to-End Staging Validation**: Full workflow verification on the staging deployment.

---

## 34. Backend API Readiness Checklist

Before declaring any microservice endpoint ready for frontend consumption, verify:

- [ ] Domain and candidate service owner identified `[TBD]`.
- [ ] Endpoint URL and HTTP verb finalized `[TBD]`.
- [ ] Authentication scheme validated `[TBD]`.
- [ ] Authorization / RBAC permissions documented `[TBD]`.
- [ ] JSON Request schema documented with field types `[TBD]`.
- [ ] JSON Response envelope documented with types and nullability rules `[TBD]`.
- [ ] Error envelope and specific status codes defined `[TBD]`.
- [ ] Tenant and Branch context filtering enforced `[TBD]`.
- [ ] Date/time format standardized to ISO-8601 UTC `[TBD]`.
- [ ] Timezone behavior documented (clinic-local conversion) `[TBD]`.
- [ ] Pagination documented if applicable `[TBD]`.
- [ ] Sorting and filtering parameters documented `[TBD]`.
- [ ] Realistic example request body provided `[TBD]`.
- [ ] Realistic example response body provided `[TBD]`.
- [ ] OpenAPI 3.1 / Swagger spec updated and accessible `[TBD]`.
- [ ] Staging / Sandbox environment deployed and reachable `[TBD]`.
- [ ] Verified via automated contract or integration test `[TBD]`.

---

## 35. Constraints

1. **Master Dashboard Only**: The scope of this contract is strictly confined to the Master Dashboard application `[KNOWN]`.
2. **No Inpatient (IPD) Workflows**: Inpatient admissions, bed booking, and nursing charts are out of scope. Ward occupancy in Figma is purely a read-only dashboard metric dependency `[KNOWN]`.
3. **No ML/AI Architecture**: The clinical AI assistant is a separate workstream and has no API design in this document `[KNOWN]`.
4. **Legacy OPD Decoupling**: The new dashboard is architecturally independent of legacy frontend code `[KNOWN]`.
5. **Microservice Sovereignty**: Final microservice boundaries, database schemas, and event messaging are backend decisions `[BACKEND DECISION]`.
6. **Feature $\neq$ Service**: Frontend UI features must never be presumed to be 1:1 microservices `[KNOWN]`.
7. **Backend Owns Authorization**: Frontend permission checks are strictly for visual ergonomics and user experience `[KNOWN]`.
8. **Decoupled API Consumption**: UI components must never call Axios directly; they consume typed TanStack Query service hooks `[KNOWN / FRONTEND DECISION]`.
9. **State Discipline**: `Zustand` is strictly for client/UI state; `TanStack Query` is strictly for server data `[KNOWN / FRONTEND DECISION]`.
10. **Strict Documentation of Unknowns**: All unresolved items remain explicitly marked `TBD` or `Decision Required` until formal alignment `[KNOWN]`.
