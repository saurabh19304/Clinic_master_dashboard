# Master Dashboard: RBAC & Authorization Architecture

## 1. Overview & Principles

Authorization in the Master Dashboard is **facility-scoped** and **capability-driven**:
- Authorization state is derived directly from the authenticated session and the active facility context (`DashboardContext.role`).
- The backend evaluates user roles, memberships, and tenant rules, providing an explicit list of **effective permissions** (`string[]`).
- The frontend acts purely as a **UX/access-gating layer**. The backend remains the authoritative security boundary for all API mutations and data fetching.
- **Fail-Closed**: If permissions are missing, null, undefined, or the context is temporarily unavailable, access is denied by default.
- **Wildcard `*`**: The confirmed superuser wildcard `*` grants full access to all capabilities.
- **No Role Name/ID Inference**: The frontend never infers permissions from role names (`"Doctor"`, `"Admin"`) or numeric role IDs (`role === 4`, `role === 8`).
- **No Client-Side Inheritance**: Permission inheritance is not computed in the browser.

---

## 2. Core Primitives

### 2.1 `usePermissions` Hook
Located at [`src/features/auth/hooks/usePermissions.ts`](file:///c:/Users/saura/OneDrive/Desktop/Master-Dashboard-Frontend/src/features/auth/hooks/usePermissions.ts) (re-exported via [`src/features/dashboard/hooks/usePermissions.ts`](file:///c:/Users/saura/OneDrive/Desktop/Master-Dashboard-Frontend/src/features/dashboard/hooks/usePermissions.ts)).

```typescript
export interface UsePermissionsReturn {
  permissions: Set<string>
  can: (permission: string | string[] | null | undefined, matchMode?: 'any' | 'all') => boolean
  canAny: (permissions: string[] | null | undefined) => boolean
  canAll: (permissions: string[] | null | undefined) => boolean
  isAdmin: boolean
  isLoading: boolean
}
```

#### Matching Semantics:
- `can('permission.string')`: Exact match check against active permissions, or true if user has `*`.
- `can(['perm.a', 'perm.b'], 'any')` (or `canAny([...])`): Returns true if user has `*` or AT LEAST ONE of the requested permissions.
- `can(['perm.a', 'perm.b'], 'all')` (or `canAll([...])`): Returns true if user has `*` or ALL of the requested permissions.
- `can(null)` / `can(undefined)` / `can([])`: Always fails closed (`false`).
- `isAdmin`: True strictly when `permissions.has('*')`.

---

### 2.2 `<PermissionGate />`
Located at [`src/components/shared/PermissionGate.tsx`](file:///c:/Users/saura/OneDrive/Desktop/Master-Dashboard-Frontend/src/components/shared/PermissionGate.tsx).

A declarative component for gating widgets, buttons, and canvas elements.

```tsx
<PermissionGate permission="revenue.view" fallback={<AccessDenied />}>
  <RevenueWidget />
</PermissionGate>
```

#### Behavior:
- Renders `children` when authorized.
- Renders `fallback` (defaults to `null`) when unauthorized or loading.
- Does not alter child props or clone DOM elements.

---

### 2.3 `<PermissionRoute />`
Located at [`src/app/router/PermissionRoute.tsx`](file:///c:/Users/saura/OneDrive/Desktop/Master-Dashboard-Frontend/src/app/router/PermissionRoute.tsx).

A route-level authorization guard for protected paths.

```tsx
<PermissionRoute permission="appointments.view">
  <AppointmentsPage />
</PermissionRoute>
```

#### Behavior:
- Renders child component when the user possesses the required permission.
- Unauthorized users receive a 403 Forbidden state via [`<AccessDenied />`](file:///c:/Users/saura/OneDrive/Desktop/Master-Dashboard-Frontend/src/components/shared/AccessDenied.tsx).
- **Does NOT redirect to login**: Authentication failure and authorization failure are strictly distinct states.

#### Application Route Hierarchy:
```
Authentication (ProtectedRoute)
    ↓
Facility Context (FacilityContextGuard)
    ↓
Authorization (PermissionRoute)
    ↓
Application Page
```

---

### 2.4 `<AccessDenied />` (403 Forbidden State)
Located at [`src/components/shared/AccessDenied.tsx`](file:///c:/Users/saura/OneDrive/Desktop/Master-Dashboard-Frontend/src/components/shared/AccessDenied.tsx).

- Informs the user that they are authenticated but lack the necessary authorization for the requested resource in the active facility.
- Provides a clean navigation action ("Back to Dashboard").
- Avoids exposing internal backend permission tokens or implementation details.

---

## 3. Confirmed vs. Pending Backend Permissions

### 3.1 Confirmed Capabilities
The following backend capabilities were confirmed during the BFF / dashboard investigation:
1. `*` (Administrative wildcard)
2. `dashboard.view`
3. `dashboard_summary.view`
4. `modules.view`
5. `appointments.view`
6. `patient_search.view`
7. `revenue.view`

### 3.2 Pending Backend Contracts (`RBAC_BACKEND_CONTRACT_PENDING`)
Backend permission strings for administrative entity management are **currently unconfirmed**:
- `/users`
- `/groups`
- `/departments`
- `/staff`
- `/doctors`
- `/permissions`

> [!IMPORTANT]
> The frontend **must not invent** fictitious strings like `users.view`, `users.manage`, `groups.view`, etc.
> In accordance with Phase 3 architecture guidelines, these routes and sidebar items are preserved and marked `RBAC_BACKEND_CONTRACT_PENDING` until the backend contract is officially documented.

---

## 4. Boundaries & Non-Authorization Entities

1. **Groups are NOT permissions**: User Groups (e.g. Doctor Group, Reception Group) are organizational assignment containers, not direct authorization keys.
2. **Departments are NOT authorization boundaries**: Departments organize hospital workflows and clinical assignments, but do not dictate frontend capability gates.
3. **Roles are NOT hardcoded checks**: Checks like `role.id === 4` or `role.name === 'Admin'` are strictly prohibited in the frontend. All capability checks run through `can(...)`.
