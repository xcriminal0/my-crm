# Portal Login + Dashboard — Design Spec

**Date:** 2026-06-18
**Project:** `Twenty/my-crm/` (a Twenty App extending the local CRM workspace)
**Status:** Draft for user review

## Context

The user wants a login/signup page followed by a dashboard, all inside the existing Twenty app. The app runs inside a Twenty CRM workspace — the user (a CRM workspace member) is already authenticated by the time the app renders. The "users" of the login/signup are **app-specific end users** (e.g. customers, portal users) — they are *not* CRM users.

All persistent app state lives in the Twenty workspace. The dashboard itself displays data fetched live from an external API whose endpoints the user will provide later. The visual design uses **Twenty's own design language** (colors, typography, `twenty-sdk/ui` primitives) — no custom branding.

The external API endpoints and the exact signup/dashboard fields are intentionally out of scope for this spec; they are placeholders here and will be filled in once the user provides them.

## Decisions captured during brainstorming

| Question | Answer |
| --- | --- |
| Who logs in? | App-only end users (not CRM users). |
| Where does dashboard data live? | Live from the external API; Twenty stores only the session. |
| Visual design? | Use Twenty's own design language (`twenty-sdk/ui`, Twenty colors, typography). |
| UI structure? | **A** — one fullscreen front component with internal React state, not multiple navigation items. |

## Architecture

### One entry point, three screens

The existing scaffold has one front component (`MainPage`) on a single 12×12 widget. This design **replaces it** with a stateful component that renders one of three screens:

- `Login` — email + password, "Sign up" link, submit
- `Signup` — name + email + password, submit
- `Dashboard` — user info, logout button, dashboard content (placeholder until endpoints are known)

Internal state machine:

```ts
type Screen = 'login' | 'signup' | 'dashboard';

// `appUserId` in this struct corresponds to the `appUserId` field on the
// `PortalSession` Twenty record. The CRM-user link is stored on the record
// itself (`crmUserId`); the front component does not need it in React state
// because it can read it back from the typed client when needed.
interface Session {
  appUserId: string;   // external API user id
  email: string;       // cached for display
  token: string;       // bearer token
  expiresAt: string;   // ISO-8601
}

const [screen, setScreen]   = useState<Screen>('login');
const [session, setSession] = useState<Session | null>(null);
const [loading, setLoading] = useState(true);
```

On mount, the component reads the active `PortalSession` (see Data model). If present and not expired, it sets `screen = 'dashboard'` and `session = ...`. Otherwise, `screen = 'login'`.

### The proxy: `authCall` logic function

The front component is sandboxed in a Web Worker with a Remote DOM — it **cannot** use `fetch` or any direct HTTP client. The Twenty SDK exposes a typed RPC bridge for invoking logic functions, and the SDK's `twenty-sdk` already pulls in `axios` (per its `package.json`).

A single logic function `authCall` is the only code that talks to the external API. It takes an `action` and a `payload`, calls the corresponding external endpoint, normalises the response, and returns it to the front component.

```ts
// src/logic-functions/auth-call.ts
type AuthAction = 'login' | 'signup' | 'logout' | 'me';
type AuthPayload = Record<string, unknown>;

interface AuthResult {
  ok: boolean;
  session?: {
    appUserId: string;
    email: string;
    token: string;
    expiresAt: string;
  };
  error?: { code: string; message: string };
}

export const handler = async (
  { action, payload }: { action: AuthAction; payload: AuthPayload },
): Promise<AuthResult> => {
  // Dispatch to external API. Endpoints TBD.
};
```

The external API base URL is held in an **app variable** (declared in `application-config.ts` as a variable; set in the workspace settings UI). Logic functions can read app variables from `process.env` or a typed env accessor — the exact mechanism is filled in once the SDK helper is confirmed.

> **Note for implementation:** the variable name and the env accessor will be verified when the endpoints are provided. This spec calls it `PORTAL_API_URL`.

### The session record

After a successful `login`/`signup`, the front component writes a `PortalSession` record to Twenty via the typed `CoreApiClient`. This is the only persistent state outside the external API.

On mount and after every login/logout, the component re-reads `PortalSession` (filter by current CRM user) so a page refresh keeps the user signed in.

### Logout

Calls `authCall('logout')` to invalidate the token server-side, then `deletePortalSession()` via the typed client, then sets `screen = 'login'`.

## Data model

### New custom object: `PortalSession`

| Field | Type | Notes |
| --- | --- | --- |
| `crmUserId` | `TEXT` | The Twenty CRM `user.id` of the workspace member using the app. One session per CRM user. |
| `appUserId` | `TEXT` | The app-side user ID returned by the external API. |
| `email` | `TEXT` | Cached for display in the dashboard. |
| `token` | `TEXT` | Bearer token from the external API. |
| `expiresAt` | `DATE_TIME` | When the session expires. |

A `PortalSession` record is created on successful login/signup and deleted on logout. There is at most one record per CRM user (we re-use or replace on re-login).

### Existing `PortalSession` index/navigation

A view of all `PortalSession` records is not user-facing — it is a technical object used purely to persist auth state. Per the project's `CLAUDE.md` pitfall list ("Creating an object without an index view associated. Unless this is a technical object…"), we will not create an index view. The default Twenty list view is sufficient or none if marked technical.

## UI screens (visual structure)

All three screens are designed to match Twenty's own design language — using the same spacing scale, neutral background, primary accent for CTAs, and `twenty-sdk/ui` primitives where they apply (`Avatar`, `Button`, `Input` once available; otherwise styled `<input>`/`<button>` matching the Twenty look).

### Login screen

```
┌────────────────────────────────────────┐
│            (white card, centered)      │
│                                        │
│            [Avatar: "My crm"]          │
│             Welcome back               │
│                                        │
│   Email                                │
│   ┌──────────────────────────────────┐ │
│   │ tim@apple.dev                    │ │
│   └──────────────────────────────────┘ │
│   Password                             │
│   ┌──────────────────────────────────┐ │
│   │ ••••••••                         │ │
│   └──────────────────────────────────┘ │
│                                        │
│   [   Sign in   ]                      │
│                                        │
│   Don't have an account? Sign up       │
└────────────────────────────────────────┘
```

### Signup screen

Identical layout, with three fields (Name, Email, Password), a "Sign up" button, and "Already have an account? Sign in" link.

### Dashboard screen

```
┌────────────────────────────────────────┐
│  [Avatar]   tim@apple.dev   [ Log out ]│
│                                        │
│  Welcome, tim@apple.dev                │
│                                        │
│  ─────────────────────────────────     │
│  Dashboard content (TBD)               │
│  Will be filled in once endpoints are  │
│  known. For now shows: a card listing  │
│  the fields of the active session.     │
└────────────────────────────────────────┘
```

A loading spinner is shown during the initial session query. Errors (network, invalid credentials, validation) render an inline red message above the form.

## Logic function detail

### `authCall` signature (final)

```ts
import { defineLogicFunction } from 'twenty-sdk/logic-function';
import { axios } from 'twenty-shared'; // or wherever the SDK re-exports axios
import { PORTAL_API_URL } from 'process.env'; // TBD

type AuthAction = 'login' | 'signup' | 'logout' | 'me';

export default defineLogicFunction({
  universalIdentifier: '<uuid>',          // generated via `yarn twenty dev:add logicFunction`
  name: 'authCall',
  description: 'Proxy to the external portal auth API',
  trigger: { type: 'manual' },
  handler: async ({ action, payload }: { action: AuthAction; payload: Record<string, unknown> }) => {
    // Endpoint map is filled in once the user provides endpoints.
    const endpoints: Record<AuthAction, string> = {
      login:  `${PORTAL_API_URL}/TODO-login`,
      signup: `${PORTAL_API_URL}/TODO-signup`,
      logout: `${PORTAL_API_URL}/TODO-logout`,
      me:     `${PORTAL_API_URL}/TODO-me`,
    };
    // POST/PATCH/DELETE per action. Return { ok, session?, error? }.
    return { ok: false, error: { code: 'NOT_CONFIGURED', message: 'Endpoints not provided yet' } };
  },
});
```

The exact endpoints, method, and request shape are **TODO** — to be filled in once the user provides the Swagger. The function will be re-tested after wiring.

## Role & permissions

`src/default-role.ts` currently has `canReadAllObjectRecords: true, canUpdateAllObjectRecords: true, canSoftDeleteAllObjectRecords: true, canDestroyAllObjectRecords: false`. This is the project default and works for our needs because the only custom object we add (`PortalSession`) is read/written by the app's own front component and logic function, both running under this role.

No changes are required to the role for this iteration. If we later narrow the role, the front component's `CoreApiClient` calls on `PortalSession` will need to be allowed explicitly.

## Error handling

| Case | Behaviour |
| --- | --- |
| Network error on `authCall` | Front component shows inline red "Network error — try again" above the form. No state change. |
| `authCall` returns `{ ok: false, error: { code: 'INVALID_CREDENTIALS' } }` | Inline red "Invalid email or password" on the login form. |
| `authCall` returns `{ ok: false, error: { code: 'EMAIL_TAKEN' } }` (signup) | Inline red "An account with that email already exists." |
| Session expired on next mount | Treat as logged out, set `screen = 'login'`, delete the stale `PortalSession` record. |
| `PortalSession` write fails | Show a "Could not save session, please retry" message; remain on the same screen. |
| External API returns malformed JSON | `authCall` catches and returns `{ ok: false, error: { code: 'BAD_RESPONSE' } }`. Front component shows a generic "Something went wrong" message. |

## Testing approach

The existing integration test in `src/__tests__/schema.integration-test.ts` boots a live Twenty server, syncs the app, and exercises a `CoreApiClient` round-trip on a standard object. We extend it with:

1. **Schema check:** after sync, query `findManyObjects` (or `findManyPortalSessions`) and confirm the `PortalSession` object exists in the workspace.
2. **CRUD round-trip on `PortalSession`:** create a session record via the typed client, read it back, update its `email`, then destroy it. Confirms the role allows writes.
3. **Logic function invocation:** call `authCall({ action: 'login', payload: {...} })` with a mock external API (or skip the assertion gracefully if the endpoints are not yet configured — returns `NOT_CONFIGURED`).

The test stays in `src/__tests__/*.integration-test.ts` so it runs as part of `yarn test`.

## Files added/changed

| File | Change |
| --- | --- |
| `src/objects/portal-session.ts` | **NEW** — `defineObject` for `PortalSession` with the 5 fields above. |
| `src/logic-functions/auth-call.ts` | **NEW** — `defineLogicFunction` proxy. |
| `src/front-components/main-page.tsx` | **REPLACE** — stateful component with three screens. |
| `src/constants/universal-identifiers.ts` | **EDIT** — add UUIDs for the new object and the new logic function. |
| `src/default-role.ts` | **UNCHANGED** — current permissions suffice. |
| `src/application-config.ts` | **EDIT** — register `PORTAL_API_URL` as an app variable. |
| `src/__tests__/schema.integration-test.ts` | **EDIT** — add the two new test cases. |

## Out of scope (filled in later)

- Exact external API endpoints and request/response shapes — to be added when the user provides the Swagger.
- Dashboard content beyond the placeholder card — same.
- Password reset / email verification flows — same.
- "Remember me" / refresh-token rotation — same.
- Signup with OAuth / social providers — same.
- Multi-factor authentication — same.

## Risk and mitigations

- **Risk:** the front component's Web Worker sandbox may restrict which SDK APIs the logic-function RPC can call. **Mitigation:** the SDK's `defineLogicFunction` is the supported bridge; the integration test will catch a misconfiguration immediately.
- **Risk:** the `CoreApiClient`'s `findMany`/`create`/`update`/`destroy` calls on a custom object rely on the workspace's metadata having the object registered — which the SDK's `yarn twenty dev` flow handles, but only after the object entity is declared. **Mitigation:** the integration test asserts the object exists before exercising CRUD.
- **Risk:** Twenty `PortalSession` records outlive the external API's session, leaving a stale record. **Mitigation:** on mount, the front component treats any expired `expiresAt` as "no session" and deletes the record.
- **Risk:** the `path.join` Windows patch we applied to the SDK may need re-application after a future SDK upgrade. **Mitigation:** the `patches/twenty-sdk+2.14.0.patch` is already in source control and `postinstall` re-applies it.

## Pending user input

The following items are intentionally deferred until the user provides the external API spec (the Swagger at `https://72.61.179.20/docs`):

- Exact external API endpoints for `login`, `signup`, `logout`, `me` — and the request/response shapes.
- Confirm the variable name `PORTAL_API_URL` matches the convention they want.
- Confirm the signup payload (name, email, password — or other fields the external API expects).
- Whether signup is self-serve or invite-only (default for v1: self-serve).
- Whether a "forgot password" link is needed on the login screen (default for v1: skip).

When these are provided, only `src/logic-functions/auth-call.ts` and `src/front-components/main-page.tsx` will need targeted edits — the rest of the design is final.
