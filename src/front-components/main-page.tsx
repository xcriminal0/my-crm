import { defineFrontComponent } from 'twenty-sdk/define';
import { useEffect, useState } from 'react';

import { DashboardScreen } from 'src/front-components/screens/dashboard-screen';
import { LoginScreen } from 'src/front-components/screens/login-screen';
import { SignupScreen } from 'src/front-components/screens/signup-screen';
import { usePortalSession } from 'src/front-components/hooks/use-portal-session';
import {
  APP_DISPLAY_NAME,
  MAIN_PAGE_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';

type Screen = 'login' | 'signup' | 'dashboard';

// TODO: replace with `useUserId()` from `twenty-sdk/front-component` once
// the SDK's front-component build supports it without a dynamic require
// of React. For now we hard-code a single placeholder CRM user id — the
// hook stores the session per-user, so this is fine for the single-user
// dev workspace.
const CURRENT_CRM_USER_ID = 'crm-user-placeholder';

const MainPage = () => {
  const [screen, setScreen] = useState<Screen>('login');
  const { session, save, clear } = usePortalSession(CURRENT_CRM_USER_ID);

  // Move to dashboard whenever a session is present for the current CRM user.
  useEffect(() => {
    if (session && screen !== 'dashboard') {
      setScreen('dashboard');
    }
  }, [session, screen]);

  const handleLogin = (email: string, password: string) => {
    // TODO: replace with a call to the authCall logic function
    // (server-side, can reach the external API). Once the user provides
    // the real endpoints, the call should look like:
    //   const result = await invokeAuthCall({ action: 'login', payload: { email, password } });
    //   if (!result.ok) throw new Error(result.error.message);
    //   save({ crmUserId: CURRENT_CRM_USER_ID, ...result.session });
    save({
      crmUserId: CURRENT_CRM_USER_ID,
      appUserId: 'pending-app-user',
      email,
      token: 'pending-token',
      expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    });
    void password;
  };

  const handleSignup = (name: string, email: string, password: string) => {
    // TODO: same as handleLogin, action: 'signup', payload: { name, email, password }
    save({
      crmUserId: CURRENT_CRM_USER_ID,
      appUserId: 'pending-app-user',
      email,
      token: 'pending-token',
      expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    });
    void name;
    void password;
  };

  const handleLogout = () => {
    // TODO: call authCall({ action: 'logout', payload: { token: session?.token } })
    clear();
    setScreen('login');
  };

  if (screen === 'signup') {
    return (
      <SignupScreen
        onSignup={handleSignup}
        onSwitchToLogin={() => setScreen('login')}
      />
    );
  }

  if (screen === 'dashboard' && session) {
    return <DashboardScreen session={session} onLogout={handleLogout} />;
  }

  return (
    <LoginScreen
      onLogin={handleLogin}
      onSwitchToSignup={() => setScreen('signup')}
    />
  );
};

export default defineFrontComponent({
  universalIdentifier: MAIN_PAGE_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  name: APP_DISPLAY_NAME,
  description: `${APP_DISPLAY_NAME} portal: login, signup, and dashboard`,
  component: MainPage,
});
