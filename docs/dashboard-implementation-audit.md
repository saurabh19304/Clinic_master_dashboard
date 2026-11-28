# Master Dashboard: Pre-Implementation Audit & Reconciliation

**Document Status:** Complete & Reconciled  
**Phase:** Phase 5 — Master Dashboard Audit & Architecture Alignment  
**Scope:** Master Dashboard Operational Cockpit, BFF API Contracts, Persona Scoping, RBAC Gating, and Canvas Boundaries  

---

## 1. Executive Summary & Purpose

The purpose of this audit is to reconcile the **Master Dashboard requirements, Figma designs, and backend reality** prior to writing dashboard UI code.

### Core Architectural Principle
> [!IMPORTANT]
> **Master Dashboard is NOT simply the old OPD dashboard with more widgets.**  
> It is the **central operational, clinical, and administrative entry point** for Welldone Health. It anchors the user to their facility context, provides an operational pulse of the facility, launches users into authorized healthcare modules, and links administrators to Master Settings.

The Master Dashboard fulfills four fundamental architectural responsibilities:
1. **Context Anchor**: Binds the authenticated session to an authoritative physical facility/branch context.
2. **Operational Cockpit**: Delivers an at-a-glance pulse of the facility's current-day performance (total consults, queue status, completion percentage, patient footfall trends, and upcoming appointments roster).
3. **Ecosystem Launchpad**: Directs users into authorized clinical and administrative modules (`/modules/`) based strictly on server-side entitlement filtering.
4. **Administrative Master Settings Entry**: Provides seamless navigation into foundational facility configurations (Roles, Users, User Groups, Departments).

---

## 2. Information Architecture & Page Structure

```text
+----------------------------------------------------------------------------------------------------+
| APPLICATION HEADER (Persistent Shell)                                                             |
| [Welldone Health Logo] [Global Search (Deferred)] [Active Facility: Central Hospital v] [User Chip]|
+----------------------------------------------------------------------------------------------------+
| DASHBOARD CONSOLE CONTAINER                                                                        |
|                                                                                                    |
| 1. WELCOME & OPERATIONAL BANNER                                                                    |
|    - Clinician / Staff Greeting: "Welcome back, Dr. Amit Sharma"                                    |
|    - Active Facility & Specialty Indicator: "General Medicine • Welldone Central Hospital"          |
|    - Current Date & Shift Indicator                                                                |
|                                                                                                    |
| 2. OPERATIONAL SUMMARY METRIC CARDS (Consumes GET /apiV1/master-dashboard/summary/)                |
|    [ Total Consultations ] [ Completed (85%) ] [ Open Queue ] [ In Review ] [ Delayed Alert ]      |
|    [ First Visit: 42     ] [ Returning: 88   ] [ Last Updated: 11:45 AM ]                          |
|                                                                                                    |
| 3. QUICK ACCESS SERVICES / MODULES (Consumes GET /apiV1/master-dashboard/modules/)                |
|    [ OPD Appointments ] [ OPD Registry ] [ Patient Profiles ] [ ABHA Dashboard ] [ Billing ]      |
|                                                                                                    |
| 4. TWO-COLUMN OPERATIONAL COCKPIT (Capability-Gated)                                               |
|    +------------------------------------------+ +------------------------------------------------+ |
|    | TODAY'S APPOINTMENTS QUEUE               | | OPD FOOTFALL ANALYTICS                         | |
|    | (Gated: appointments.view)               | | (Gated: dashboard.view / dashboard_summary.view)| |
|    | - Filter: Status (All, Arrived, In-Prog) | | - Multi-series line chart (Recharts)           | |
|    | - Doctor selector (if admin/reception)   | | - Completed vs First Visit vs Returning        | |
|    | - Paginated current-day consult roster   | | - Hourly / Daily interval toggle               | |
|    +------------------------------------------+ +------------------------------------------------+ |
|                                                                                                    |
| 5. DEFERRED WIDGET SLOTS (No fake data; pending confirmed backend endpoints)                       |
|    [ Revenue Sparkline: Pending ] [ Ward Occupancy: Pending ] [ Doctor Availability: Pending ]     |
+----------------------------------------------------------------------------------------------------+
```

---

## 3. Confirmed Backend Contracts vs. Unavailable Features

To prevent architectural drift and avoid building speculative integrations, every dashboard section is mapped strictly against its confirmed backend API status:

### 3.1 Confirmed Production BFF APIs (Implementable Now)

| BFF Endpoint | HTTP Method | Data Provided | Dashboard Feature Supported |
|---|:---:|---|---|
| `/apiV1/master-dashboard/context/` | `GET` | Authenticated user, doctor profile (nullable), active role, active facility, available facilities list. | Application Header, Facility Selector, Welcome Banner, Doctor Context. |
| `/apiV1/master-dashboard/permissions/` | `GET` | Facility ID, role metadata, authorized capability strings array (`permissions: string[]`). | Permission gating (`can(...)`), widget visibility, action button authorization. |
| `/apiV1/master-dashboard/modules/` | `GET` | Server-filtered array of allowed modules (`key`, `label`, `path`, `permission`). | Quick Access / Services launcher grid. |
| `/apiV1/master-dashboard/summary/` | `GET` | Facility info, user, doctor (nullable), role, consultation metrics (`total`, `completed`, `open`, `in_review`, `delayed`, `first_visit_completed`, `returning_completed`), `completed_percentage`, `generated_at`. | Operational Summary Metric Cards row, progress indicators, last updated timestamp. |
| `/apiV1/master-dashboard/opd-footfall/` | `GET` | `start_date`, `end_date`, `interval` (`day`/`hour`), optional `doctor_id`. Returns time-series buckets: `completed`, `first_visit`, `returning`, `totals`. | OPD Footfall multi-series line chart (Recharts). |
| `/apiV1/master-dashboard/appointments/` | `GET` | Current-day appointments list, pagination metadata, status filtering (`scheduled`, `arrived`, `in_consultation`, `completed`, `cancelled`), optional `doctor_id`. Returns `appointment_number`, `date`, `time`, `patient_name`, `doctor_name`, `status`, `mode`, `type`. | Today's Appointments Queue table/roster widget. |

---

### 3.2 Unavailable Production APIs (Strictly Deferred — No Fake Implementations)

> [!WARNING]
> **Strict Guardrail Against Fake Data:**  
> We will **NOT** create fake production integrations, hardcoded numbers, or speculative contracts for unavailable endpoints. These features must remain omitted or visually deferred until official backend endpoints are delivered.

| Desired Feature | Figma Representation | Backend Status | Architectural Decision |
|---|---|---|---|
| **Revenue Metric Card** | Total revenue (₹), percentage delta, SVG sparkline trendline. | `revenue.view` capability string is documented, but **no confirmed BFF endpoint** exists for monetary metrics. | **DEFERRED**: Do NOT create fake financial numbers. Hide or omit until confirmed BFF endpoint is provided. |
| **Ward Bed Occupancy** | Donut chart showing Emergency, ICU, Private, and General ward bed utilization. | Inpatient telemetry contract does not exist in Core BFF for Master Dashboard. | **DEFERRED**: IPD workflows are out of scope. Do not fabricate bed occupancy telemetry. |
| **Doctor Availability Roster** | On-duty clinician roster with room allocation and live consult status badges. | Core does not expose an active doctor duty/shift lock endpoint. | **DEFERRED**: Omit until a live staff scheduling/roster endpoint is provided. |
| **Global Patient Search** | Top header input searching patients across UHID/phone. | `patient_search.view` capability exists, but Core search endpoint is unconfirmed. | **DEFERRED**: Header search bar remains non-functional placeholder or disabled. |
| **Server Layout Persistence** | Saving 2D grid coordinates (`x, y, w, h`) to backend DB. | BFF does not support layout persistence (`PUT /layout/`). | **CLIENT ONLY**: Grid coordinates persist exclusively in `localStorage` via Zustand with fallback to default layout. |

---

## 4. Persona Analysis & Behavioral Matrix

Authorization and persona presentation in the Master Dashboard are **strictly capability-driven and context-driven**, adhering to our RBAC architecture:

> [!IMPORTANT]
> **NO HARDCODED ROLE CHECKS:**  
> Never write `role.name === 'doctor'`, `role.id === 8`, or `role === 'admin'`.  
> Reason exclusively in terms of:
> 1. Effective capabilities: `can('appointments.view')`, `can('dashboard_summary.view')`, `isAdmin` (`permissions.has('*')`).
> 2. Confirmed context attributes: `context.doctor !== null`.

| Persona | Confirmed Capabilities & Context | Banner Representation | Quick Access Modules | Appointments Queue Widget | Footfall Analytics Widget | Master Settings Access |
|---|---|---|---|---|---|:---:|
| **Admin / Facility Owner** | `*` (Wildcard) or `dashboard.view`, `dashboard_summary.view`, `appointments.view`, `modules.view`. `doctor === null`. | Welcome banner with administrative overview; no clinician specialty badge. | All modules returned by `/modules/` (e.g. Appointments, Registry, Billing, ABHA). | Facility-wide roster; can filter by any doctor in the facility. | Facility-wide patient footfall (hourly/daily). | **Full Access** (`/roles`, `/users`, `/groups`). |
| **Doctor / Clinician** | `doctor !== null`. Capabilities include `appointments.view`, `dashboard_summary.view`, `modules.view`. | Welcome banner displays clinician name and specialty (e.g., "Dr. Amit Sharma • General Medicine"). | Clinical tools: OPD Appointments (E-Queue), Patient Profiles, Registry. | Pre-scoped or defaulted to consultations assigned to `context.doctor.id`. | Can toggle between their personal footfall (`doctor_id`) and facility footfall. | **No Access** (Gated out via `<PermissionRoute>`). |
| **Receptionist / Front Desk** | `doctor === null`. Capabilities include `appointments.view`, `dashboard_summary.view`, `modules.view` (e.g. `opd_registry`, `billing`). | Operational banner with front-desk shift context. | Patient check-in tools: OPD Registry, OPD Appointments, Billing. | Full facility waiting queue; filters by arrival status (`arrived`, `scheduled`) and consulting room. | Facility-wide footfall tracking peak check-in hours. | **No Access**. |
| **Nurse / Ward Staff** | `doctor === null`. Capabilities include `appointments.view`, `dashboard_summary.view`. | Clinical support banner with facility context. | Queue triage tools: OPD Appointments, Patient Profiles. | Monitored queue for vitals check, waiting room occupancy, and clinician readiness. | Facility-wide trendline. | **No Access**. |

---

## 5. Detailed Section-by-Section Specifications

### 5.1 Welcome & Operational Banner
- **Data Source**: Combined from `GET /apiV1/master-dashboard/context/` and `GET /apiV1/master-dashboard/summary/`.
- **Content**:
  - Greeting text: `"Welcome back, {user.name}"`.
  - Subtitle:
    - If `doctor` is not null: `"{doctor.specialty} • {facility.branch_name}"`.
    - If `doctor` is null: `"{role.label} • {facility.branch_name}"`.
  - Date stamp: Formatted current calendar date (e.g. `"Tuesday, October 6, 2026"`).
- **Fallbacks**:
  - Loading: Skeleton badge shimmer.
  - Error: Graceful fallback displaying cached user name from session auth.

---

### 5.2 Operational Summary Metric Cards Row
- **Data Source**: `GET /apiV1/master-dashboard/summary/`.
- **Reusable Primitive**: Built using the approved [`MetricCard`](file:///c:/Users/saura/OneDrive/Desktop/Master-Dashboard-Frontend/src/components/shared/MetricCard.tsx) component.
- **Metrics Rendered**:
  1. **Total Consultations**: `counts.total` (Overall appointment volume for today).
  2. **Completed Consultations**: `counts.completed` with `completed_percentage` badge (e.g., `"85% Complete"` in emerald green).
  3. **Waiting / Open Queue**: `counts.open` (Patients pending examination).
  4. **In Review**: `counts.in_review` (Patients undergoing lab/vitals triage).
  5. **Delayed Consultations**: `counts.delayed` (Flagged in amber/rose alert status).
  6. **Patient Type Breakdown**: First Visit (`counts.first_visit_completed`) vs Returning (`counts.returning_completed`).
- **Footer Metadata**: Timestamp showing `"Data generated at {format(generated_at, 'p')}"` with manual refresh action.

---

### 5.3 Quick Access Services Launcher
- **Data Source**: `GET /apiV1/master-dashboard/modules/`.
- **Behavior**:
  - The backend returns an array of allowed modules: `[{ key, label, path, permission }]`.
  - The backend **already filters this list server-side** based on the user's facility permissions.
  - The frontend maps each confirmed module key to its approved icon and route:
    - `opd_appointments` $\rightarrow$ Calendar/Stethoscope icon $\rightarrow$ `path` (e.g., `/equeue`)
    - `opd_registry` $\rightarrow$ ClipboardCheck icon $\rightarrow$ `path` (e.g., `/opd-register`)
    - `patient_profiles` $\rightarrow$ Users icon $\rightarrow$ `path` (e.g., `/patient-profiles`)
    - `abha` $\rightarrow$ ShieldCheck / ID icon $\rightarrow$ `path` (e.g., `/abha`)
    - `billing` $\rightarrow$ ReceiptIndianRupee icon $\rightarrow$ `path` (e.g., `/billing`)
- **Strict Rule**:
  - If the backend omits a module because the user lacks permission, the frontend **never forces it into the UI**.
  - No synthetic badges or speculative counter chips are rendered on module tiles.

---

### 5.4 Today's Appointments Queue Widget
- **Data Source**: `GET /apiV1/master-dashboard/appointments/`.
- **Permission Gate**: Requires `can('appointments.view')`.
- **Features**:
  - **Status Filter Chips**: `All`, `Scheduled`, `Arrived`, `In Consultation`, `Completed`, `Cancelled`.
  - **Doctor Filter**: If `context.doctor === null`, renders a searchable doctor filter dropdown; if `context.doctor !== null`, defaults query parameter to `doctor_id = context.doctor.id`.
  - **Roster Columns**:
    - Token / Appt #: e.g. `#101`
    - Time: e.g. `10:30 AM`
    - Patient Name: e.g. `Rahul Verma`
    - Doctor: e.g. `Dr. Amit Sharma`
    - Type / Mode: `OPD Follow-up` • `In-Person`
    - Status Badge: Color-coded status chip (`Arrived` = blue, `In Consult` = amber, `Completed` = emerald).
  - **Pagination**: Standard limit/page controls (e.g. limit: 10 per page on dashboard).
- **States**:
  - Loading: Table row skeleton shimmer.
  - Empty: Clean illustrative empty state (`"No appointments scheduled for today"` or `"No appointments matching status filter"`).
  - Error: Localized retry alert card inside widget boundary.

---

### 5.5 OPD Footfall Analytics Chart Widget
- **Data Source**: `GET /apiV1/master-dashboard/opd-footfall/`.
- **Permission Gate**: Requires `canAny(['dashboard.view', 'dashboard_summary.view'])`.
- **Chart Architecture**:
  - Library: **Recharts** wrapped in `<ResponsiveContainer>`.
  - Visualization: Multi-series line chart with smooth curves and distinct brand colors:
    - `Completed`: Brand Blue (`#0F56B3`)
    - `First Visit`: Emerald (`#10B981`)
    - `Returning`: Violet (`#8B5CF6`)
    - `Total`: Slate (`#64748B`)
  - Interactivity:
    - Interval toggle: `Hourly` (for today's peak traffic) vs `Daily` (for multi-day trends).
    - Date range selection: Preset buttons (`Today`, `Past 7 Days`, `Past 30 Days`).
    - Tooltips: Styled with Tailwind CSS showing exact breakdown per timestamp bucket.
- **States**:
  - Loading: Chart wireframe skeleton shimmer.
  - Empty: Flat zero-baseline chart with info banner.
  - Error: Localized card error boundary with retry trigger.

---

## 6. Dashboard vs. Separate Module Pages Boundary

A critical architectural distinction is defining what belongs on the Master Dashboard versus what belongs on dedicated module pages:

| Capability | On Master Dashboard | On Dedicated Module Page | Rationale |
|---|:---:|:---:|---|
| **Operational Pulse** | Yes | No | Dashboard is the point-in-time executive summary. |
| **Today's Queue Preview** | Yes (First 10–20 items) | Yes (Full E-Queue) | Dashboard provides queue awareness; full consultation execution happens in `/equeue`. |
| **Clinical Consultation Workflow** | **NO** | Yes (`/equeue`) | Vitals, diagnosis, e-prescriptions, and EHR clinical notes are heavy workflows belonging to the clinical module. |
| **Patient Registration (New UHID)** | **NO** | Yes (`/opd-register`) | Detailed demographic intake and ABHA generation belong in OPD Registry. |
| **Invoice / Payment Collection** | **NO** | Yes (`/billing`) | Line-item billing, split payments, and insurance claims belong in Billing. |
| **Access Management (Roles/Users/Groups)** | **NO** (Navigation entry only) | Yes (`/roles`, `/users`, `/groups`) | Master Settings are administrative management screens, not dashboard widgets. |

---

## 7. Data Layer Specifications

### 7.1 TanStack Query Key Catalog

All dashboard queries must strictly adhere to centralized, stable query keys:

```typescript
export const DASHBOARD_QUERY_KEYS = {
  context: ['dashboard', 'context'] as const,
  permissions: ['dashboard', 'permissions'] as const,
  modules: ['dashboard', 'modules'] as const,
  summary: ['dashboard', 'summary'] as const,
  footfall: (params?: Record<string, unknown>) => ['dashboard', 'opd-footfall', params] as const,
  appointments: (params?: Record<string, unknown>) => ['dashboard', 'appointments', params] as const,
}
```

### 7.2 Service Layer Mapping

```text
src/features/dashboard/services/
├── dashboard.service.ts      # GET /apiV1/master-dashboard/context/
├── permissions.service.ts    # GET /apiV1/master-dashboard/permissions/
├── modules.service.ts        # GET /apiV1/master-dashboard/modules/
├── summary.service.ts        # GET /apiV1/master-dashboard/summary/
├── footfall.service.ts       # GET /apiV1/master-dashboard/opd-footfall/ (To implement)
└── appointments.service.ts   # GET /apiV1/master-dashboard/appointments/ (To implement)
```

### 7.3 Cache Invalidation Strategy
- **Stale Time**: 5 minutes for stable telemetry (`context`, `modules`, `permissions`).
- **Dynamic Revalidation**: 1 minute for operational queue data (`summary`, `appointments`, `opd-footfall`).
- **Facility Switch Event**: Whenever the user switches facilities in `FacilityContextGuard`, the entire `['dashboard']` query family is invalidated:
  ```typescript
  void queryClient.invalidateQueries({ queryKey: ['dashboard'] })
  ```

---

## 8. Facility Context & Switching Behavior

- **Canonical State**: The dashboard operates **exclusively within the active facility/branch context**.
- **Tenancy Propagation**: All API calls dispatch with the user's authenticated Bearer token. The BFF resolves the active branch session on the backend.
- **Single-Facility Auto-Bypass**: Users with exactly one accessible branch are automatically bound without displaying a blocking facility selection modal.
- **Multi-Facility Switching**:
  - The top header provides an interactive facility selector listing `availableBranches`.
  - Switching facility triggers the Core change-branch flow followed by immediate revalidation of `GET /apiV1/master-dashboard/context/`.
  - All dashboard widgets refresh to display data for the newly selected facility.

---

## 9. Error, Loading, and Partial Failure Resilience

- **Widget Isolation**: A network failure in one widget (e.g., Appointments API 500) must **never crash or blank out other widgets** (e.g. Summary cards or Footfall chart). Each card shell is wrapped in its own query error boundary.
- **Loading UX**: Card-specific skeleton components matching final layout geometry. No blocking full-page spinners.
- **Empty States**: Distinct UI differentiation between:
  - Genuine zero data (e.g., `"No appointments scheduled today"`).
  - Filter miss (e.g., `"No appointments match the 'Cancelled' filter"`).
- **Unauthorized Fallbacks**: If a user lacks permission for a widget, `<PermissionGate>` renders a clean fallback or silently omits the card without throwing errors.

---

## 10. Recommended Implementation Order

To ensure systematic, testable progress without architectural regression, the implementation of the Master Dashboard should proceed in this exact sequence:

1. **Step 1: Data Layer Completion (Services & Types)**:
   - Create `src/features/dashboard/types/appointments.types.ts` and `footfall.types.ts`.
   - Implement `appointments.service.ts` and `footfall.service.ts`.
   - Implement `useDashboardAppointments.ts` and `useDashboardFootfall.ts` hooks.
2. **Step 2: Welcome Banner & Summary Metric Cards**:
   - Build `DashboardWelcomeBanner.tsx` and `DashboardSummaryCards.tsx` using confirmed `/context/` and `/summary/` APIs and shared `MetricCard`.
3. **Step 3: Quick Access Modules Launcher**:
   - Build `DashboardQuickAccess.tsx` rendering backend-filtered tiles from `/modules/`.
4. **Step 4: Appointments Queue Widget**:
   - Build `AppointmentsQueueWidget.tsx` consuming `/appointments/` with status filtering and pagination.
5. **Step 5: OPD Footfall Analytics Chart Widget**:
   - Build `OpdFootfallWidget.tsx` consuming `/opd-footfall/` with Recharts multi-series line chart.
6. **Step 6: Dashboard Page Assembly & Console Integration**:
   - Assemble widgets inside `DashboardPage.tsx` within `ConsoleContainer`.
   - Wire `localStorage` layout persistence and reset triggers.
7. **Step 7: Verification & Hardening**:
   - Test across Admin, Doctor, Receptionist, and Nurse personas.
   - Verify facility switching query invalidation.
   - Run `npm run lint` and `npm run build`.

---

## 11. Risks & Open Questions

1. **Appointments API Pagination Schema**: Confirm whether `/apiV1/master-dashboard/appointments/` uses `{ count, results }` or `{ data: [...], pagination: { total, page, limit } }`. Service layer must normalize both envelopes defensively.
2. **Footfall Date Range Formatting**: Ensure start and end date query parameters strictly follow `YYYY-MM-DD` to avoid timezone offset shifts between client and server.
3. **Doctor Filter Availability**: Confirm whether the appointments endpoint accepts `doctor_id` as a query parameter for receptionists filtering by consulting practitioner.
4. **No Real-Time WebSocket Assumption**: Confirm that 1-minute stale-while-revalidate polling via TanStack Query is sufficient for initial production release without mandating WebSocket infrastructure.
