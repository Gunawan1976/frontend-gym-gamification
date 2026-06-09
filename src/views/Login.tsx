import React, { useState } from 'react';
import Card from '../components/Card/Card';
import Input from '../components/Input/Input';
import Button from '../components/Button/Button';

interface LoginProps {
  onSwitchToRegister: () => void;
  onLogin: (email: string, password: string) => Promise<void>;
  isLoading: boolean;
  error: string;
}

const Login: React.FC<LoginProps> = ({ onSwitchToRegister, onLogin, isLoading, error }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});

  const validate = () => {
    const errors: { email?: string; password?: string } = {};
    if (!email.trim()) errors.email = 'Email wajib diisi!';
    else if (!/\S+@\S+\.\S+/.test(email)) errors.email = 'Format email tidak valid!';
    if (!password) errors.password = 'Password wajib diisi!';
    return errors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    setFieldErrors({});
    await onLogin(email, password);
  };

  return (
    <div style={{ maxWidth: '440px', margin: '40px auto', padding: '0 16px' }}>
      {/* Title */}
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <div style={{ fontSize: '48px', marginBottom: '8px', filter: 'drop-shadow(0 0 12px rgba(255,200,0,0.6))' }}>⚔️</div>
        <h1 style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '22px',
          textTransform: 'uppercase',
          letterSpacing: '4px',
          textShadow: '2px 2px 0 rgba(0,0,0,0.3)',
          marginBottom: '4px'
        }}>
          Pixel Gym Quest
        </h1>
        <p style={{ fontSize: '11px', opacity: 0.6, letterSpacing: '2px', textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>
          — Login to Continue Your Quest —
        </p>
      </div>

      <Card title="Hero Login">
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <Input
            label="Email"
            type="email"
            placeholder="hero@gainzgard.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setFieldErrors(prev => ({ ...prev, email: undefined }));
            }}
            error={fieldErrors.email}
          />

          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setFieldErrors(prev => ({ ...prev, password: undefined }));
            }}
            error={fieldErrors.password}
          />

          {/* API error */}
          {error && (
            <div style={{
              padding: '10px 12px',
              background: 'rgba(255,80,80,0.12)',
              border: '2px solid var(--error, #ff5050)',
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              textTransform: 'uppercase',
              color: 'var(--error, #ff5050)',
              letterSpacing: '1px'
            }}>
              ⚠ {error}
            </div>
          )}

          <Button
            type="submit"
            variant="primary"
            style={{ width: '100%', marginTop: '4px' }}
            disabled={isLoading}
          >
            {isLoading ? '[ LOADING... ]' : '[ ENTER THE REALM ]'}
          </Button>
        </form>

        {/* Switch to Register */}
        <div style={{ textAlign: 'center', marginTop: '20px', paddingTop: '16px', borderTop: '1px solid var(--on-surface, #888)' }}>
          <p style={{ fontSize: '11px', opacity: 0.7, fontFamily: 'var(--font-mono)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '10px' }}>
            Belum punya hero?
          </p>
          <Button
            variant="secondary"
            onClick={onSwitchToRegister}
            style={{ width: '100%' }}
            disabled={isLoading}
          >
            [ CREATE NEW HERO ]
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default Login;
