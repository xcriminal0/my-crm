import { Avatar, IconLogout } from 'twenty-sdk/ui';

import type { PortalSession } from 'src/front-components/hooks/use-portal-session';

const wrapperStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  height: '100%',
  background: '#F9FAFB',
  fontFamily:
    'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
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
          <Avatar
            placeholder={session.email}
            placeholderColorSeed={session.email}
            size="sm"
          />
          <span style={{ fontSize: '14px', color: '#111827' }}>
            {session.email}
          </span>
        </div>
        <button type="button" onClick={handleLogout} style={buttonStyle}>
          <IconLogout size={14} color="#374151" />
          Log out
        </button>
      </div>

      <div style={cardStyle}>
        <div
          style={{
            fontSize: '20px',
            fontWeight: 600,
            color: '#111827',
            marginBottom: '8px',
          }}
        >
          Welcome, {session.email}
        </div>
        <div
          style={{
            fontSize: '13px',
            color: '#6B7280',
            lineHeight: 1.5,
          }}
        >
          You are signed in. Dashboard content (tables, stats, actions) will
          appear here once the external API endpoints are wired in{' '}
          <code>authCall</code>.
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
