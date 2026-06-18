// Landing screen shown first. Plain HTML + inline styles only — does NOT
// import from `twenty-sdk/ui` (the SDK UI primitives pull in MUI/emotion
// which triggers a dynamic `require('react')` that the front-component
// sandbox forbids). Keeping the bundle small and dependency-free avoids
// the error entirely.

interface MainScreenProps {
  appName: string;
  onLogin: () => void;
}

const wrapperStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  height: '100%',
  width: '100%',
  padding: '24px',
  background: '#F9FAFB',
  fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  boxSizing: 'border-box',
  gap: '20px',
  textAlign: 'center',
};

const titleStyle: React.CSSProperties = {
  fontSize: '24px',
  fontWeight: 700,
  color: '#111827',
  margin: 0,
};

const subtitleStyle: React.CSSProperties = {
  fontSize: '14px',
  color: '#6B7280',
  margin: 0,
  maxWidth: '320px',
  lineHeight: 1.5,
};

const buttonStyle: React.CSSProperties = {
  height: '40px',
  minWidth: '160px',
  padding: '0 20px',
  background: '#1A73E8',
  color: '#FFFFFF',
  border: 'none',
  borderRadius: '6px',
  fontSize: '14px',
  fontWeight: 500,
  cursor: 'pointer',
};

export const MainScreen = ({ appName, onLogin }: MainScreenProps) => {
  return (
    <div style={wrapperStyle}>
      <h1 style={titleStyle}>{appName}</h1>
      <p style={subtitleStyle}>
        Welcome to your portal. Sign in to manage your account and continue
        where you left off.
      </p>
      <button type="button" onClick={onLogin} style={buttonStyle}>
        Login
      </button>
    </div>
  );
};
