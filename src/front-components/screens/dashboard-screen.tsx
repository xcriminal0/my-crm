// Dashboard shown after a successful login/signup. Plain HTML only — no
// `twenty-sdk/ui` imports (Avatar / IconLogout pull in MUI/emotion and
// trigger the dynamic-require error in the front-component sandbox).

import type { PortalSession } from 'src/front-components/hooks/use-portal-session';

const wrapperStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  height: '100%',
  width: '100%',
  background: '#F9FAFB',
  fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  padding: '16px',
  gap: '16px',
  boxSizing: 'border-box',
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

const emailStyle: React.CSSProperties = {
  fontSize: '14px',
  color: '#111827',
  fontWeight: 500,
};

const logoutButtonStyle: React.CSSProperties = {
  height: '32px',
  padding: '0 12px',
  background: 'transparent',
  color: '#374151',
  border: '1px solid #D1D5DB',
  borderRadius: '6px',
  fontSize: '13px',
  cursor: 'pointer',
  fontFamily: 'inherit',
};

const cardStyle: React.CSSProperties = {
  background: '#FFFFFF',
  border: '1px solid #E5E7EB',
  borderRadius: '8px',
  padding: '20px',
};

const titleStyle: React.CSSProperties = {
  fontSize: '20px',
  fontWeight: 600,
  color: '#111827',
  margin: '0 0 8px 0',
};

const bodyStyle: React.CSSProperties = {
  fontSize: '13px',
  color: '#6B7280',
  lineHeight: 1.5,
  margin: 0,
};

const preStyle: React.CSSProperties = {
  marginTop: '16px',
  padding: '12px',
  background: '#F3F4F6',
  borderRadius: '6px',
  fontSize: '12px',
  color: '#374151',
  overflow: 'auto',
  margin: '16px 0 0 0',
  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
};

interface DashboardScreenProps {
  session: PortalSession;
  onLogout: () => void;
}

export const DashboardScreen = ({ session, onLogout }: DashboardScreenProps) => {
  return (
    <div style={wrapperStyle}>
      <div style={headerStyle}>
        <span style={emailStyle}>{session.email}</span>
        <button type="button" onClick={onLogout} style={logoutButtonStyle}>
          Log out
        </button>
      </div>

      <div style={cardStyle}>
        <h2 style={titleStyle}>Welcome, {session.email}</h2>
        <p style={bodyStyle}>
          You are signed in. Dashboard content (tables, stats, actions) will
          appear here once the external API endpoints are wired into the
          <code> authCall</code> logic function.
        </p>
        <pre style={preStyle}>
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
