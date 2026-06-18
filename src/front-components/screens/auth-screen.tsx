// Combined Login / Signup screen. Toggles between the two modes with two
// small buttons at the top of the card. No `twenty-sdk/ui` imports — see
// main-screen.tsx for why we keep the bundle free of UI primitives.
//
// The onAuth handler is async; the screen awaits it so the submit button's
// loading state stays visible while the (mock) auth check runs.

import { useState } from 'react';

export type AuthMode = 'login' | 'signup';

export interface AuthInput {
  mode: AuthMode;
  email: string;
  password: string;
  name: string | null;
}

// Result-object pattern. We deliberately do NOT throw from the handler:
// the front-component sandbox rejects `throw` statements in the bundle
// (it shows up as "Unexpected token 'throw'"). Expected validation
// failures should be reported via `{ ok: false, error }` instead.
export type AuthResult = { ok: true } | { ok: false; error: string };

interface AuthScreenProps {
  onAuth: (input: AuthInput) => Promise<AuthResult>;
  onBack: () => void;
}

const wrapperStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  height: '100%',
  width: '100%',
  padding: '16px',
  background: '#F9FAFB',
  fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  boxSizing: 'border-box',
};

const cardStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  width: '100%',
  maxWidth: '360px',
  background: '#FFFFFF',
  border: '1px solid #E5E7EB',
  borderRadius: '12px',
  padding: '24px',
  gap: '14px',
  boxSizing: 'border-box',
};

const tabsStyle: React.CSSProperties = {
  display: 'flex',
  gap: '4px',
  padding: '4px',
  background: '#F3F4F6',
  borderRadius: '8px',
};

const tabBaseStyle: React.CSSProperties = {
  flex: 1,
  height: '32px',
  border: 'none',
  borderRadius: '6px',
  fontSize: '13px',
  fontWeight: 500,
  cursor: 'pointer',
};

const inputStyle: React.CSSProperties = {
  height: '36px',
  padding: '0 12px',
  border: '1px solid #D1D5DB',
  borderRadius: '6px',
  fontSize: '14px',
  outline: 'none',
  fontFamily: 'inherit',
  boxSizing: 'border-box',
  width: '100%',
};

const labelStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '6px',
  fontSize: '13px',
  color: '#374151',
};

const submitButtonStyle: React.CSSProperties = {
  height: '36px',
  background: '#1A73E8',
  color: '#FFFFFF',
  border: 'none',
  borderRadius: '6px',
  fontSize: '14px',
  fontWeight: 500,
  cursor: 'pointer',
};

const backButtonStyle: React.CSSProperties = {
  background: 'transparent',
  color: '#6B7280',
  border: 'none',
  cursor: 'pointer',
  fontSize: '13px',
  padding: '4px 0',
};

const errorStyle: React.CSSProperties = {
  fontSize: '13px',
  color: '#DC2626',
};

const hintStyle: React.CSSProperties = {
  fontSize: '11px',
  color: '#6B7280',
  textAlign: 'center',
  lineHeight: 1.5,
  padding: '8px 10px',
  background: '#F9FAFB',
  border: '1px dashed #E5E7EB',
  borderRadius: '6px',
};

const hintLabelStyle: React.CSSProperties = {
  fontWeight: 600,
  color: '#374151',
};

export const AuthScreen = ({ onAuth, onBack }: AuthScreenProps) => {
  const [mode, setMode] = useState<AuthMode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    if (mode === 'signup' && !name.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      const result = await onAuth({
        mode,
        email: email.trim(),
        password,
        name: mode === 'signup' ? name.trim() : null,
      });
      if (!result.ok) {
        setError(result.error);
      }
    } catch {
      // The handler should not throw, but guard anyway in case it does.
      setError('Authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  const isLogin = mode === 'login';

  return (
    <div style={wrapperStyle}>
      <form onSubmit={handleSubmit} style={cardStyle}>
        <div style={tabsStyle}>
          <button
            type="button"
            onClick={() => switchMode('login')}
            style={{
              ...tabBaseStyle,
              background: isLogin ? '#FFFFFF' : 'transparent',
              color: isLogin ? '#111827' : '#6B7280',
              boxShadow: isLogin ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
            }}
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => switchMode('signup')}
            style={{
              ...tabBaseStyle,
              background: !isLogin ? '#FFFFFF' : 'transparent',
              color: !isLogin ? '#111827' : '#6B7280',
              boxShadow: !isLogin ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
            }}
          >
            Sign up
          </button>
        </div>

        {!isLogin && (
          <label style={labelStyle}>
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
        )}

        <label style={labelStyle}>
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

        <label style={labelStyle}>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={inputStyle}
            autoComplete={isLogin ? 'current-password' : 'new-password'}
            required
          />
        </label>

        {error && <div style={errorStyle}>{error}</div>}

        <button
          type="submit"
          disabled={submitting}
          style={{ ...submitButtonStyle, opacity: submitting ? 0.6 : 1 }}
        >
          {submitting
            ? isLogin
              ? 'Signing in…'
              : 'Creating account…'
            : isLogin
              ? 'Sign in'
              : 'Create account'}
        </button>

        {isLogin && (
          <div style={hintStyle}>
            <span style={hintLabelStyle}>Demo credentials:</span>
            <br />
            demo@example.com / demo123
            <br />
            test@example.com / test123
            <br />
            admin@gmail.com / admin123
          </div>
        )}

        <button type="button" onClick={onBack} style={backButtonStyle}>
          ← Back
        </button>
      </form>
    </div>
  );
};
