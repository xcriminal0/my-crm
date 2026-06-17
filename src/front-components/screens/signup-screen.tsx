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
          <Avatar
            placeholder={APP_DISPLAY_NAME}
            placeholderColorSeed={APP_DISPLAY_NAME}
            size="md"
          />
          <span style={{ fontSize: '20px', fontWeight: 600, color: '#111827' }}>
            Create your account
          </span>
        </div>

        <label
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
            fontSize: '13px',
            color: '#374151',
          }}
        >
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

        <label
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
            fontSize: '13px',
            color: '#374151',
          }}
        >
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

        <label
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
            fontSize: '13px',
            color: '#374151',
          }}
        >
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

        <button
          type="submit"
          disabled={submitting}
          style={{ ...buttonStyle, opacity: submitting ? 0.6 : 1 }}
        >
          {submitting ? 'Creating account…' : 'Sign up'}
        </button>

        <button
          type="button"
          onClick={onSwitchToLogin}
          style={{
            background: 'transparent',
            color: '#1A73E8',
            border: 'none',
            cursor: 'pointer',
            fontSize: '13px',
          }}
        >
          Already have an account? Sign in
        </button>
      </form>
    </div>
  );
};
