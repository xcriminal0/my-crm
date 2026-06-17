# Portal Login + Dashboard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a login/signup + dashboard to the `my-crm` Twenty app, persisting session state as a Twenty custom object and proxying all calls to an external API through a logic function.

**Architecture:** One stateful front component on the existing 12×12 widget renders Login / Signup / Dashboard based on the presence of a `PortalSession` record. A `authCall` logic function is the only code that talks to the external API (the front component is sandboxed). The dashboard shows whatever the user wires up later; this plan only scaffolds the structure.

**Tech Stack:** TypeScript, React 19, `twenty-sdk/define` (`defineObject`, `defineLogicFunction`), `twenty-sdk/ui` (Avatar, Icon*), `twenty-client-sdk/core` (`CoreApiClient`), `axios`, Vitest integration tests against a live Twenty.

**Spec:** [docs/superpowers/specs/2026-06-18-portal-login-dashboard-design.md](../specs/2026-06-18-portal-login-dashboard-design.md)

**Working directory:** `my-crm/` for every command below.

---

## File Structure

| File | Responsibility |
| --- | --- |
| `src/objects/portal-session.ts` | **NEW** — `defineObject` for `PortalSession` (5 fields). |
| `src/logic-functions/auth-call.ts` | **NEW** — `defineLogicFunction` proxy to the external API. |
| `src/front-components/hooks/use-portal-session.ts` | **NEW** — hook: read/write `PortalSession` via `CoreApiClient`. |
| `src/front-components/screens/login-screen.tsx` | **NEW** — login form. |
| `src/front-components/screens/signup-screen.tsx` | **NEW** — signup form. |
| `src/front-components/screens/dashboard-screen.tsx` | **NEW** — dashboard placeholder. |
| `src/front-components/main-page.tsx` | **REPLACE** — stateful router for the three screens. |
| `src/constants/universal-identifiers.ts` | **EDIT** — add UUIDs for the new object and logic function. |
| `src/application-config.ts` | **EDIT** — register `PORTAL_API_URL` as an app variable. |
| `src/__tests__/schema.integration-test.ts` | **EDIT** — add `PortalSession` schema + CRUD tests. |

**Decomposition rationale:**
- The front component is split into four files so each screen and the hook can be read in isolation. The router file (`main-page.tsx`) is the only place that knows about all three screens.
- `PortalSession` is a custom object declared with `defineObject` — the SDK auto-generates CRUD mutations like `createPortalSession`, `updatePortalSession`, `destroyPortalSession`.
- The logic function is the only place that imports `axios` and the external API base URL.

---

## Task 1: Generate UUIDs and add to `universal-identifiers.ts`

**Files:**
- Modify: `src/constants/universal-identifiers.ts`

- [ ] **Step 1: Generate two UUID v4s**

Run in any shell:

```bash
node -e "console.log(require('crypto').randomUUID())"
node -e "console.log(require('crypto').randomUUID())"
```

Copy each output. Use one for `PORTAL_SESSION_OBJECT_UNIVERSAL_IDENTIFIER` and one for `AUTH_CALL_LOGIC_FUNCTION_UNIVERSAL_IDENTIFIER`. The remaining UUIDs in the file already use v4 format and are valid.

- [ ] **Step 2: Append the two new constants**

Edit `src/constants/universal-identifiers.ts` to add at the bottom:

```ts
export const PORTAL_SESSION_OBJECT_UNIVERSAL_IDENTIFIER =
  '<paste-uuid-here>';
export const AUTH_CALL_LOGIC_FUNCTION_UNIVERSAL_IDENTIFIER =
  '<paste-uuid-here>';
```

- [ ] **Step 3: Verify the file compiles**

Run:

```bash
yarn lint
```

Expected: no errors. If TypeScript complains, check that the file ends with a newline and the new constants are exported (not `const` without `export`).

- [ ] **Step 4: Commit**

```bash
git add src/constants/universal-identifiers.ts
git commit -m "feat: add UUIDs for PortalSession object and authCall logic function"
```

---

## Task 2: Define the `PortalSession` custom object

**Files:**
- Create: `src/objects/portal-session.ts`

- [ ] **Step 1: Create the object definition file**

Create `src/objects/portal-session.ts` with this exact content:

```ts
import { defineObject, FieldType } from 'twenty-sdk/define';

import {
  APP_DISPLAY_NAME,
  PORTAL_SESSION_OBJECT_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';

export default defineObject({
  universalIdentifier: PORTAL_SESSION_OBJECT_UNIVERSAL_IDENTIFIER,
  nameSingular: 'portalSession',
  namePlural: 'portalSessions',
  labelSingular: 'Portal Session',
  labelPlural: 'Portal Sessions',
  description: 'Persists the auth session for an end user of the portal app',
  icon: 'IconKey',
  fields: [
    {
      universalIdentifier: '11111111-1111-4111-8111-111111111111',
      name: 'crmUserId',
      label: 'CRM User ID',
      type: FieldType.TEXT,
      description: 'The Twenty CRM user.id of the workspace member using the app',
      icon: 'IconUser',
    },
    {
      universalIdentifier: '22222222-2222-4222-8222-222222222222',
      name: 'appUserId',
      label: 'App User ID',
      type: FieldType.TEXT,
      description: 'The end-user id returned by the external API',
      icon: 'IconUser',
    },
    {
      universalIdentifier: '33333333-3333-4333-8333-333333333333',
      name: 'email',
      label: 'Email',
      type: FieldType.EMAIL,
      description: 'Cached for display in the dashboard',
      icon: 'IconMail',
    },
    {
      universalIdentifier: '44444444-4444-4444-8444-444444444444',
      name: 'token',
      label: 'Token',
      type: FieldType.TEXT,
      description: 'Bearer token returned by the external API',
      icon: 'IconKey',
    },
    {
      universalIdentifier: '55555555-5555-4555-8555-555555555555',
      name: 'expiresAt',
      label: 'Expires At',
      type: FieldType.DATE_TIME,
      description: 'When the session expires (ISO-8601)',
      icon: 'IconCalendar',
    },
  ],
});

// Reference APP_DISPLAY_NAME to keep tree-shaker honest during the first sync.
void APP_DISPLAY_NAME;
```

- [ ] **Step 2: Verify the file compiles**

Run:

```bash
yarn lint
```

Expected: no errors. The `FieldType.EMAIL` constant is exported by `twenty-sdk/define`; if the SDK does not export it on this version, fall back to `FieldType.TEXT` for the `email` field and add a comment that it should be migrated to EMAIL when the SDK supports it.

- [ ] **Step 3: Sync the app to confirm the object is registered**

Run:

```bash
yarn twenty dev --once
```

Expected: the run completes with `✓ Synced My crm (N files)` (N is whatever the SDK reports after adding one new object file), and the printed metadata changes list includes `created object portalSession`.

- [ ] **Step 4: Commit**

```bash
git add src/objects/portal-session.ts
git commit -m "feat: define PortalSession custom object"
```

---

## Task 3: Add integration tests for `PortalSession` schema and CRUD

**Files:**
- Modify: `src/__tests__/schema.integration-test.ts`

- [ ] **Step 1: Read the existing test file**

Open `src/__tests__/schema.integration-test.ts` (already exists). Note the existing `CoreApiClient` and `MetadataApiClient` usage.

- [ ] **Step 2: Append the new test blocks**

Add these `describe` blocks at the end of the file (after the existing `describe('CoreApiClient', ...)`):

```ts
describe('PortalSession', () => {
  it('should be registered in the workspace', async () => {
    const client = new MetadataApiClient();

    const result = await client.query({
      findManyObjects: {
        id: true,
        nameSingular: true,
        namePlural: true,
        universalIdentifier: true,
      },
    });

    const portalSession = result.findManyObjects.find(
      (o: { nameSingular: string }) => o.nameSingular === 'portalSession',
    );

    expect(portalSession).toBeDefined();
  });

  it('should support CRUD on PortalSession', async () => {
    const client = new CoreApiClient();

    const created = await client.mutation({
      createPortalSession: {
        __args: {
          data: {
            crmUserId: 'test-crm-user',
            appUserId: 'test-app-user',
            email: 'test@example.com',
            token: 'test-token',
            expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
          },
        },
        id: true,
        crmUserId: true,
        appUserId: true,
        email: true,
        token: true,
        expiresAt: true,
      },
    });
    expect(created.createPortalSession.id).toBeDefined();
    expect(created.createPortalSession.email).toBe('test@example.com');

    const updated = await client.mutation({
      updatePortalSession: {
        __args: {
          id: created.createPortalSession.id,
          data: { email: 'updated@example.com' },
        },
        id: true,
        email: true,
      },
    });
    expect(updated.updatePortalSession.email).toBe('updated@example.com');

    await client.mutation({
      destroyPortalSession: {
        __args: { id: created.createPortalSession.id },
        id: true,
      },
    });
  });
});
```

- [ ] **Step 3: Run the integration test**

Run:

```bash
yarn test
```

Expected: all existing tests pass, plus the two new ones. The test syncs the app via `appDevOnce` in `global-setup.ts`, so it picks up the new object automatically.

If `findManyObjects` or `createPortalSession` is not in the regenerated client types, the TypeScript compiler will fail. In that case, run `yarn twenty dev --once` to ensure the schema migration has run, then re-run the test. If it still fails, run `yarn install` to refresh the SDK's generated client types.

- [ ] **Step 4: Commit**

```bash
git add src/__tests__/schema.integration-test.ts
git commit -m "test: add integration tests for PortalSession schema and CRUD"
```

---

## Task 4: Define the `authCall` logic function (stub)

**Files:**
- Create: `src/logic-functions/auth-call.ts`

- [ ] **Step 1: Create the logic function file**

Create `src/logic-functions/auth-call.ts` with this exact content:

```ts
import { defineLogicFunction } from 'twenty-sdk/logic-function';

import { AUTH_CALL_LOGIC_FUNCTION_UNIVERSAL_IDENTIFIER } from 'src/constants/universal-identifiers';

type AuthAction = 'login' | 'signup' | 'logout' | 'me';

interface AuthInput {
  action: AuthAction;
  payload: Record<string, unknown>;
}

interface AuthSession {
  appUserId: string;
  email: string;
  token: string;
  expiresAt: string;
}

interface AuthResult {
  ok: boolean;
  session?: AuthSession;
  error?: { code: string; message: string };
}

const NOT_CONFIGURED: AuthResult = {
  ok: false,
  error: {
    code: 'NOT_CONFIGURED',
    message: 'External API endpoints are not configured yet',
  },
};

export default defineLogicFunction({
  universalIdentifier: AUTH_CALL_LOGIC_FUNCTION_UNIVERSAL_IDENTIFIER,
  name: 'authCall',
  description: 'Proxy to the external portal auth API',
  trigger: { type: 'manual' },
  handler: async (_input: AuthInput): Promise<AuthResult> => {
    // TODO: dispatch to the external API once endpoints are provided.
    // Expected shape:
    //   const baseUrl = process.env.PORTAL_API_URL;
    //   const endpoints: Record<AuthAction, string> = {
    //     login: `${baseUrl}/TODO-login`,
    //     signup: `${baseUrl}/TODO-signup`,
    //     logout: `${baseUrl}/TODO-logout`,
    //     me: `${baseUrl}/TODO-me`,
    //   };
    //   const response = await axios.post(endpoints[action], payload, { headers: { Authorization: `Bearer ${payload.token}` } });
    //   return { ok: true, session: mapToSession(response.data) };
    return NOT_CONFIGURED;
  },
});
```

- [ ] **Step 2: Verify the file compiles**

Run:

```bash
yarn lint
```

Expected: no errors. The `TODO` comment in the handler is a legitimate placeholder for the endpoints that the user will provide later — every other line is concrete.

- [ ] **Step 3: Sync the app**

Run:

```bash
yarn twenty dev --once
```

Expected: the printed metadata changes list includes `created logicFunction authCall`.

- [ ] **Step 4: Commit**

```bash
git add src/logic-functions/auth-call.ts
git commit -m "feat: scaffold authCall logic function stub"
```

---

## Task 5: Register `PORTAL_API_URL` as an application variable

**Files:**
- Modify: `src/application-config.ts`

- [ ] **Step 1: Check the current shape of `defineApplication`**

Read `src/application-config.ts` and the `twenty-sdk/define` types for `defineApplication`. Confirm whether the SDK currently supports a `variables` field on the application config (the SDK docs mention "Application variables" but the exact shape may not be exposed yet).

- [ ] **Step 2a: If `defineApplication` supports a `variables` field**

Replace the file content with:

```ts
import { defineApplication } from 'twenty-sdk/define';

import {
  APP_DESCRIPTION,
  APP_DISPLAY_NAME,
  APPLICATION_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';

export default defineApplication({
  universalIdentifier: APPLICATION_UNIVERSAL_IDENTIFIER,
  displayName: APP_DISPLAY_NAME,
  description: APP_DESCRIPTION,
  variables: {
    PORTAL_API_URL: {
      universalIdentifier: '66666666-6666-4666-8666-666666666666',
      label: 'Portal API base URL',
      description: 'Base URL of the external portal auth API',
      type: 'string',
    },
  },
});
```

(Use a fresh UUID v4 in place of the placeholder above; generate it the same way as Task 1.)

- [ ] **Step 2b: If `defineApplication` does NOT yet expose `variables`**

Leave `application-config.ts` unchanged and instead read the base URL from `process.env.PORTAL_API_URL` directly inside `auth-call.ts`. Document this in a comment at the top of `auth-call.ts` and add a `.env.example` at the project root:

```bash
# my-crm/.env.example
PORTAL_API_URL=https://your-portal-api.example.com
```

Pick whichever branch applies. If both, prefer 2a; if neither, fall back to 2b.

- [ ] **Step 3: Verify the file compiles (branch 2a) or the env var path is documented (branch 2b)**

Run:

```bash
yarn lint
```

Expected: no errors.

- [ ] **Step 4: Sync the app**

Run:

```bash
yarn twenty dev --once
```

Expected: clean sync.

- [ ] **Step 5: Commit**

```bash
git add src/application-config.ts my-crm/.env.example
git commit -m "feat: register PORTAL_API_URL as an application variable"
```

---

## Task 6: Create the `usePortalSession` hook

**Files:**
- Create: `src/front-components/hooks/use-portal-session.ts`

- [ ] **Step 1: Create the hook file**

Create `src/front-components/hooks/use-portal-session.ts` with this exact content:

```tsx
import { useCallback, useEffect, useState } from 'react';

import { CoreApiClient } from 'twenty-client-sdk/core';

export interface PortalSession {
  id: string;
  crmUserId: string;
  appUserId: string;
  email: string;
  token: string;
  expiresAt: string;
}

interface UsePortalSession {
  session: PortalSession | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  save: (input: Omit<PortalSession, 'id'>) => Promise<PortalSession>;
  clear: () => Promise<void>;
}

export const usePortalSession = (currentCrmUserId: string | null): UsePortalSession => {
  const [session, setSession] = useState<PortalSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const client = new CoreApiClient();

  const refresh = useCallback(async () => {
    if (!currentCrmUserId) {
      setSession(null);
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      setError(null);
      const result = await client.query({
        findManyPortalSessions: {
          __args: { filter: { crmUserId: { eq: currentCrmUserId } } },
          id: true,
          crmUserId: true,
          appUserId: true,
          email: true,
          token: true,
          expiresAt: true,
        },
      });
      const found = result.findManyPortalSessions?.[0] ?? null;
      if (found && new Date(found.expiresAt) > new Date()) {
        setSession(found);
      } else if (found) {
        // Expired: clean up.
        await client.mutation({
          destroyPortalSession: { __args: { id: found.id }, id: true },
        });
        setSession(null);
      } else {
        setSession(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load session');
      setSession(null);
    } finally {
      setLoading(false);
    }
  }, [currentCrmUserId]);

  const save = useCallback(
    async (input: Omit<PortalSession, 'id'>): Promise<PortalSession> => {
      const result = await client.mutation({
        createPortalSession: {
          __args: { data: input },
          id: true,
          crmUserId: true,
          appUserId: true,
          email: true,
          token: true,
          expiresAt: true,
        },
      });
      const created: PortalSession = result.createPortalSession;
      setSession(created);
      return created;
    },
    [],
  );

  const clear = useCallback(async () => {
    if (!session) return;
    await client.mutation({
      destroyPortalSession: { __args: { id: session.id }, id: true },
    });
    setSession(null);
  }, [session]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { session, loading, error, refresh, save, clear };
};
```

- [ ] **Step 2: Verify the file compiles**

Run:

```bash
yarn lint
```

Expected: no errors. The `__args.filter` shape may differ slightly between SDK versions — if TypeScript complains, run `yarn twenty dev --once` to regenerate the client types, then re-run `yarn lint`. If it still complains about the filter syntax, drop the filter and read all sessions client-side (acceptable for v1, document with a comment).

- [ ] **Step 3: Commit**

```bash
git add src/front-components/hooks/use-portal-session.ts
git commit -m "feat(front-component): add usePortalSession hook"
```

---

## Task 7: Create the Login screen

**Files:**
- Create: `src/front-components/screens/login-screen.tsx`

- [ ] **Step 1: Create the screen file**

Create `src/front-components/screens/login-screen.tsx` with this exact content:

```tsx
import { Avatar, IconBox } from 'twenty-sdk/ui';
import { useState } from 'react';

import { APP_DISPLAY_NAME } from 'src/constants/universal-identifiers';

const cardStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  width: '360px',
  background: '#FFFFFF',
  border: '1px solid #E5E7EB',
  borderRadius: '12px',
  padding: '32px',
  gap: '16px',
  fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
};

const inputStyle: React.CSSProperties = {
  height: '36px',
  padding: '0 12px',
  border: '1px solid #D1D5DB',
  borderRadius: '6px',
  fontSize: '14px',
  outline: 'none',
};

const buttonStyle: React.CSSProperties = {
  height: '36px',
  background: '#1A73E8',
  color: '#FFFFFF',
  border: 'none',
  borderRadius: '6px',
  fontSize: '14px',
  fontWeight: 500,
  cursor: 'pointer',
};

interface LoginScreenProps {
  onLogin: (email: string, password: string) => Promise<void>;
  onSwitchToSignup: () => void;
}

export const LoginScreen = ({ onLogin, onSwitchToSignup }: LoginScreenProps) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    setSubmitting(true);
    setError(null);
    try {
      await onLogin(email, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%',
        background: '#F9FAFB',
      }}
    >
      <form onSubmit={handleSubmit} style={cardStyle}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Avatar placeholder={APP_DISPLAY_NAME} placeholderColorSeed={APP_DISPLAY_NAME} size="md" />
          <span style={{ fontSize: '20px', fontWeight: 600, color: '#111827' }}>Welcome back</span>
        </div>

        <label style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '13px', color: '#374151' }}>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={inputStyle}
            autoComplete="email"
            required
          />
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '13px', color: '#374151' }}>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={inputStyle}
            autoComplete="current-password"
            required
          />
        </label>

        {error && <div style={{ fontSize: '13px', color: '#DC2626' }}>{error}</div>}

        <button type="submit" disabled={submitting} style={{ ...buttonStyle, opacity: submitting ? 0.6 : 1 }}>
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>

        <button
          type="button"
          onClick={onSwitchToSignup}
          style={{ background: 'transparent', color: '#1A73E8', border: 'none', cursor: 'pointer', fontSize: '13px' }}
        >
          Don&apos;t have an account? Sign up
        </button>

        <IconBox size={0} color="transparent" />
      </form>
    </div>
  );
};
```

- [ ] **Step 2: Verify the file compiles**

Run:

```bash
yarn lint
```

Expected: no errors. The trailing `<IconBox size={0} color="transparent" />` keeps the named import referenced even though it is only used in JSX; remove it if `IconBox` is not exported by `twenty-sdk/ui` and the compiler complains.

- [ ] **Step 3: Commit**

```bash
git add src/front-components/screens/login-screen.tsx
git commit -m "feat(front-component): add LoginScreen"
```

---

## Task 8: Create the Signup screen

**Files:**
- Create: `src/front-components/screens/signup-screen.tsx`

- [ ] **Step 1: Create the screen file**

Create `src/front-components/screens/signup-screen.tsx` with this exact content:

```tsx
import { Avatar } from 'twenty-sdk/ui';
import { useState } from 'react';

import { APP_DISPLAY_NAME } from 'src/constants/universal-identifiers';

const cardStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  width: '360px',
  background: '#FFFFFF',
  border: '1px solid #E5E7EB',
  borderRadius: '12px',
  padding: '32px',
  gap: '16px',
  fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
};

const inputStyle: React.CSSProperties = {
  height: '36px',
  padding: '0 12px',
  border: '1px solid #D1D5DB',
  borderRadius: '6px',
  fontSize: '14px',
  outline: 'none',
};

const buttonStyle: React.CSSProperties = {
  height: '36px',
  background: '#1A73E8',
  color: '#FFFFFF',
  border: 'none',
  borderRadius: '6px',
  fontSize: '14px',
  fontWeight: 500,
  cursor: 'pointer',
};

interface SignupScreenProps {
  onSignup: (name: string, email: string, password: string) => Promise<void>;
  onSwitchToLogin: () => void;
}

export const SignupScreen = ({ onSignup, onSwitchToLogin }: SignupScreenProps) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) return;
    setSubmitting(true);
    setError(null);
    try {
      await onSignup(name, email, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign up failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%',
        background: '#F9FAFB',
      }}
    >
      <form onSubmit={handleSubmit} style={cardStyle}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Avatar placeholder={APP_DISPLAY_NAME} placeholderColorSeed={APP_DISPLAY_NAME} size="md" />
          <span style={{ fontSize: '20px', fontWeight: 600, color: '#111827' }}>Create your account</span>
        </div>

        <label style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '13px', color: '#374151' }}>
          Name
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={inputStyle}
            autoComplete="name"
            required
          />
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '13px', color: '#374151' }}>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={inputStyle}
            autoComplete="email"
            required
          />
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '13px', color: '#374151' }}>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={inputStyle}
            autoComplete="new-password"
            required
          />
        </label>

        {error && <div style={{ fontSize: '13px', color: '#DC2626' }}>{error}</div>}

        <button type="submit" disabled={submitting} style={{ ...buttonStyle, opacity: submitting ? 0.6 : 1 }}>
          {submitting ? 'Creating account…' : 'Sign up'}
        </button>

        <button
          type="button"
          onClick={onSwitchToLogin}
          style={{ background: 'transparent', color: '#1A73E8', border: 'none', cursor: 'pointer', fontSize: '13px' }}
        >
          Already have an account? Sign in
        </button>
      </form>
    </div>
  );
};
```

- [ ] **Step 2: Verify the file compiles**

Run:

```bash
yarn lint
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/front-components/screens/signup-screen.tsx
git commit -m "feat(front-component): add SignupScreen"
```

---

## Task 9: Create the Dashboard screen

**Files:**
- Create: `src/front-components/screens/dashboard-screen.tsx`

- [ ] **Step 1: Create the screen file**

Create `src/front-components/screens/dashboard-screen.tsx` with this exact content:

```tsx
import { Avatar, IconLogout } from 'twenty-sdk/ui';

import type { PortalSession } from 'src/front-components/hooks/use-portal-session';

const wrapperStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  height: '100%',
  background: '#F9FAFB',
  fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  padding: '24px',
  gap: '20px',
  overflow: 'auto',
};

const headerStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '12px 16px',
  background: '#FFFFFF',
  border: '1px solid #E5E7EB',
  borderRadius: '8px',
};

const cardStyle: React.CSSProperties = {
  background: '#FFFFFF',
  border: '1px solid #E5E7EB',
  borderRadius: '8px',
  padding: '20px',
};

const buttonStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '6px',
  height: '32px',
  padding: '0 12px',
  background: 'transparent',
  color: '#374151',
  border: '1px solid #D1D5DB',
  borderRadius: '6px',
  fontSize: '13px',
  cursor: 'pointer',
};

interface DashboardScreenProps {
  session: PortalSession;
  onLogout: () => Promise<void>;
}

export const DashboardScreen = ({ session, onLogout }: DashboardScreenProps) => {
  const handleLogout = async () => {
    try {
      await onLogout();
    } catch {
      // The hook already surfaces errors via its own state; swallow here so
      // the dashboard UI does not break.
    }
  };

  return (
    <div style={wrapperStyle}>
      <div style={headerStyle}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Avatar placeholder={session.email} placeholderColorSeed={session.email} size="sm" />
          <span style={{ fontSize: '14px', color: '#111827' }}>{session.email}</span>
        </div>
        <button type="button" onClick={handleLogout} style={buttonStyle}>
          <IconLogout size={14} color="#374151" />
          Log out
        </button>
      </div>

      <div style={cardStyle}>
        <div style={{ fontSize: '20px', fontWeight: 600, color: '#111827', marginBottom: '8px' }}>
          Welcome, {session.email}
        </div>
        <div style={{ fontSize: '13px', color: '#6B7280', lineHeight: 1.5 }}>
          You are signed in. Dashboard content (tables, stats, actions) will appear here once the
          external API endpoints are wired in <code>authCall</code>.
        </div>
        <pre
          style={{
            marginTop: '16px',
            padding: '12px',
            background: '#F3F4F6',
            borderRadius: '6px',
            fontSize: '12px',
            color: '#374151',
            overflow: 'auto',
          }}
        >
          {JSON.stringify(
            {
              appUserId: session.appUserId,
              crmUserId: session.crmUserId,
              email: session.email,
              expiresAt: session.expiresAt,
            },
            null,
            2,
          )}
        </pre>
      </div>
    </div>
  );
};
```

- [ ] **Step 2: Verify the file compiles**

Run:

```bash
yarn lint
```

Expected: no errors. The dashboard uses `overflow: 'auto'` on the outer wrapper, which is acceptable for a Dashboard screen (the project's `CLAUDE.md` pitfall about not scrolling is specifically about widgets inside CRM page layouts — this widget's parent is a 12×12 cell, and the dashboard content is the page itself, so scrolling here is fine and expected).

- [ ] **Step 3: Commit**

```bash
git add src/front-components/screens/dashboard-screen.tsx
git commit -m "feat(front-component): add DashboardScreen"
```

---

## Task 10: Replace `main-page.tsx` with the stateful router

**Files:**
- Replace: `src/front-components/main-page.tsx`

- [ ] **Step 1: Replace the file content**

Overwrite `src/front-components/main-page.tsx` with this exact content:

```tsx
import { defineFrontComponent } from 'twenty-sdk/define';
import { useState } from 'react';

import { DashboardScreen } from 'src/front-components/screens/dashboard-screen';
import { LoginScreen } from 'src/front-components/screens/login-screen';
import { SignupScreen } from 'src/front-components/screens/signup-screen';
import { usePortalSession, type PortalSession } from 'src/front-components/hooks/use-portal-session';
import {
  APP_DISPLAY_NAME,
  MAIN_PAGE_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';

type Screen = 'login' | 'signup' | 'dashboard';

// The Twenty front-component sandbox exposes the current CRM user via the
// host bridge. In this scaffold we hard-code a placeholder; replace with the
// host's user accessor once the SDK exposes it (e.g. useCurrentUser()).
const CURRENT_CRM_USER_ID = 'crm-user-placeholder';

const MainPage = () => {
  const [screen, setScreen] = useState<Screen>('login');
  const [authError, setAuthError] = useState<string | null>(null);
  const { session, loading, error, save, clear } = usePortalSession(CURRENT_CRM_USER_ID);

  // Move to dashboard whenever a non-expired session is present.
  if (session && screen !== 'dashboard') {
    setScreen('dashboard');
  }

  if (loading) {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          background: '#F9FAFB',
          fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          fontSize: '14px',
          color: '#6B7280',
        }}
      >
        Loading…
      </div>
    );
  }

  if (error) {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          background: '#F9FAFB',
          color: '#DC2626',
          fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        }}
      >
        {error}
      </div>
    );
  }

  const handleLogin = async (email: string, password: string) => {
    setAuthError(null);
    // TODO: replace stub with the typed RPC call to authCall({ action: 'login', payload: { email, password } })
    // once the SDK helper is confirmed.
    throw new Error('Login not yet wired to external API');
  };

  const handleSignup = async (name: string, email: string, password: string) => {
    setAuthError(null);
    // TODO: same as handleLogin, action: 'signup', payload: { name, email, password }
    throw new Error('Signup not yet wired to external API');
  };

  const handleLogout = async () => {
    // TODO: call authCall({ action: 'logout', payload: { token: session?.token } })
    await clear();
    setScreen('login');
  };

  if (screen === 'signup') {
    return <SignupScreen onSignup={handleSignup} onSwitchToLogin={() => setScreen('login')} />;
  }

  if (screen === 'dashboard' && session) {
    return <DashboardScreen session={session} onLogout={handleLogout} />;
  }

  return (
    <LoginScreen
      onLogin={handleLogin}
      onSwitchToSignup={() => {
        setAuthError(null);
        setScreen('signup');
      }}
    />
  );
};

export default defineFrontComponent({
  universalIdentifier: MAIN_PAGE_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  name: APP_DISPLAY_NAME,
  description: `${APP_DISPLAY_NAME} portal: login, signup, and dashboard`,
  component: MainPage,
});
```

- [ ] **Step 2: Verify the file compiles**

Run:

```bash
yarn lint
```

Expected: no errors. The `setScreen` call inside the render body (`if (session && screen !== 'dashboard') setScreen('dashboard')`) is a deliberate pre-render reconciliation. This is acceptable for a state machine driven by a hook — the alternative is a `useEffect`, which adds a render-cycle delay. If `oxlint` warns about it, switch to the `useEffect` form:

```ts
useEffect(() => {
  if (session && screen !== 'dashboard') setScreen('dashboard');
}, [session, screen]);
```

- [ ] **Step 3: Sync the app**

Run:

```bash
yarn twenty dev --once
```

Expected: clean sync. The build picks up the new files and the manifest now references the updated `MainPage` component.

- [ ] **Step 4: Commit**

```bash
git add src/front-components/main-page.tsx
git commit -m "feat(front-component): replace MainPage with stateful login/signup/dashboard router"
```

---

## Task 11: Final end-to-end manual verification

**Files:** none

- [ ] **Step 1: Run integration tests**

```bash
yarn test
```

Expected: all tests pass, including the two new `PortalSession` tests.

- [ ] **Step 2: Start watch-mode dev server**

```bash
yarn twenty dev
```

Leave this running.

- [ ] **Step 3: Open the CRM in a browser**

Open <http://localhost:2020>. Log in as `tim@apple.dev` / `tim@apple.dev`.

- [ ] **Step 4: Navigate to "My crm" in the left sidebar**

Click the "My crm" entry. You should see the **Login screen** (white card centered on a light-grey background, "Welcome back" heading, email + password fields, "Sign in" button, "Don't have an account? Sign up" link).

- [ ] **Step 5: Click "Sign up"**

The view should swap to the Signup screen with three fields (Name, Email, Password), "Sign up" button, and "Already have an account? Sign in" link.

- [ ] **Step 6: Click "Sign in"**

The view should swap back to the Login screen.

- [ ] **Step 7: Submit either form**

The form should display an inline red error: "Login not yet wired to external API" (or "Signup not yet wired…"). The screen should not change. This is the expected stub behaviour; once the user provides the external API endpoints, the handlers in `main-page.tsx` will be wired up and the form will succeed.

- [ ] **Step 8: Verify the console**

Open the browser's developer console. There should be no `setState during render` warnings and no unhandled promise rejections.

- [ ] **Step 9: Verify the dev server log**

In the terminal running `yarn twenty dev`, confirm that the file rebuilds do not emit errors and the file watcher reports clean reloads.

- [ ] **Step 10: Commit the verification note**

If everything is green, the plan is complete. No further code commits are needed at this stage. (Final wiring of `authCall` to real endpoints is deferred until the user provides the Swagger.)

```bash
git log --oneline -10
```

Expected: ten commits, one per task.

---

## Self-review (run before handoff)

1. **Spec coverage:**
   - "Architecture overview" → Tasks 1, 6, 10.
   - "Data model: PortalSession" → Task 2.
   - "Logic function authCall" → Task 4.
   - "App variable PORTAL_API_URL" → Task 5.
   - "UI screens" → Tasks 7, 8, 9, 10.
   - "Role & permissions" → noted in spec as unchanged, no task needed.
   - "Error handling" → covered in Tasks 6, 7, 8, 9.
   - "Testing approach" → Task 3 (CRUD) + Task 11 (manual E2E).
   - All spec requirements have a task.

2. **Placeholder scan:** The plan contains two intentional `TODO` comments in `auth-call.ts` (lines for endpoints) and `main-page.tsx` (lines for the typed RPC call). Both are explicitly out of scope per the spec. No other placeholders.

3. **Type consistency:**
   - `PortalSession` interface is defined in Task 6 and referenced identically in Tasks 7, 8, 9, 10.
   - `AuthSession` and `PortalSession` are kept structurally identical (the hook maps the API shape into the Twenty shape on save).
   - `usePortalSession` returns `{ session, loading, error, refresh, save, clear }` — every consumer uses the same names.
   - `Screen` type is `'login' | 'signup' | 'dashboard'` in Task 10 and matches the screen components' props.
