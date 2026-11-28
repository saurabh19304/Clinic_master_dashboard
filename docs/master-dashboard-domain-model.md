# Master Dashboard: Frontend Domain Model Specification

**Status:** Frontend Conceptual Domain Model  
**Version:** 1.0.0 (Phase 0)  
**Notice:**  
> [!IMPORTANT]
> **Contract Disclaimer:**  
> This document defines the **frontend conceptual domain model** to support Figma-compliant user journeys and state management. It is **NOT** the final backend database schema. It serves as the frontend contract boundary until official BFF persistence contracts are finalized and published.

---

## 1. Domain Entities & Conceptual Hierarchy

The frontend architecture models access control, organizational taxonomy, and operational scopes according to this hierarchy:

```text
User
 ├── Facility Membership (Facility-scoped context)
 ├── Role (Assigned clinical/administrative role)
 └── Groups (Optional membership in operational teams)

Role
 └── Permissions (Array of explicit capability strings)

Group
 └── Roles (Inherited base role assignments)

Permission
 └── Module + Action/Capability (PermissionDefinition)

Department
 └── Organizational classification (e.g., Front Desk, Nursing, Accounts)

Facility
 └── Operational unit of multi-facility organization (Clinic / Branch / Hospital)

Module
 └── Application functional boundary (OPD, IPD, Billing, Laboratory, etc.)
```

---

## 2. Entity Specifications

### A. User (`DashboardUser`)
Represents an authenticated practitioner or staff member within a specific facility context.

```typescript
export interface DashboardUser {
  id: string | number
  name: string
  email: string
  contact: string
  username?: string
  department?: string       // Organizational classification
  status: 'active' | 'inactive'
  
  // Relationships
  facilityMemberships: FacilityMembership[]
  activeFacilityId: string | number
  assignedRoleId?: string | number
  assignedRole?: RoleDefinition
  groupIds?: (string | number)[]
  groups?: GroupDefinition[]
}

export interface FacilityMembership {
  facilityId: string | number
  facilityName: string
  roleId: string | number
  roleName: string
  isDefault: boolean
}
```

### B. Role (`RoleDefinition`)
Represents an authority template with an associated set of granular permissions.

```typescript
export interface RoleDefinition {
  id: string | number
  key: string               // Identifier, e.g., 'receptionist', 'doctor', 'custom_lab'
  name: string              // Display label, e.g., 'Receptionist'
  type: 'Clinical' | 'Administrative' | 'Custom'
  description?: string
  usersCount?: number
  isPredefined?: boolean    // System default vs. facility-created
  
  // Relationship: Role └── Permissions
  permissions: string[]     // Canonical capability strings, e.g., ['appointments.view', 'billing.read']
}
```

### C. Group (`GroupDefinition`)
Represents an operational cohort (e.g., "Reception Group", "Nursing Team"). Members of a group inherit the group's assigned roles/privileges.

```typescript
export interface GroupDefinition {
  id: string | number
  name: string              // e.g., 'Reception group'
  description?: string
  memberCount: number
  memberUserIds: (string | number)[]
  status: 'active' | 'inactive'
  
  // Relationship: Group └── Roles
  attachedRoleIds: (string | number)[]
  attachedRoles?: RoleDefinition[]
}
```

### D. Department (`DepartmentDefinition`)
An organizational category used for filtering, grouping, and metadata assignment. Does **not** function as a hard authorization boundary.

```typescript
export interface DepartmentDefinition {
  id: string | number
  name: string              // e.g., 'Front Desk', 'Nursing', 'General Medicine', 'Accounts'
  code?: string
  description?: string
}
```

### E. Permission (`PermissionDefinition`)
The fundamental unit of system authorization. Decouples the UI presentation (Module × Action) from the canonical backend capability key.

```typescript
export interface PermissionDefinition {
  key: string               // Canonical backend capability key (e.g., 'ipd.view', 'billing.manage')
  module: string            // Domain module identifier (e.g., 'ipd_admission', 'billing')
  action: 'read' | 'write' | 'edit' | 'delete' | string // Visual matrix action slot
  label: string             // Human-readable privilege name
  description?: string
}
```

### F. Facility (`FacilityDefinition` / `DashboardBranch`)
Represents an operating clinic, branch, or hospital. All roles, user allocations, and permissions are facility-scoped.

```typescript
export interface FacilityDefinition {
  id: string | number
  name: string              // e.g., 'Welldone Central Hospital', 'Krishna Clinic'
  code?: string
  type?: string             // e.g., 'Multi-Specialty Hospital', 'Outpatient Clinic'
  location?: string
  status?: string
}
```

### G. Module (`ApplicationModule`)
Functional features exposed in the Master Dashboard or navigation.

```typescript
export interface ApplicationModule {
  key: string               // e.g., 'opd_appointments', 'billing', 'laboratory'
  label: string             // e.g., 'Billing', 'OPD Appointments'
  path: string              // e.g., '/billing', '/equeue'
  permissionRequired?: string // Capability string required to view or access
  category: 'OPERATIONS' | 'CLINICAL' | 'FINANCE' | 'REPORTS' | 'CORE'
}
```

---

## 3. Data-Driven Permission Matrix Model

The Figma Permission Matrix displays a grid of:
$$\text{Module} \times \{\text{Read}, \text{Write}, \text{Edit}, \text{Delete}\} + \text{ALL}$$

### Rule on Key Derivation
* **DO NOT** generate production capability keys via string concatenation (e.g., `module + '.' + action`).
* The Matrix component consumes structured `PermissionDefinition` objects from a canonical catalog.

### Conceptual Matrix Data Structure
```typescript
export interface ModulePermissionRow {
  moduleKey: string
  moduleLabel: string
  actions: {
    action: 'read' | 'write' | 'edit' | 'delete'
    definition?: PermissionDefinition // Undefined if that action does not exist for this module
    permissionKey: string             // Canonical key from catalog
    isGranted: boolean
  }[]
  isAllGranted: boolean              // True when all available actions for this module are selected
}
```

### Example Catalog Slice
```json
[
  {
    "module": "billing",
    "moduleLabel": "Billing",
    "actions": [
      { "action": "read", "permission": "billing.view" },
      { "action": "write", "permission": "billing.create" },
      { "action": "edit", "permission": "billing.manage" },
      { "action": "delete", "permission": "billing.delete" }
    ]
  },
  {
    "module": "mrd",
    "moduleLabel": "MRD",
    "actions": [
      { "action": "read", "permission": "mrd.view" },
      { "action": "write", "permission": "mrd.archive" },
      { "action": "edit", "permission": "mrd.update" },
      { "action": "delete", "permission": "mrd.purge" }
    ]
  }
]
```

### Behavior of "ALL" Macro
* **Toggling `ALL`**: Inspects all available actions for that row.
  * If any action is unselected $\longrightarrow$ selects all actions in that row.
  * If all actions are already selected $\longrightarrow$ deselects all actions in that row.
* **Selection Output**: The state emits `permissions: string[]` containing only the valid canonical capability keys for submission.

---

## 4. Relationship Summary Table

| Relationship | Cardinality | Semantics |
| :--- | :---: | :--- |
| **User $\rightarrow$ Facility** | $N : M$ | Users belong to 1 or more facilities; current facility determines active role. |
| **User $\rightarrow$ Role** | $N : 1$ (per facility) | In a facility context, user has 1 active primary role. |
| **User $\rightarrow$ Group** | $N : M$ | Users can belong to 0 or more operational groups. |
| **Group $\rightarrow$ Role** | $N : M$ | Groups inherit roles; members receive collective capabilities. |
| **Role $\rightarrow$ Permission** | $1 : N$ | A role grants a discrete set of capability strings. |
| **Permission $\rightarrow$ Module** | $N : 1$ | Every permission belongs to exactly one healthcare module. |
| **User $\rightarrow$ Department** | $N : 1$ | Department is an organizational attribute for classification. |
