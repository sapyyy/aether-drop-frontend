import React, { useState } from 'react';
import { Lock, Mail, User, Key, ShieldCheck, ArrowRight, ShieldAlert, ArrowLeft, Layers } from 'lucide-react';
import { authApi, setAuthSession } from '../services/api';
import AetherSpinner from '../components/AetherSpinner';

export function AuthPage({ onNavigate, onAuthSuccess, addToast, initialMode = 'login' }) {
  const [mode, setMode] = useState(initialMode); // 'login' | 'register'
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [adminKey, setAdminKey] = useState('');
  const [showAdminField, setShowAdminField] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setIsLoading(true);

    try {
      if (mode === 'login') {
        const res = await authApi.login({
          loginOrEmail: email || username,
          password
        });

        if (res.success && res.user) {
          setAuthSession(res.token, res.user);
          addToast(`Welcome back, ${res.user.username}!`, 'success');
          onAuthSuccess(res.user);
          // Immediate reliable role-based dashboard routing
          const targetPage = res.user.role === 'admin' ? 'admin' : 'user';
          onNavigate(targetPage, res.user);
        }
      } else {
        if (!username || !email || !password) {
          setErrorMsg('All fields are required.');
          setIsLoading(false);
          return;
        }

        const res = await authApi.register({
          username,
          email,
          password,
          adminKey: adminKey || undefined
        });

        if (res.success && res.user) {
          setAuthSession(res.token, res.user);
          addToast(`Account created! Welcome, ${res.user.username}`, 'success');
          onAuthSuccess(res.user);
          // Immediate reliable role-based dashboard routing
          const targetPage = res.user.role === 'admin' ? 'admin' : 'user';
          onNavigate(targetPage, res.user);
        }
      }
    } catch (err) {
      setErrorMsg(err.message || 'Authentication request failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ minHeight: 'calc(100vh - 120px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'clamp(20px, 4vw, 40px) clamp(14px, 3vw, 20px) 60px' }}>
      <div 
        className="auth-card" 
        style={{ 
          maxWidth: '460px', 
          width: '100%', 
          borderRadius: '24px', 
          border: '1px solid var(--glass-border-subtle)',
          boxShadow: '0 24px 64px rgba(0,0,0,0.5)',
          background: 'var(--bg-surface)',
          color: 'var(--text-primary)',
          overflow: 'visible'
        }}
      >
        {/* Top Return Action with Smooth Pill Button */}
        <div style={{ padding: 'clamp(14px, 3vw, 20px) clamp(16px, 3.5vw, 28px) 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <button 
            type="button"
            onClick={() => onNavigate('landing')}
            className="btn-pill btn-pill-ghost"
            style={{ padding: '7px 16px', fontSize: '0.8125rem', display: 'inline-flex', alignItems: 'center', gap: '6px', borderRadius: 'var(--radius-full)' }}
          >
            <ArrowLeft size={14} />
            <span>Return to Home</span>
          </button>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Layers size={16} color="var(--accent-rose)" />
            <span style={{ fontWeight: 800, fontSize: '0.875rem', letterSpacing: '-0.02em', color: 'var(--text-primary)' }}>AetherDrop</span>
          </div>
        </div>

        {/* Header */}
        <div style={{ padding: 'clamp(16px, 3vw, 24px) clamp(16px, 3.5vw, 28px) 14px', textAlign: 'center' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'var(--accent-rose-soft)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--accent-rose-glow)', marginBottom: '14px' }}>
            <Lock size={20} color="var(--accent-rose)" />
          </div>
          <h1 style={{ fontSize: 'clamp(1.25rem, 3vw, 1.5rem)', fontWeight: 850, letterSpacing: '-0.03em', color: 'var(--text-primary)', marginBottom: '6px' }}>
            {mode === 'login' ? 'Sign In to Your Vault' : 'Create Aether Account'}
          </h1>
          <p style={{ fontSize: 'clamp(0.8125rem, 1.5vw, 0.875rem)', color: 'var(--text-secondary)' }}>
            {mode === 'login' ? 'Manage your active relays and encrypted storage' : 'Unlock persistent history, custom PIN locks, and analytics'}
          </p>
        </div>

        {/* Tab Toggle */}
        <div style={{ padding: '0 clamp(16px, 3.5vw, 28px)', marginBottom: '8px' }}>
          <div className="dropzone-tabs" style={{ marginBottom: 0 }}>
            <button 
              type="button"
              className={`tab-btn ${mode === 'login' ? 'active' : ''}`}
              onClick={() => { setMode('login'); setErrorMsg(''); }}
              disabled={isLoading}
            >
              Sign In
            </button>
            <button 
              type="button"
              className={`tab-btn ${mode === 'register' ? 'active' : ''}`}
              onClick={() => { setMode('register'); setErrorMsg(''); }}
              disabled={isLoading}
            >
              Register
            </button>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} style={{ padding: '16px clamp(16px, 3.5vw, 28px) clamp(20px, 4vw, 28px)' }}>
          
          {errorMsg && (
            <div style={{ padding: '12px 16px', background: 'rgba(239, 68, 68, 0.12)', border: '1px solid var(--accent-rose-glow)', borderRadius: '14px', color: 'var(--accent-rose)', fontSize: '0.8125rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ShieldAlert size={16} style={{ flexShrink: 0 }} />
              <span>{errorMsg}</span>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            
            {mode === 'register' && (
              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                  Username
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <User size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '14px' }} />
                  <input 
                    type="text"
                    required
                    placeholder="e.g. relaymaster"
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    disabled={isLoading}
                    style={{ width: '100%', padding: '11px 14px 11px 40px', borderRadius: '14px', border: '1px solid var(--btn-outline-border)', background: 'var(--bg-input)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
                  />
                </div>
              </div>
            )}

            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                {mode === 'login' ? 'Email or Username' : 'Email Address'}
              </label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Mail size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '14px' }} />
                <input 
                  type="text"
                  required
                  placeholder={mode === 'login' ? 'username or user@domain.com' : 'user@domain.com'}
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  disabled={isLoading}
                  style={{ width: '100%', padding: '11px 14px 11px 40px', borderRadius: '14px', border: '1px solid var(--btn-outline-border)', background: 'var(--bg-input)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
                />
              </div>
            </div>

            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                Password
              </label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Key size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '14px' }} />
                <input 
                  type="password"
                  required
                  placeholder="••••••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  disabled={isLoading}
                  style={{ width: '100%', padding: '11px 14px 11px 40px', borderRadius: '14px', border: '1px solid var(--btn-outline-border)', background: 'var(--bg-input)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
                />
              </div>
            </div>

            {/* Optional Master Key for Setup */}
            {mode === 'register' && (
              <div style={{ background: 'rgba(255,255,255,0.02)', padding: '12px 14px', borderRadius: '14px', border: '1px solid var(--glass-border-subtle)' }}>
                <button 
                  type="button"
                  onClick={() => setShowAdminField(!showAdminField)}
                  disabled={isLoading}
                  style={{ background: 'transparent', border: 'none', color: 'var(--accent-rose)', fontSize: '0.75rem', fontWeight: 750, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', width: '100%' }}
                >
                  <ShieldCheck size={14} />
                  <span>{showAdminField ? 'Hide Master Setup Key' : 'Have a Master Setup Key?'}</span>
                </button>

                {showAdminField && (
                  <div style={{ marginTop: '10px' }}>
                    <input 
                      type="password"
                      placeholder="Enter ADMIN_REGISTRATION_KEY..."
                      value={adminKey}
                      onChange={e => setAdminKey(e.target.value)}
                      disabled={isLoading}
                      style={{ width: '100%', padding: '9px 12px', borderRadius: '12px', border: '1px solid var(--accent-rose-glow)', background: 'var(--bg-input)', color: 'var(--accent-rose)', fontSize: '0.8125rem', fontFamily: 'var(--font-mono)' }}
                    />
                  </div>
                )}
              </div>
            )}

            <button 
              type="submit"
              className="btn-pill btn-pill-dark"
              disabled={isLoading}
              style={{ width: '100%', padding: '14px', marginTop: '6px', fontSize: '0.9375rem' }}
            >
              {isLoading ? (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                  <AetherSpinner size={16} inline color="currentColor" />
                  <span>{mode === 'login' ? 'Authenticating...' : 'Creating Account...'}</span>
                </div>
              ) : (
                <>
                  <span>{mode === 'login' ? 'Sign In to Workspace' : 'Create Account'}</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>

          </div>

          {/* Quick Anonymous Link */}
          <div style={{ marginTop: '24px', textAlign: 'center', borderTop: '1px solid var(--glass-border-subtle)', paddingTop: '16px' }}>
            <button 
              type="button"
              onClick={() => onNavigate('guest')}
              style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', fontSize: '0.8125rem', cursor: 'pointer' }}
            >
              Want to beam files anonymously? <strong style={{ color: 'var(--accent-rose)' }}>Launch Guest Relay →</strong>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}
