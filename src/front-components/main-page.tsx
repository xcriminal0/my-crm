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

// The Twenty front-component sandbox exposes the current CRM user via the
// host bridge. In this scaffold we hard-code a placeholder; replace with the
// host's user accessor once the SDK exposes it (e.g. useCurrentUser()).
const CURRENT_CRM_USER_ID = 'crm-user-placeholder';

const MainPage = () => {
  const [screen, setScreen] = useState<Screen>('login');
  const { session, loading, error, save, clear } =
    usePortalSession(CURRENT_CRM_USER_ID);

  // Move to dashboard whenever a non-expired session is present.
  useEffect(() => {
    if (session && screen !== 'dashboard') {
      setScreen('dashboard');
    }
  }, [session, screen]);

  if (loading) {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          background: '#F9FAFB',
          fontFamily:
            'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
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
          fontFamily:
            'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        }}
      >
        {error}
      </div>
    );
  }

  const handleLogin = async (email: string, password: string) => {
    // TODO: replace stub with the typed RPC call to
    // authCall({ action: 'login', payload: { email, password } })
    // once the SDK helper is confirmed. The handler should:
    //   1. invoke authCall
    //   2. on success, save the returned session via the hook
    //   3. setScreen('dashboard')
    await save({
      crmUserId: CURRENT_CRM_USER_ID,
      appUserId: 'pending-app-user',
      email,
      token: 'pending-token',
      expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    });
    void password;
  };

  const handleSignup = async (name: string, email: string, password: string) => {
    // TODO: same as handleLogin, action: 'signup', payload: { name, email, password }
    await save({
      crmUserId: CURRENT_CRM_USER_ID,
      appUserId: 'pending-app-user',
      email,
      token: 'pending-token',
      expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    });
    void name;
    void password;
  };

  const handleLogout = async () => {
    // TODO: call authCall({ action: 'logout', payload: { token: session?.token } })
    await clear();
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
