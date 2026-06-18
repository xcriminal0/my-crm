// Top-level front component. Routes between three plain screens:
//   main       → landing page with a "Login" button
//   auth       → combined sign-in / sign-up form
//   dashboard  → shown once a session exists for the current CRM user
//
// All screens are plain React + inline styles and do NOT import from
// `twenty-sdk/ui` — that is the load-bearing constraint that keeps us
// off the "Dynamic require of 'react' is not supported" error.

import { defineFrontComponent } from 'twenty-sdk/define';
import { useState } from 'react';

import { MainScreen } from 'src/front-components/screens/main-screen';
import {
  AuthScreen,
  type AuthInput,
  type AuthResult,
} from 'src/front-components/screens/auth-screen';
import { DashboardScreen } from 'src/front-components/screens/dashboard-screen';
import { usePortalSession } from 'src/front-components/hooks/use-portal-session';
import {
  addMockUser,
  findMockUser,
  findMockUserByEmail,
} from 'src/front-components/mock-data';
import {
  APP_DISPLAY_NAME,
  MAIN_PAGE_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';

type Screen = 'main' | 'auth' | 'dashboard';

// TODO: replace with `useUserId()` from `twenty-sdk/front-component` once
// the SDK's front-component build supports it without pulling in enough
// of MUI/emotion to trigger the dynamic-require error. For now we
// hard-code a single placeholder CRM user id — the hook stores the
// session per-user, so this is fine for the single-user dev workspace.
const CURRENT_CRM_USER_ID = 'crm-user-placeholder';

// Small delay so the submit button's "Signing in…" state is visible. This
// is purely cosmetic for the mock — the real authCall call (once wired)
// will take about this long on a real network anyway.
const MOCK_AUTH_DELAY_MS = 300;

const buildToken = (appUserId: string) =>
  `mock-token-${appUserId}-${Date.now()}`;

const MainPage = () => {
  const [screen, setScreen] = useState<Screen>('main');
  const { session, save, clear } = usePortalSession(CURRENT_CRM_USER_ID);

  const handleAuth = async (input: AuthInput): Promise<AuthResult> => {
    await new Promise((resolve) => setTimeout(resolve, MOCK_AUTH_DELAY_MS));

    if (input.mode === 'login') {
      const user = findMockUser(input.email, input.password);
      if (!user) {
        return { ok: false, error: 'Invalid email or password' };
      }
      save({
        crmUserId: CURRENT_CRM_USER_ID,
        appUserId: user.appUserId,
        email: user.email,
        token: buildToken(user.appUserId),
        expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
      });
    } else {
      if (findMockUserByEmail(input.email)) {
        return { ok: false, error: 'An account with this email already exists' };
      }
      const user = addMockUser(input.email, input.password, input.name);
      save({
        crmUserId: CURRENT_CRM_USER_ID,
        appUserId: user.appUserId,
        email: user.email,
        token: buildToken(user.appUserId),
        expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
      });
    }

    // TODO: replace the entire handleAuth body above with a call to the
    // authCall logic function (server-side, can reach the external API).
    // Once the user provides the real endpoints, the call should look like:
    //   const result = await invokeAuthCall({
    //     action: input.mode,           // 'login' | 'signup'
    //     payload: { email, password, name },
    //   });
    //   if (!result.ok) return { ok: false, error: result.error.message };
    //   save({ crmUserId: CURRENT_CRM_USER_ID, ...result.session });
    setScreen('dashboard');
    return { ok: true };
  };

  const handleLogout = () => {
    // TODO: call authCall({ action: 'logout', payload: { token: session?.token } })
    clear();
    setScreen('main');
  };

  if (screen === 'auth') {
    return <AuthScreen onAuth={handleAuth} onBack={() => setScreen('main')} />;
  }

  if (screen === 'dashboard' && session) {
    return <DashboardScreen session={session} onLogout={handleLogout} />;
  }

  return <MainScreen appName={APP_DISPLAY_NAME} onLogin={() => setScreen('auth')} />;
};

export default defineFrontComponent({
  universalIdentifier: MAIN_PAGE_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  name: APP_DISPLAY_NAME,
  description: `${APP_DISPLAY_NAME} portal: landing, auth, and dashboard`,
  component: MainPage,
});
