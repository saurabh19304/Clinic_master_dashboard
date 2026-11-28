# Master Dashboard: Pre-Implementation Gap & Architectural Audit

**Document Status:** Approved with Phase 0 Architectural Corrections  
**Author:** Antigravity Engineering  
**Scope:** Master Dashboard Shell, Access Management (Roles, Users, User Groups), Operational Cockpit, and Pre-Dashboard Foundations  

---

## 1. Architectural Statement & Scope Boundary

> [!IMPORTANT]
> **Frontend Implementation vs. Production Persistence Boundary:**  
> Frontend UI can be implemented completely for the Figma-defined Master Settings workflows, but production persistence cannot be implemented until the BFF exposes the corresponding contracts.

The frontend application architecture is strictly decoupled into:
1. **Presentation & Interaction Layer**: 100% faithful to the Figma designs and user workflows.
2. **State & Capability Layer**: Driven by type-safe domain models and TanStack Query.
3. **Data Boundary**: Consumes the confirmed BFF API boundary (`/apiV1/master-dashboard/`) with Bearer token authentication, backed by dedicated service adapters for pending backend endpoints.

---

## 2. Separation of Authentication Mocks from Domain Data Mocks

Authentication mocking and domain data mocking are separate operational concerns:

* **Authentication Mocking (`VITE_USE_MOCK_AUTH=true`)**:
  * Controls offline credential validation, mock tokens, and dev personas (`DEV_USERS`).
  * Used for local login bypass without touching real Core auth endpoints.
* **Domain Data Mocking (`VITE_USE_MOCK_DATA=true` or service-level adapter fallback)**:
  * Controls domain entities (Roles, Users, User Groups, Departments).
  * Enables:
    $$\text{REAL AUTH} + \text{REAL Dashboard APIs} + \text{MOCK Roles} + \text{MOCK Users} + \text{MOCK Groups}$$
  * Allows developers to test with production user logins while using mock state for unreleased backend CRUD features.
  * Preserves existing authentication architecture without modification.

---

## 3. Backend Contract Status Classification

All application features are classified under four strict contract statuses:

### A. Confirmed Backend Contracts (Production-Ready BFF APIs)
The following endpoints are implemented and confirmed by the BFF team on branch `testing`:
1. **Context**: `GET /apiV1/master-dashboard/context/` — Returns user, role, doctor info, active facility, and accessible facilities.
2. **Permissions**: `GET /apiV1/master-dashboard/permissions/` — Delivers facility-scoped capability strings (e.g., `dashboard.view`, `revenue.view`, `*`).
3. **Modules / Quick Access**: `GET /apiV1/master-dashboard/modules/` — Returns authorized application module metadata (`opd_appointments`, `opd_registry`, `billing`, etc.).
4. **Summary**: `GET /apiV1/master-dashboard/summary/` — Returns current-day operational counts (`total`, `completed`, `open`, `in_review`, `delayed`).
5. **OPD Footfall**: `GET /apiV1/master-dashboard/opd-footfall/` — Daily and hourly footfall series.
6. **Appointments**: `GET /apiV1/master-dashboard/appointments/` — Today's appointment queue with status filtering.

### B. Pending Backend Contracts (Awaiting BFF Specification & Deployment)
The following features are designed in Figma but await confirmed BFF contracts.

> [!WARNING]
> **PENDING BACKEND CONTRACT — endpoint path, method, payload and response schema require backend confirmation.**
> The following endpoints are **NOT** confirmed backend contracts:
> - `GET /apiV1/master-dashboard/roles/`
> - `GET /apiV1/master-dashboard/roles/:id/`
> - `POST /apiV1/master-dashboard/roles/`
> - `PUT /apiV1/master-dashboard/roles/:id/`
> - `DELETE /apiV1/master-dashboard/roles/`
> - `GET /apiV1/master-dashboard/permissions/catalog/`
>
> Do NOT present these as the "future BFF switch" as though their paths have already been agreed.

1. **Roles CRUD**: PENDING BACKEND CONTRACT — endpoint path, method, payload and response schema require backend confirmation. (Consumes `rolesService` abstraction, currently backed by `mockRolesStore`).
2. **Canonical Permission Catalog**: PENDING BACKEND CONTRACT — endpoint path, method, payload and response schema require backend confirmation. (Currently backed by typed catalog definitions in `DEFAULT_PERMISSION_CATALOG_DEFINITIONS`).
3. **Users CRUD**: PENDING BACKEND CONTRACT — endpoint path, method, payload and response schema require backend confirmation.
4. **User Groups CRUD**: PENDING BACKEND CONTRACT — endpoint path, method, payload and response schema require backend confirmation.
5. **Departments Catalog**: PENDING BACKEND CONTRACT — endpoint path, method, payload and response schema require backend confirmation.
6. **Role/Permission Assignment Contract**: PENDING BACKEND CONTRACT — endpoint path, method, payload and response schema require backend confirmation.
7. **Group/Role Assignment Contract**: PENDING BACKEND CONTRACT — endpoint path, method, payload and response schema require backend confirmation.
8. **User/Role Assignment Contract**: PENDING BACKEND CONTRACT — endpoint path, method, payload and response schema require backend confirmation.
9. **User/Group Assignment Contract**: PENDING BACKEND CONTRACT — endpoint path, method, payload and response schema require backend confirmation.
10. **Facility Switching Contract**: PENDING BACKEND CONTRACT — mechanism and payload require backend confirmation.

### C. Frontend Mock Only (Offline Development & Prototype Layer)
1. In-memory and session-backed stores for newly created Roles, Users, and Groups.
2. Prototype validation checklist and step progression state.
3. Macro toggles and preview states.

### D. Requires Backend Decision
1. **Revenue Range Queries**: Month/custom date ranges depend on Core EMR capabilities.
2. **Patient Search**: Depends on Core UHID indexation.
3. **Doctor Availability**: Depends on Core roster availability API.
4. **Layout Persistence**: Server-side grid layout persistence vs. localStorage.
5. **Ward Occupancy**: Blocked on Core IPD ward data structure.

---

## 4. Preservation of Established Foundations

The following established patterns are preserved without unnecessary alteration:
1. **Route Protection Stack**:
   $$\text{ProtectedRoute} \longrightarrow \text{FacilityContextGuard} \longrightarrow \text{PermissionRoute} \longrightarrow \text{Feature Page}$$
2. **Session Context**: Active facility session confirmed state and auto-bypass for single-facility users.
3. **RBAC Mechanics**: Facility-scoped wildcard (`*`) and capability string validation via `usePermissions()`, `<PermissionGate>`, and `<PermissionRoute>`.
4. **Client Stack**: Standard Axios client with Bearer token injection and TanStack Query cache management.
5. **Pre-Dashboard Flows**: Login, Registration, OTP states, Forgot Password, Accept Invite, and Facility Selection.

---

## 5. Architectural Corrections for Implementation

1. **Permission Catalog Representation**:
   * Permission keys must **never** be generated by string concatenation (e.g., no `${module}.${action}`).
   * Permissions are represented via `PermissionDefinition` data structures provided by the catalog.
   * The Figma CRUD matrix is a UI presentation layer driven by explicit mapping.
2. **Decoupled Mock Layer**:
   * Support `VITE_USE_MOCK_DATA` alongside `VITE_USE_MOCK_AUTH`.
   * Enable real authentication alongside mock domain entities.
3. **Component Modularity**:
   * Shared design primitives (`MetricCard`, `WizardStepper`, `SelectableCard`, `PermissionMatrixTable`, `StatusToggle`) must be decoupled from feature domain logic.
