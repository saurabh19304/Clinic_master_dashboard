# Master Dashboard — Authentication API (Frontend Integration Guide)

**Backend:** Master-Dashboard-Backend (Django + DRF)
**Date:** 2026-10-07
**Status:** Implemented and tested against a mocked Core. Not yet deployed — the backend team will confirm when it is live on staging.

---

## 1. Basics

| | |
|---|---|
| Base path | `{BASE_URL}/apiV1/master-dashboard/auth/` |
| Content type | `application/json` (requests and responses) |
| Auth header | `Authorization: Bearer <access_token>` |
| Trailing slash | Required on every URL (`/login/`, not `/login`) |

`BASE_URL` is the Master Dashboard backend host; the backend team will share it per environment.

The Master Dashboard does not have its own users. Sign-in is verified by the existing Welldone Core backend, and the tokens you receive are Core's own tokens. The same `access_token` works on every other Master Dashboard endpoint (`context/`, `permissions/`, `summary/`, ...).

### Response envelope (every endpoint)

Success:

```json
{
  "status": "success",
  "data": { },
  "message": "Signed in.",
  "error": null
}
```

Error:

```json
{
  "status": "error",
  "data": null,
  "message": "Invalid contact or password.",
  "error": { "code": "invalid_credentials", "errors": null }
}
```

- Branch on **`error.code`**, never on `message` (messages may change).
- `error.errors` is filled only for `validation_error`: `{ "<field>": ["<problem>", ...] }`.
- Some success responses have `"data": null` (OTP request, logout, password-reset confirm).

---

## 2. Endpoints at a glance

| # | Method | Path | Token needed | Purpose |
|---|---|---|---|---|
| 1 | POST | `login/` | No | Sign in with mobile + password |
| 2 | POST | `otp/request/` | No | Send a login OTP by SMS |
| 3 | POST | `otp/verify/` | No | Sign in with the OTP |
| 4 | POST | `refresh/` | No | Get a new access token |
| 5 | POST | `logout/` | Yes | Revoke the access token |
| 6 | GET | `me/` | Yes | The signed-in user |
| 7 | POST | `password-reset/request/` | No | Reset step 1: send OTP |
| 8 | POST | `password-reset/verify/` | No | Reset step 2: OTP → reset token |
| 9 | POST | `password-reset/confirm/` | No | Reset step 3: set new password |

---

## 3. Endpoint details

### 3.1 Login — `POST login/`

Request:

```json
{ "contact": "9876543210", "password": "Example@123" }
```

| Field | Rules |
|---|---|
| `contact` | Digits only, 10 to 12 characters (10-digit mobile, or with `91` prefix) |
| `password` | Required, max 128 characters. Sent exactly as typed (not trimmed) |

Response `200`:

```json
{
  "status": "success",
  "data": {
    "access_token": "<jwt>",
    "refresh_token": "<jwt>",
    "token_type": "Bearer",
    "expires_in": 86400
  },
  "message": "Signed in.",
  "error": null
}
```

`expires_in` is the number of seconds until the access token expires (currently about 1 day; the refresh token lasts about 7 days).

Errors:

| HTTP | `error.code` | When |
|---|---|---|
| 400 | `validation_error` | Missing or malformed field |
| 401 | `invalid_credentials` | Wrong password **or** unknown number (same error on purpose) |
| 403 | `account_disabled` | Correct password, but the account is inactive |
| 429 | `throttled` | Too many requests (see section 6) |

### 3.2 Request login OTP — `POST otp/request/`

Request:

```json
{ "contact": "9876543210", "purpose": "LOGIN" }
```

| Field | Rules |
|---|---|
| `contact` | Exactly 10 digits (no `91` prefix, no spaces) |
| `purpose` | Optional. Only `"LOGIN"` is supported today |

Response `200`:

```json
{
  "status": "success",
  "data": null,
  "message": "If this number is registered, an OTP has been sent.",
  "error": null
}
```

Important:

- The response is **identical** whether or not the number is registered. Always move the user to the OTP screen.
- There is **no** `request_id`, `expires_in` or `retry_after` in the response (Core does not provide them). The OTP is 6 digits and is valid for about 5 minutes. Use your own resend timer (60 seconds is a sensible choice).

Errors:

| HTTP | `error.code` | When |
|---|---|---|
| 400 | `validation_error` | Bad `contact` or unsupported `purpose` |
| 429 | `otp_rate_limited` | Core's limit: 5 OTP requests per number per 10 minutes |
| 429 | `throttled` | Too many requests from this client |

### 3.3 Verify login OTP — `POST otp/verify/`

Request:

```json
{ "contact": "9876543210", "otp": "482913" }
```

| Field | Rules |
|---|---|
| `contact` | Exactly 10 digits, the same number used in 3.2 |
| `otp` | Exactly 6 digits, as a **string** |

Response `200`: same `data` as login (`access_token`, `refresh_token`, `token_type`, `expires_in`).

Errors:

| HTTP | `error.code` | When |
|---|---|---|
| 400 | `validation_error` | Malformed `contact` or `otp` |
| 400 | `otp_invalid` | Wrong, expired or already used OTP, or unknown number |
| 429 | `throttled` | Too many requests |

An OTP works once. After a failed attempt the user can retry with the same OTP until it expires; after success it is consumed.

### 3.4 Refresh — `POST refresh/`

Request:

```json
{ "refresh_token": "<jwt>" }
```

Response `200`:

```json
{
  "status": "success",
  "data": {
    "access_token": "<new jwt>",
    "refresh_token": null,
    "token_type": "Bearer",
    "expires_in": 86400
  },
  "message": "Token refreshed.",
  "error": null
}
```

**`refresh_token` is `null` here.** Core does not rotate refresh tokens, so keep using the one you already have. Only replace your stored refresh token if this field is a non-null string.

Errors:

| HTTP | `error.code` | When |
|---|---|---|
| 400 | `validation_error` | `refresh_token` missing |
| 401 | `invalid_refresh_token` | Expired or invalid → send the user to the login screen |

### 3.5 Logout — `POST logout/`

Request: no body. Header `Authorization: Bearer <access_token>`.

Response `200`:

```json
{ "status": "success", "data": null, "message": "Signed out.", "error": null }
```

- Works even if the access token has already expired, so it is safe to call during auto-logout.
- After logout the access token is rejected immediately on all endpoints.
- Always clear your local tokens, whatever the response is.

Errors:

| HTTP | `error.code` | When |
|---|---|---|
| 401 | `not_authenticated` | No `Authorization` header |
| 401 | `authentication_failed` | Header is not `Bearer <token>` |

### 3.6 Current user — `GET me/`

Header `Authorization: Bearer <access_token>`.

Response `200`:

```json
{
  "status": "success",
  "data": {
    "id": "7b0e2c64-4a1f-4b7e-9d65-2f3f5c8e1a90",
    "name": "Asha Verma",
    "email": "asha@example.com",
    "contact": "9876543210",
    "avatar_url": "https://cdn.example.com/welldone/avatar/asha.png",
    "is_complete_onboarding": true,
    "email_verified": true,
    "mobile_verified": true
  },
  "message": "User loaded.",
  "error": null
}
```

`email`, `contact` and `avatar_url` can be `null`. There is no `status` field (Core does not provide one).

This returns identity only. For facilities and role call `GET /apiV1/master-dashboard/context/`; for permissions call `GET /apiV1/master-dashboard/permissions/`.

Errors: `401 not_authenticated` (no token), `401 authentication_failed` (invalid, expired or logged-out token).

### 3.7 Password reset (3 steps)

**Step 1 — `POST password-reset/request/`**

```json
{ "contact": "9876543210" }
```

Response `200`: `data: null`, message `"If this number is registered, an OTP has been sent."` (same answer for unknown numbers). Errors as in 3.2.

**Step 2 — `POST password-reset/verify/`**

```json
{ "contact": "9876543210", "otp": "482913" }
```

Response `200`:

```json
{
  "status": "success",
  "data": { "reset_token": "<opaque string>", "expires_in": 600 },
  "message": "OTP verified.",
  "error": null
}
```

Keep `reset_token` in memory only (not in localStorage). It is valid for `expires_in` seconds and works once. Errors: `400 validation_error`, `400 otp_invalid`.

**Step 3 — `POST password-reset/confirm/`**

```json
{ "reset_token": "<opaque string>", "new_password": "NewPassword@123" }
```

Response `200`: `data: null`, message `"Password changed. Sign in with the new password."`

The user is **not** signed in by this call. Send them to the login screen.

Errors:

| HTTP | `error.code` | When |
|---|---|---|
| 400 | `validation_error` | Password breaks the policy; details in `error.errors.new_password` |
| 400 | `reset_token_invalid` | Token expired, already used or unknown → restart from step 1 |

A weak password does **not** consume the reset token; the user can correct it and submit again.

---

## 4. Password policy

Enforced by the backend on `password-reset/confirm/`. Please mirror it in the form:

- At least 8 characters (max 128)
- At least one uppercase letter
- At least one lowercase letter
- At least one digit
- At least one special character
- No spaces or other whitespace

Example validation error:

```json
{
  "status": "error",
  "data": null,
  "message": "Request validation failed.",
  "error": {
    "code": "validation_error",
    "errors": {
      "new_password": ["Use at least 8 characters.", "Include an uppercase letter, a digit."]
    }
  }
}
```

---

## 5. All error codes

| HTTP | `error.code` | Meaning | Suggested UI action |
|---|---|---|---|
| 400 | `validation_error` | Bad input; see `error.errors` | Show field errors |
| 400 | `otp_invalid` | Wrong / expired / used OTP | "Invalid or expired OTP" + allow resend |
| 400 | `reset_token_invalid` | Reset expired or already used | Restart password reset |
| 401 | `invalid_credentials` | Wrong contact or password | "Invalid contact or password" |
| 401 | `invalid_refresh_token` | Refresh token no longer valid | Clear session → login |
| 401 | `not_authenticated` | No token sent | Login |
| 401 | `authentication_failed` | Token invalid, expired or logged out | Try refresh once, else login |
| 403 | `account_disabled` | Account is inactive | "Account disabled, contact admin" |
| 405 | `method_not_allowed` | Wrong HTTP method | Developer error |
| 429 | `throttled` | Too many requests from this client | Ask the user to wait a minute |
| 429 | `otp_rate_limited` | Too many OTPs for this number | "Try again after 10 minutes" |
| 502 | `upstream_bad_response` | Core answered unexpectedly | Generic error + retry |
| 503 | `upstream_unavailable` | Core is down (also: SMS could not be sent) | Generic error + retry |
| 504 | `upstream_timeout` | Core was too slow | Generic error + retry |

---

## 6. Rate limits

- Endpoints 1–4 and 7–9 share one limit: **30 requests per minute per client**. Over the limit → `429 throttled`.
- OTP sending has Core's own limit: **5 per mobile number per 10 minutes** → `429 otp_rate_limited`.
- The `Retry-After` header is sent, but it is not readable from browser JavaScript on cross-origin calls. Do not depend on it; show a generic "please wait" message.

---

## 7. Recommended frontend flow

**After sign-in (login or OTP verify)**

1. Store `access_token` and `refresh_token` in the auth store.
2. Call `GET context/` and `GET permissions/` (existing endpoints) to load facility, role and permissions.
3. Schedule a refresh shortly before `expires_in` runs out.

**On any `401 authentication_failed` from a protected endpoint**

1. Call `refresh/` once with the stored refresh token.
2. Success → retry the original request with the new access token.
3. `401 invalid_refresh_token` → clear the session and go to login.

**On logout**

1. Call `logout/` with the access token.
2. Clear tokens and all cached queries, whatever the response is.

**Password reset screens**

`contact` → (step 1) → `otp` → (step 2, keep `reset_token` in memory) → `new password` → (step 3) → login screen.

---

## 8. TypeScript types

```ts
type Envelope<T> =
  | { status: "success"; data: T; message: string; error: null }
  | { status: "error"; data: null; message: string; error: { code: ErrorCode; errors: Record<string, string[]> | null } };

type ErrorCode =
  | "validation_error" | "otp_invalid" | "reset_token_invalid"
  | "invalid_credentials" | "invalid_refresh_token"
  | "not_authenticated" | "authentication_failed"
  | "account_disabled" | "method_not_allowed"
  | "throttled" | "otp_rate_limited"
  | "upstream_bad_response" | "upstream_unavailable" | "upstream_timeout";

interface AuthTokens {
  access_token: string;
  refresh_token: string | null; // null on refresh/: keep the current one
  token_type: "Bearer";
  expires_in: number; // seconds
}

interface ResetToken {
  reset_token: string;
  expires_in: number; // seconds
}

interface Me {
  id: string;
  name: string;
  email: string | null;
  contact: string | null;
  avatar_url: string | null;
  is_complete_onboarding: boolean;
  email_verified: boolean;
  mobile_verified: boolean;
}
```

| Endpoint | Request body | `data` type |
|---|---|---|
| `login/` | `{ contact: string; password: string }` | `AuthTokens` |
| `otp/request/` | `{ contact: string; purpose?: "LOGIN" }` | `null` |
| `otp/verify/` | `{ contact: string; otp: string }` | `AuthTokens` |
| `refresh/` | `{ refresh_token: string }` | `AuthTokens` |
| `logout/` | none | `null` |
| `me/` | none | `Me` |
| `password-reset/request/` | `{ contact: string }` | `null` |
| `password-reset/verify/` | `{ contact: string; otp: string }` | `ResetToken` |
| `password-reset/confirm/` | `{ reset_token: string; new_password: string }` | `null` |

---

## 9. Differences from the requirements document (v2.0)

| Requirements doc | Actual API | Reason |
|---|---|---|
| `/api/v1/auth/...` | `/apiV1/master-dashboard/auth/.../` | Existing backend URL convention |
| Flat error `{code, message, details, request_id}` | Envelope `{status, data, message, error:{code, errors}}` | Same envelope as all other Master Dashboard APIs |
| Error codes in `UPPER_CASE` | `lower_case` | Same as above |
| OTP request returns `request_id`, `expires_in`, `retry_after` | `data: null` | Core does not provide these |
| OTP verify takes `request_id` | Takes `contact` | Core has no request id |
| Password-reset verify takes `request_id` + `otp` | Takes `contact` + `otp` | Same |
| Refresh returns a new `refresh_token` | `refresh_token: null` | Core does not rotate refresh tokens |
| OTP purposes: login, registration, invitation, reset | Only `LOGIN` (reset has its own endpoints) | Registration and invitations are not built yet |
| `GET /auth/me` has `status` | No `status` | Core does not provide it |

---

## 10. Not available yet

- Registration and invitation acceptance
- Email-based login
- Facility switch endpoint (`facility-context`)
- Roles, groups, users and departments APIs

The machine-readable contract is in the backend repo: `docs/openapi.yaml` (tag `auth`), with example responses in `docs/examples/auth_*.json`.
