# OPD & IPD Implementation & Integration Audit

**Document Status:** Complete & Authoritative  
**Phase:** Clinical Subsystems Architecture & Integration Planning  
**Scope:** Outpatient Department (OPD), Inpatient Department (IPD), Master Dashboard Shell Integration, Legacy Asset Classification, and Backend Contract Gap Analysis  

---

## 1. Executive Summary

This audit establishes the architectural blueprint and readiness assessment for implementing and integrating the **Outpatient Department (OPD)** and **Inpatient Department (IPD)** clinical subsystems into Welldone Health.

### Strategic Priority Shift
Work on optional Master Dashboard operational widgets (Dashboard Appointments table, Footfall analytics charts, Revenue sparklines, Doctor availability rosters, Ward occupancy donut charts, and Drag-and-drop canvas persistence) is **temporarily halted**. The project's immediate focus is exclusively shifted to:
1. **OPD Implementation & Integration**: Clinical consultation roster, E-Queue, patient intake, vitals charting, diagnosis, e-prescriptions, and OPD registry.
2. **IPD Implementation & Integration**: Inpatient admissions, bed management, ward occupancy, clinical rounds, treatment planning, nursing station charting, and discharge summaries.

### Architectural Invariant
The established Master Dashboard foundation remains **intact, active, and strictly preserved**:
- Multi-facility authentication infrastructure (`AuthProvider`, `realAuthProvider`, `mockAuthProvider`, `DEV_USERS`).
- Physical facility tenancy boundary (`FacilityContextGuard`, `DashboardContext.currentFacility`).
- Role-Based Access Control (`usePermissions`, `PermissionGate`, `PermissionRoute`, facility-scoped `*` wildcard).
- Master Settings administrative suites (Roles, Users, User Groups, Departments).
- Application shell (`ProtectedAppShell`, `DashboardHeader`, `DashboardSidebar`, `ActiveFacilityBadge`).
- Dashboard entry point (Welcome Banner, Operational Summary KPIs, Quick Access module launcher).

```text
+----------------------------------------------------------------------------------------------------+
| APPLICATION SHELL: ProtectedAppShell (Persistent Header + Collapsible Navigation Rail)             |
| [Welldone Brand] [Global Search] [Active Facility: Central Hospital v] [User Profile / Role Badge] |
+----------------------------------------------------------------------------------------------------+
                                                  │
                 ┌────────────────────────────────┴────────────────────────────────┐
                 ▼                                                                 ▼
+─────────────────────────────────+                             +─────────────────────────────────+
| MASTER DASHBOARD (Cockpit)      |                             | CLINICAL MODULE SUBSYSTEMS      |
| • Welcome Banner                |                             | • OPD: Outpatient Department    |
| • Operational Summary (KPIs)    |  ───(Module Launch / Path)──► • IPD: Inpatient Department     |
| • Quick Access Module Launcher  |                             | • Shared Clinical EHR Engine    |
| • Reserved Widget Canvas        |                             | • Patient Profiles & Registry   |
+─────────────────────────────────+                             +─────────────────────────────────+
```

---

## 2. Current OPD State

### 2.1 Repository Inventory (Current Status)

| Dimension | Current Repository Status | Architectural Evaluation |
|---|---|---|
| **Dedicated OPD Routes** | **Non-existent**. Routes `/equeue`, `/opd-register`, and `/patient-profiles` are not yet registered in React Router (`router/index.tsx`). Navigating to them triggers the catch-all fallback (`*`), redirecting safely back to `/dashboard`. | Must be formally added under `ProtectedAppShell` with `<PermissionRoute>`. |
| **Dedicated OPD Pages** | **Non-existent**. No dedicated OPD consultation desk, registration desk, or patient file pages exist in `src/features/`. | To be implemented cleanly in a dedicated `src/features/opd/` domain. |
| **OPD Summary APIs** | **Implemented & Confirmed**. `GET /apiV1/master-dashboard/summary/` returns daily consultation totals (`total`, `completed`, `open`, `in_review`, `delayed`, `first_visit_completed`, `returning_completed`). | Consumed by Dashboard Operational Summary. |
| **OPD Appointment APIs** | **Implemented & Confirmed (Read-only)**. `GET /apiV1/master-dashboard/appointments/` returns current-day roster items (`appointment_number`, `date`, `time`, `patient`, `doctor`, `status`, `mode`, `type`). | Ready to seed OPD E-Queue roster preview. |
| **OPD Footfall APIs** | **Implemented & Confirmed (Read-only)**. `GET /apiV1/master-dashboard/opd-footfall/` returns hourly/daily volume time-series. | Ready for operational clinical reporting. |
| **OPD Transactional APIs** | **Pending / Unconfirmed**. APIs for creating appointments, updating status (`arrived`, `in_consultation`, `completed`), saving prescriptions, ordering labs, or registering UHIDs have **no confirmed BFF contract**. | Requires mock store abstraction during initial frontend development. |

### 2.2 Reusable Business & Domain Knowledge (From Legacy OPD)

Although legacy code must not be blindly copied, the legacy OPD workflow establishes proven domain rules that should inform the new design:
1. **Appointment Lifecycle States**:
   $$\text{Scheduled} \longrightarrow \text{Arrived (Waiting)} \longrightarrow \text{In Consultation} \longrightarrow \text{Completed} \ (\text{or } \text{Cancelled})$$
   - `Scheduled`: Patient booked an appointment; has not checked in at the clinic.
   - `Arrived`: Front desk verified arrival; patient assigned token and waiting in OPD queue.
   - `In Consultation`: Clinician called token; active EHR file open.
   - `Completed`: Doctor completed prescription/treatment plan and finalized consultation.
   - `Delayed`: Wait time exceeded clinic target (alert threshold).
2. **Queue Token Architecture**: Tokens are branch-scoped, daily-scoped serial numbers (e.g., `OPD-101`, `Token #12`).
3. **Clinical Consultation Anatomy**:
   - Patient Banner: UHID, Name, Age, Gender, Blood Group, Contact, Visit Type (`First Visit` vs `Returning`).
   - Triage / Vitals: BP (mmHg), Pulse (bpm), Temperature (°F), Weight (kg), Height (cm), BMI, SpO2 (%).
   - Clinical Evaluation: Chief Complaints, Clinical Observations, Diagnosis (Provisional / Final with ICD-10 tags).
   - E-Prescription: Drug name, Dosage/Form (Tablet, Syrup, Injection), Frequency (1-0-1), Duration (Days), Instructions (Before/After food).
   - Investigation Orders: Lab tests, Radiology/Imaging, Special procedures.
   - Advice & Follow-up: Clinical instructions, follow-up date picker.
4. **Patient Identity Standard**: Unique Hospital Identifier (UHID) linked optionally with Ayushman Bharat Health Account (ABHA address / ID).

---

## 3. Current IPD State

### 3.1 Explicit Repository Status

> [!IMPORTANT]
> **IPD DOES NOT CURRENTLY EXIST IN THIS REPOSITORY.**  
> There are **zero** IPD routes, **zero** IPD screens, **zero** IPD components, and **zero** IPD backend service integrations in the active frontend codebase.

### 3.2 Historical Context & Scope Evolution
In early project specifications (`docs/frontend-foundation.md` and `docs/backend-architecture-and-contract.md`), full Inpatient Department (IPD) clinical workflows were explicitly marked **Out of Scope**:
- The dashboard only included a read-only "Ward Occupancy" telemetry donut chart from Figma.
- Inpatient admissions, bed transfers, nursing medication charts, and surgery scheduling were deferred.
- **Current Directive**: The project has officially prioritized full OPD and IPD workflows for implementation.

### 3.3 Design & Permission Footprint of IPD
While unbuilt, IPD has an extensive footprint across the approved Figma designs and the canonical Permission Catalog (`src/features/permissions/data/mockPermissionCatalog.ts`):
- **7 of the 12 canonical healthcare modules in Figma are Inpatient (IPD) modules**:
  1. `ipd_admission`: Inpatient admissions, intake check-in, deposit collection.
  2. `allotted_beds`: Bed allocations, patient bed assignments, bed transfers.
  3. `bed_management`: Ward configurations, bed availability matrix, sanitization status.
  4. `treatment_plan`: Care pathways, inpatient orders, therapeutic protocols.
  5. `doctor_ipd_desk`: Clinician ward rounds, clinical reviews, inpatient evaluations.
  6. `nursing_station`: Continuous vitals monitoring, medication administration records (MAR), nurse notes.
  7. `discharge_summary`: Checkout summaries, discharge medication, gate passes.
- **Figma Console Visuals**:
  - Clinician Welcome Banner stat pill: `04 IPD Rounds`.
  - "Recently visited" module launcher: `IPD Patient's` and `IPD Profile`.
  - "Bed Occupancy" card: 73% capacity score across Emergency, ICU, Private, and General wards.
  - "Well-done AI" assistant chip: *"Show available ICU beds"*.

---

## 4. Figma & Design Findings

### 4.1 Master Design Artifacts
Inspection of the design artifacts (`media_1791183507073.png`, `media_1791183461843.png`, `media_1791183481057.png`) yields the following structural layout:

```text
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│ WELCOME TO WELLDONE BANNER                                                                       │
│ • Greeting: "GOOD MORNING, Dr. Navin waghmare 👋"                                                 │
│ • Clinician Message: "You have a focused clinical day ahead. Here's what needs attention first." │
│ • Quick Stat Pills: [ 04 IPD Rounds ]  [ 04 Follow - ups ]  [ 04 OPD Rounds ]                    │
│ • Motivation Badge: "Stay organized. Stay ahead. ❤️" with Clinician Portrait                      │
└──────────────────────────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────┐  ┌─────────────────────────┐  ┌──────────────────────────────────────┐
│ RECENTLY VISITED        │  │ OPD APPOINTMENTS        │  │ BED OCCUPANCY (Inpatient)            │
│ • OPD Appointment's (P) │  │ 10:00 AM Anjali Sharma  │  │ Donut Chart: 73% FULL (300 Capacity) │
│ • IPD Patient's (R)     │  │          OPD Consult >  │  │ • Emergency: 7%     (Coral Red)      │
│ • Growth Chart (G)      │  │ 10:30 AM Anjali Sharma  │  │ • ICU: 14%          (Teal Green)     │
│ • Patient Profile (T)   │  │          OPD Consult >  │  │ • Private: 31%      (Purple)         │
│ • OPD Registry (B)      │  │ 11:15 AM Anjali Sharma  │  │ • General Ward: 48% (Amber Yellow)   │
│ • ABHA Dashboard (V)    │  │          OPD Consult >  │  │                                      │
│ • Dental Clinic (P)     │  │                         │  │                                      │
│ • IPD Profile (B)       │  │                         │  │                                      │
│ [View all Services ->]  │  │ [View All Calendar ->]  │  │ [Go to Bed Management ->]            │
└─────────────────────────┘  └─────────────────────────┘  └──────────────────────────────────────┘

┌───────────────────────────────────────────────────────┐  ┌──────────────────────────────────────┐
│ OPD FOOTFALL                                          │  │ OPD / IPD TRANSACTIONS               │
│ • Multi-series line chart (Completed vs New vs Return)│  │ • OPD Revenue: ₹4.42 L (Sparkline)   │
└───────────────────────────────────────────────────────┘  └──────────────────────────────────────┘
```

### 4.2 Exact Visual Terminology
To maintain absolute brand fidelity with the design, the following exact terminology must be preserved:
- `OPD Appointment's`
- `IPD Patient's`
- `OPD Registry`
- `Patient Profile`
- `IPD Profile`
- `Bed Occupancy`
- `Go to Bed Management`
- `View All Calendar`
- `View all Services`
- `IPD Rounds`
- `OPD Rounds`
- `Follow - ups`
- `OPD / IPD Transactions`

### 4.3 User Journeys & Screen Flows

#### A. OPD Workflow Journey
```text
[Patient Enters Clinic]
       │
       ▼
1. OPD REGISTRY (/opd-register)
   - Search existing UHID / Phone / ABHA
   - Register new patient (demographics, contact, guardian)
   - Assign to Doctor & Consulting Room
       │
       ▼
2. APPOINTMENT QUEUE (/equeue)
   - Front Desk sets status to "Arrived"
   - Patient seated in waiting room; token called
       │
       ▼
3. TRIAGE & VITALS
   - Nurse records BP, Pulse, Temp, SpO2, Weight
       │
       ▼
4. CLINICAL CONSULTATION DESK (Doctor Roster)
   - Doctor calls token ("In Consultation")
   - Reviews patient history & past visits
   - Records Chief Complaints, Diagnosis, Treatment Notes
   - Generates E-Prescription (Medications, Dosages)
   - Orders Lab Tests / Diagnostic Imaging
   - Schedules Follow-up Date
   - Finalizes Consult ("Completed")
       │
       ▼
5. PHARMACY & BILLING
   - Auto-routes to Billing / Dispensing
```

#### B. IPD Workflow Journey
```text
[Admission Decision: From OPD Consult or Emergency]
       │
       ▼
1. IPD ADMISSION DESK (/ipd/admissions)
   - Patient intake verification & UHID lookup
   - Select Admission Type: Emergency, Planned, Day Care
   - Record Admitting Doctor, Department, Primary Diagnosis
   - Collect Advance Admission Deposit
       │
       ▼
2. BED ALLOCATION & WARD MANAGEMENT (/ipd/beds)
   - Interactive Ward Map (ICU, Emergency, Private, General)
   - Check Bed Availability (Occupied, Vacant, Cleaning)
   - Assign Bed & generate Admission Token / IPD Number
       │
       ▼
3. INPATIENT CARE & DAILY ROUNDS (/ipd/rounds)
   - Doctor IPD Desk: Reviews admitted roster, records daily progress notes
   - Updates Treatment Plan & medical orders
   - Nursing Station: Periodic vitals charting, Medication Administration Records (MAR)
       │
       ▼
4. INTER-WARD BED TRANSFER (If condition changes)
   - Transfer request (e.g. ICU -> General Ward)
   - Bed status update & timestamped audit log
       │
       ▼
5. DISCHARGE SUMMARY & CLEARANCE (/ipd/discharge)
   - Doctor prepares Discharge Summary (diagnosis, course in hospital, discharge advice)
   - Nursing clearance (medication return, cannula removal)
   - Billing clearance (final invoice settlement, gate pass generation)
   - Bed status shifts to "Cleaning" -> "Available"
```

---

## 5. Backend & API Findings

### 5.1 Confirmed Backend Contracts (Production-Ready BFF APIs)

The following endpoints are **confirmed and live** on the Master Dashboard BFF:

| Endpoint | Method | Status | Request Parameters / Headers | Response Payload Shape | Auth & Tenancy |
|---|:---:|:---:|---|---|---|
| `/apiV1/master-dashboard/context/` | `GET` | `CONFIRMED` | Bearer Token | Authenticated `user`, `doctor` (nullable), `role`, `currentBranch`, `availableBranches`. | Resolves active physical facility from Bearer session. |
| `/apiV1/master-dashboard/permissions/` | `GET` | `CONFIRMED` | Bearer Token | `facility_id`, `role: { id, key, label }`, `permissions: string[]`. | Evaluates capability list for active facility. |
| `/apiV1/master-dashboard/modules/` | `GET` | `CONFIRMED` | Bearer Token | `modules: Array<{ key, label, path, permission }>`. | Backend pre-filters modules by user's facility permissions. |
| `/apiV1/master-dashboard/summary/` | `GET` | `CONFIRMED` | Bearer Token | Facility info, user, doctor, role, `counts: { total, completed, open, in_review, delayed, first_visit_completed, returning_completed }`, `completed_percentage`, `generated_at`. | Active branch current-day consultation summary. |
| `/apiV1/master-dashboard/appointments/` | `GET` | `CONFIRMED` | Query: `date`, `status` (`scheduled`, `arrived`, `in_consultation`, `completed`, `cancelled`), `doctor` (or `doctor_id`), `page`, `limit`. | `appointments: Array<{ id, appointment_number, date, time, patient: { name }, doctor: { name }, status, mode, type }>`, `total`, `page`, `limit`, `total_pages`. | Facility-scoped daily appointments queue. |
| `/apiV1/master-dashboard/opd-footfall/` | `GET` | `CONFIRMED` | Query: `start_date`, `end_date`, `interval` (`day`/`hour`), `doctor_id`. | `series: Array<{ datetime/date, completed, first_visit, returning }>`, `totals: { completed, first_visit, returning, open, cancelled }`. | Time-series consultation telemetry for active branch. |

### 5.2 Pending & Unconfirmed Backend Contracts (Clinical Subsystems)

> [!WARNING]
> **NONE of the following transactional clinical endpoints are confirmed by the backend.**  
> They are strictly **PENDING BACKEND SPECIFICATION**. The frontend must abstract all interactions through service layers backed by local/session mock stores until official contracts are deployed.

#### A. Outpatient (OPD) Pending APIs
1. `POST /apiV1/opd/appointments/` (Create new appointment booking).
2. `PATCH /apiV1/opd/appointments/:id/status/` (Transition appointment status: `arrived`, `in_consultation`, `completed`, `cancelled`).
3. `POST /apiV1/opd/patients/` (Register new patient UHID in OPD Registry).
4. `GET /apiV1/opd/patients/search/` (Search patient by UHID, name, phone, or ABHA).
5. `POST /apiV1/opd/consultations/` (Persist consultation record: complaints, vitals, diagnosis, e-prescription, lab orders).
6. `GET /apiV1/opd/prescriptions/:id/` (Fetch formatted printable e-prescription).

#### B. Inpatient (IPD) Pending APIs
1. `GET /apiV1/ipd/wards/` (List wards: ICU, Emergency, Private, General Ward, bed capacities).
2. `GET /apiV1/ipd/beds/` (List all beds, occupied status, assigned patient, sanitized status).
3. `POST /apiV1/ipd/admissions/` (Create inpatient admission record).
4. `POST /apiV1/ipd/beds/transfer/` (Reallocate patient to different bed/ward).
5. `GET /apiV1/ipd/rounds/` (List admitted patients under active clinician's care).
6. `POST /apiV1/ipd/nursing/vitals/` (Log periodic vitals from Nursing Station).
7. `POST /apiV1/ipd/nursing/mar/` (Log medication administration).
8. `POST /apiV1/ipd/discharge/` (Draft and finalize discharge summary).
9. `GET /apiV1/facilities/ward-occupancy/` (Inpatient telemetry summary KPI for dashboard).

---

## 6. Master Dashboard Integration Findings

### 6.1 Subsystem Navigation Topology
The relationship between the Master Dashboard and clinical modules is a **Hub-and-Spoke Architecture**:

```text
MASTER DASHBOARD (/dashboard)
   │
   ├── [Quick Access Tile] ────────► /equeue (OPD Clinical Consultation Desk)
   ├── [Quick Access Tile] ────────► /opd-register (OPD Patient Registry)
   ├── [Quick Access Tile] ────────► /patient-profiles (Patient Health Records)
   ├── [Quick Access Tile] ────────► /ipd/admissions (Inpatient Admissions)
   ├── [Quick Access Tile] ────────► /ipd/beds (Bed Management & Ward Matrix)
   ├── [Quick Access Tile] ────────► /ipd/rounds (Doctor IPD Daily Rounds)
   └── [Sidebar "All Services"] ──► /services (Healthcare Service Catalog)
```

### 6.2 Tenancy & Authentication Context Propagation
- **Authentication**: All sub-routes reside strictly behind `<ProtectedRoute>` inside `<ProtectedAppShell>`. The user's JWT access token is automatically injected into every request header via `apiClient`.
- **Facility Tenancy**: Every OPD/IPD view resides behind `<FacilityContextGuard>`. All queries inherit the active branch selected in `DashboardContext`. Switching branches automatically invalidates clinical queries (`queryClient.invalidateQueries`).
- **Clinician Scoping**: When `context.doctor !== null`, the OPD E-Queue and IPD Rounds automatically pre-filter to consultations and inpatients assigned to `context.doctor.id`, eliminating redundant clinician selectors.

### 6.3 Authorization & Gating Model
All OPD and IPD routes and action controls must integrate with our established RBAC primitives:
- **Route Gates**: Wrapped in `<PermissionRoute>`:
  - `/equeue` $\rightarrow$ `opd_appointments.read` (or legacy `opd.view`)
  - `/opd-register` $\rightarrow$ `opd_registry.read`
  - `/ipd/admissions` $\rightarrow$ `ipd_admission.read`
  - `/ipd/beds` $\rightarrow$ `bed_management.read`
  - `/ipd/rounds` $\rightarrow$ `doctor_ipd_desk.read`
  - `/ipd/nursing` $\rightarrow$ `nursing_station.read`
- **In-Page Action Controls**: Action buttons (e.g. "Admit Patient", "Discharge", "Finalize Prescription") gated via `<PermissionGate>` or `can(...)`.
- **Superuser Wildcard**: Superusers with `*` automatically bypass all gates.

---

## 7. Reusable Components & Foundation Assets

The new OPD and IPD modules can directly leverage rich, established foundation assets:

| Foundation Component | File Path | Application in OPD / IPD |
|---|---|---|
| **`MetricCard`** | [`src/components/shared/MetricCard.tsx`](file:///c:/Users/saura/OneDrive/Desktop/Master-Dashboard-Frontend/src/components/shared/MetricCard.tsx) | OPD consultation counts, IPD ward occupancy stats, waiting queue tokens, triage summary metrics. |
| **`DataTable`** | [`src/components/shared/DataTable.tsx`](file:///c:/Users/saura/OneDrive/Desktop/Master-Dashboard-Frontend/src/components/shared/DataTable.tsx) | OPD waiting queues, admitted patient rosters, bed occupancy registers, lab investigation logs. |
| **`WizardStepper`** | [`src/components/shared/WizardStepper.tsx`](file:///c:/Users/saura/OneDrive/Desktop/Master-Dashboard-Frontend/src/components/shared/WizardStepper.tsx) | Multi-step IPD Admission flow, multi-step Patient Registration, Discharge Summary preparation. |
| **`SelectableCard`** | [`src/components/shared/SelectableCard.tsx`](file:///c:/Users/saura/OneDrive/Desktop/Master-Dashboard-Frontend/src/components/shared/SelectableCard.tsx) | Ward selection (ICU, Emergency, Private, General), Bed status selection, Appointment mode picker. |
| **`StatusToggle`** | [`src/components/shared/StatusToggle.tsx`](file:///c:/Users/saura/OneDrive/Desktop/Master-Dashboard-Frontend/src/components/shared/StatusToggle.tsx) | Bed operational status (Available / Maintenance), Doctor on-duty status, Admission open/closed flags. |
| **`PermissionGate`** | [`src/components/shared/PermissionGate.tsx`](file:///c:/Users/saura/OneDrive/Desktop/Master-Dashboard-Frontend/src/components/shared/PermissionGate.tsx) | Gating clinical action buttons (e.g. discharge authorization, prescription signing). |
| **`AccessDenied`** | [`src/components/shared/AccessDenied.tsx`](file:///c:/Users/saura/OneDrive/Desktop/Master-Dashboard-Frontend/src/components/shared/AccessDenied.tsx) | Clean 403 fallback screen for unauthorized clinical views. |
| **`ProtectedAppShell`**| [`src/app/layout/ProtectedAppShell.tsx`](file:///c:/Users/saura/OneDrive/Desktop/Master-Dashboard-Frontend/src/app/layout/ProtectedAppShell.tsx) | Hosts all clinical screens within the consistent navigation rail and application header. |

---

## 8. Legacy Architecture to Avoid (Anti-Patterns)

To prevent technical debt from polluting the new architecture, the following legacy anti-patterns are **strictly prohibited**:

```text
[LEGACY ANTI-PATTERN]                                            [TARGET ARCHITECTURAL STANDARD]
Direct Axios calls inside components           ──► Must use TanStack Query hooks + service abstractions
Monolithic multi-thousand-line JSX files        ──► Decomposed modular components (Header, Queue, EHR, Rx)
Global unmanaged cookie/session mutation        ──► Centralized session state (auth.store + context API)
Legacy branch-switch endpoint (POST /change-branch/) ──► Centralized FacilityContextGuard invalidation
Hardcoded role checks (role === 4, role === 'doctor') ──► Capability-based checks (can('opd.view'), context.doctor !== null)
Unvalidated JSON payloads / any-typing          ──► Strict TypeScript domain contracts and Zod/runtime schemas
Mutating global DOM / window variables          ──► React 19 unidirectional data flow and state containment
```

---

## 9. Missing Functionality & Implementation Gaps

To bring OPD and IPD to full operational capability, the following core features must be developed:

### 9.1 Outpatient (OPD) Feature Gaps
1. **E-Queue Consultation Roster (`/equeue`)**:
   - Status filtering tabs (`All`, `Waiting / Arrived`, `In Consultation`, `Completed`, `Cancelled`).
   - Doctor filter dropdown (searchable across on-duty practitioners; locked if user is clinician).
   - "Call Next Patient" action trigger.
2. **Clinical EHR Consultation Desk**:
   - Patient banner with medical history tags and past visit timeline.
   - Vitals intake form with visual abnormal indicators (e.g., high BP in amber/red).
   - Chief complaints input with auto-suggest chips.
   - ICD-10 diagnosis search and coding.
   - E-Prescription drug builder: Brand name / Generic name, strength, dosage form, frequency, duration, food instructions.
   - Diagnostic lab test selector.
3. **OPD Patient Registry (`/opd-register`)**:
   - Patient search / duplicate detection (by Phone, UHID, Name).
   - New patient intake form with demographic validation.
   - Immediate appointment booking & token dispatch.

### 9.2 Inpatient (IPD) Feature Gaps
1. **IPD Admissions Module (`/ipd/admissions`)**:
   - Patient intake search (from OPD consult or direct emergency).
   - Multi-step admission wizard: Patient Demographics $\rightarrow$ Ward & Bed Selection $\rightarrow$ Attending Doctor & Billing Deposit $\rightarrow$ Admission Confirmation.
2. **Interactive Ward & Bed Management (`/ipd/beds`)**:
   - Ward category tabs (Emergency, ICU, Private, General Ward).
   - Visual bed grid with color-coded operational status chips:
     * `Available` (Emerald Green)
     * `Occupied` (Blue / Rose with Patient Initials & UHID)
     * `Cleaning / Sanitizing` (Amber Yellow)
     * `Under Maintenance` (Slate Gray)
   - Bed transfer modal allowing instant patient reallocation.
3. **Doctor Inpatient Daily Rounds Desk (`/ipd/rounds`)**:
   - List of all admitted patients assigned to clinician.
   - Daily clinical progress notes (SOAP format: Subjective, Objective, Assessment, Plan).
   - Treatment plan order adjustments.
4. **Nursing Station Workstation (`/ipd/nursing`)**:
   - Ward vitals charting grid.
   - Medication Administration Records (MAR) checkbox log.
5. **Discharge Planning & Clearance (`/ipd/discharge`)**:
   - Final discharge summary drafting.
   - Clinical clearance checklist (vitals stable, sutures removed, home meds prescribed).
   - Gate pass print generator.

---

## 10. Confirmed vs. Pending Backend Contracts

| Domain | Contract / Endpoint | Method | Backend Status | Frontend Strategy |
|---|---|:---:|:---:|---|
| **Session** | `/apiV1/master-dashboard/context/` | `GET` | **CONFIRMED** | Direct production BFF consumption. |
| **Session** | `/apiV1/master-dashboard/permissions/` | `GET` | **CONFIRMED** | Direct production BFF consumption. |
| **Navigation** | `/apiV1/master-dashboard/modules/` | `GET` | **CONFIRMED** | Direct production BFF consumption. |
| **Telemetry** | `/apiV1/master-dashboard/summary/` | `GET` | **CONFIRMED** | Direct production BFF consumption. |
| **OPD** | `/apiV1/master-dashboard/appointments/` | `GET` | **CONFIRMED** | Direct production BFF consumption for queue roster. |
| **OPD** | `/apiV1/master-dashboard/opd-footfall/` | `GET` | **CONFIRMED** | Direct production BFF consumption for footfall analytics. |
| **OPD** | `/apiV1/opd/appointments/` | `POST` | **PENDING** | Abstracted through `opdService` with mock store. |
| **OPD** | `/apiV1/opd/appointments/:id/status/` | `PATCH` | **PENDING** | Abstracted through `opdService` with mock store. |
| **OPD** | `/apiV1/opd/consultations/` | `POST` | **PENDING** | Abstracted through `opdService` with mock store. |
| **OPD** | `/apiV1/opd/patients/` | `POST` | **PENDING** | Abstracted through `opdService` with mock store. |
| **IPD** | `/apiV1/ipd/wards/` | `GET` | **PENDING** | Abstracted through `ipdService` with mock store. |
| **IPD** | `/apiV1/ipd/beds/` | `GET` | **PENDING** | Abstracted through `ipdService` with mock store. |
| **IPD** | `/apiV1/ipd/admissions/` | `POST` | **PENDING** | Abstracted through `ipdService` with mock store. |
| **IPD** | `/apiV1/ipd/beds/transfer/` | `POST` | **PENDING** | Abstracted through `ipdService` with mock store. |
| **IPD** | `/apiV1/ipd/rounds/` | `GET` | **PENDING** | Abstracted through `ipdService` with mock store. |
| **IPD** | `/apiV1/ipd/nursing/vitals/` | `POST` | **PENDING** | Abstracted through `ipdService` with mock store. |
| **IPD** | `/apiV1/ipd/discharge/` | `POST` | **PENDING** | Abstracted through `ipdService` with mock store. |
| **IPD** | `/apiV1/facilities/ward-occupancy/` | `GET` | **PENDING** | Abstracted through `ipdService` with mock store. |

---

## 11. Recommended Implementation Order

To ensure rapid, clean, and testable development without architectural disruption, execution should proceed in sequential phases:

```text
PHASE 6: OUTPATIENT DEPARTMENT (OPD)
  ├── Step 6.1: OPD Foundation & Data Layer
  │     - Domain types (appointments, consultations, prescriptions, registry)
  │     - opdService abstraction with mock store & TanStack Query hooks
  │     - Route registration (/equeue, /opd-register, /patient-profiles) in ProtectedAppShell
  ├── Step 6.2: OPD E-Queue & Appointment Queue UI (/equeue)
  │     - Status tab filters (All, Waiting, In Consultation, Completed)
  │     - Doctor selector / clinician auto-filter
  │     - Token call action & queue roster table
  ├── Step 6.3: OPD Clinical Consultation Desk & E-Prescription Builder
  │     - Patient banner & vitals review
  │     - Chief complaints, diagnosis, and prescription builder
  │     - Consultation finalization & print layout
  └── Step 6.4: OPD Patient Registration & Registry UI (/opd-register)
        - Patient search & UHID intake form
        - Immediate appointment booking & token generation

PHASE 7: INPATIENT DEPARTMENT (IPD)
  ├── Step 7.1: IPD Foundation & Ward Topology Data Layer
  │     - Domain types (wards, beds, admissions, daily rounds, discharge)
  │     - ipdService abstraction with mock store & TanStack Query hooks
  │     - Route registration (/ipd/admissions, /ipd/beds, /ipd/rounds, /ipd/nursing, /ipd/discharge)
  ├── Step 7.2: Bed Management & Ward Visual Matrix (/ipd/beds)
  │     - Ward category tabs (Emergency, ICU, Private, General)
  │     - Interactive color-coded bed status tiles
  │     - Bed reallocation / transfer modal
  ├── Step 7.3: Inpatient Admission Workflow (/ipd/admissions)
  │     - Multi-step admission stepper (Patient -> Ward/Bed -> Doctor -> Confirmation)
  │     - Admission token & deposit logging
  ├── Step 7.4: Inpatient Daily Rounds & Nursing Station (/ipd/rounds, /ipd/nursing)
  │     - Doctor IPD desk (daily SOAP progress notes)
  │     - Nursing station (vitals charting & MAR log)
  └── Step 7.5: Discharge Planning & Summary Clearance (/ipd/discharge)
        - Discharge summary draft & clinical clearance
        - Gate pass generator & bed sanitization reset
```

---

## 12. Blockers & Dependencies

1. **Backend Transactional Contract Absence**: Neither OPD consultation persistence nor IPD bed management endpoints have confirmed BFF contracts. All mutations must initially flow through mock service adapters.
2. **Drug Catalog / Formulary Dictionary**: The E-Prescription generator requires a standardized medication dictionary (drug name, strength, route). Until a Core drug catalog API exists, a curated clinical mock catalog must be supplied.
3. **ICD-10 Diagnostic Catalog**: Standardized clinical diagnosis requires an ICD-10 search endpoint or a pre-bundled catalog of common diagnostic codes.
4. **Print / PDF Generation Architecture**: E-Prescriptions, Admission slips, and Discharge Summaries require printable styling or PDF generation capabilities.
5. **No Architectural Regressions**: All implementations must remain strictly inside `src/features/opd/` and `src/features/ipd/`, cleanly utilizing the Master Dashboard's established shell, auth, tenancy, and RBAC guards.
