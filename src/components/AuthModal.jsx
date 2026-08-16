import React, { useState } from 'react';
import { X, Lock, Mail, User, Key, ShieldCheck, ArrowRight, ShieldAlert } from 'lucide-react';
import { authApi, setAuthSession } from '../services/api';
import AetherSpinner from './AetherSpinner';

export function AuthModal({ isOpen, onClose, onAuthSuccess, addToast }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [adminKey, setAdminKey] = useState('');
  const [showAdminField, setShowAdminField] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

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

        if (res.success) {
          setAuthSession(res.token, res.user);
          addToast(`Welcome back, ${res.user.username}!`, 'success');
          onAuthSuccess(res.user);
          onClose();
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

        if (res.success) {
          setAuthSession(res.token, res.user);
          addToast(`Account created! Logged in as ${res.user.username} (${res.user.role.toUpperCase()})`, 'success');
          onAuthSuccess(res.user);
          onClose();
        }
      }
    } catch (err) {
      setErrorMsg(err.message || 'Authentication request failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div 
        className="modal-card" 
        onClick={e => e.stopPropagation()} 
        style={{ 
          maxWidth: '440px',
          maxHeight: 'calc(100dvh - 40px)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden'
        }}
      >
        
        {/* Header */}
        <div style={{ padding: 'clamp(14px, 3vw, 20px) clamp(16px, 3vw, 28px) 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--glass-border-subtle)', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'var(--accent-rose-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--accent-rose-glow)', flexShrink: 0 }}>
              <Lock size={18} color="var(--accent-rose)" />
            </div>
            <div>
              <h2 style={{ fontSize: 'clamp(1.1rem, 2.5vw, 1.25rem)', fontWeight: 850, letterSpacing: '-0.02em', color: 'var(--text-primary)' }}>
                {mode === 'login' ? 'Sign In to Aether' : 'Join Relay Network'}
              </h2>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                {mode === 'login' ? 'Manage private drops & vaults' : 'Unlock private drops & unlimited relays'}
              </p>
            </div>
          </div>

          <button 
            onClick={onClose}
            className="btn-pill-ghost"
            style={{ padding: '6px', width: '32px', height: '32px', borderRadius: '50%', flexShrink: 0 }}
            aria-label="Close"
          >
            <X size={15} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} style={{ padding: 'clamp(16px, 3vw, 24px) clamp(16px, 3vw, 28px)', overflowY: 'auto', flex: 1, minHeight: 0 }}>
          
          {errorMsg && (
            <div style={{ padding: '10px 14px', background: 'rgba(239, 68, 68, 0.12)', border: '1px solid var(--accent-rose-glow)', borderRadius: '10px', color: 'var(--accent-rose)', fontSize: '0.8125rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ShieldAlert size={16} />
              <span>{errorMsg}</span>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            
            {mode === 'register' && (
              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                  Username
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <User size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '12px' }} />
                  <input 
                    type="text"
                    required
                    placeholder="e.g. relaymaster"
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    style={{ width: '100%', padding: '10px 12px 10px 38px', borderRadius: '12px', border: '1px solid var(--btn-outline-border)', background: 'var(--bg-input)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
                  />
                </div>
              </div>
            )}

            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                {mode === 'login' ? 'Email or Username' : 'Email Address'}
              </label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Mail size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '12px' }} />
                <input 
                  type="text"
                  required
                  placeholder={mode === 'login' ? 'username or name@domain.com' : 'name@domain.com'}
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  style={{ width: '100%', padding: '10px 12px 10px 38px', borderRadius: '12px', border: '1px solid var(--btn-outline-border)', background: 'var(--bg-input)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
                />
              </div>
            </div>

            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                Password
              </label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Key size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '12px' }} />
                <input 
                  type="password"
                  required
                  placeholder="••••••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  style={{ width: '100%', padding: '10px 12px 10px 38px', borderRadius: '12px', border: '1px solid var(--btn-outline-border)', background: 'var(--bg-input)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
                />
              </div>
            </div>

            {/* Optional Admin Registration Key Accordion */}
            {mode === 'register' && (
              <div>
                <button 
                  type="button"
                  onClick={() => setShowAdminField(!showAdminField)}
                  style={{ background: 'transparent', border: 'none', color: 'var(--accent-rose)', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                >
                  <ShieldCheck size={13} />
                  <span>{showAdminField ? 'Hide Admin Master Key' : 'Have an Admin Master Key?'}</span>
                </button>

                {showAdminField && (
                  <div style={{ marginTop: '8px' }}>
                    <input 
                      type="password"
                      placeholder="Enter ADMIN_REGISTRATION_KEY"
                      value={adminKey}
                      onChange={e => setAdminKey(e.target.value)}
                      style={{ width: '100%', padding: '9px 12px', borderRadius: '10px', border: '1px solid var(--accent-rose-glow)', background: 'var(--bg-input)', color: 'var(--accent-rose)', fontSize: '0.8125rem', fontFamily: 'var(--font-mono)' }}
                    />
                  </div>
                )}
              </div>
            )}

            <button 
              type="submit"
              className="btn-pill btn-pill-dark"
              disabled={isLoading}
              style={{ width: '100%', marginTop: '8px', padding: '12px' }}
            >
              {isLoading ? (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                  <AetherSpinner size={14} inline color="currentColor" />
                  <span>Verifying Credentials...</span>
                </div>
              ) : (
                <>
                  <span>{mode === 'login' ? 'Sign In' : 'Create Account'}</span>
                  <ArrowRight size={15} />
                </>
              )}
            </button>

          </div>

          {/* Toggle Mode */}
          <div style={{ marginTop: '20px', textAlign: 'center', fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
            {mode === 'login' ? (
              <span>
                Don't have an account?{' '}
                <button 
                  type="button"
                  onClick={() => { setMode('register'); setErrorMsg(''); }}
                  style={{ background: 'transparent', border: 'none', color: 'var(--accent-rose)', fontWeight: 700, cursor: 'pointer' }}
                >
                  Create one now
                </button>
              </span>
            ) : (
              <span>
                Already have an account?{' '}
                <button 
                  type="button"
                  onClick={() => { setMode('login'); setErrorMsg(''); }}
                  style={{ background: 'transparent', border: 'none', color: 'var(--accent-rose)', fontWeight: 700, cursor: 'pointer' }}
                >
                  Sign in
                </button>
              </span>
            )}
          </div>

        </form>

      </div>
    </div>
  );
}
