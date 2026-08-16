import React, { useState, useRef, useEffect } from 'react';
import { 
  Layers, KeyRound, ArrowUpRight, Sun, Moon, 
  ShieldAlert, User, LogOut, HardDrive, ChevronDown, UploadCloud,
  Menu, X
} from 'lucide-react';
import AetherSpinner from './AetherSpinner';

export function Navbar({ 
  theme, 
  onToggleTheme, 
  onOpenDrop, 
  onOpenReceive, 
  onOpenRecent, 
  onNavigate,
  currentPage = 'landing',
  currentUser,
  onLogout 
}) {
  const isDark = theme === 'dark';
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const profileMenuRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target)) {
        setIsProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close mobile drawer on route change
  const handleNav = (page) => {
    onNavigate(page);
    setIsMobileDrawerOpen(false);
  };

  const handleSignOutClick = async () => {
    setIsSigningOut(true);
    await new Promise(r => setTimeout(r, 450));
    onLogout();
    setIsSigningOut(false);
    setIsProfileMenuOpen(false);
    setIsMobileDrawerOpen(false);
  };

  return (
    <>
      <header className="navbar-container">
        {/* Brand */}
        <div className="nav-brand" onClick={() => onNavigate('landing')}>
          <div className="brand-icon">
            <Layers size={20} strokeWidth={2.5} />
          </div>
          <span className="brand-name">Aether</span>
        </div>

        {/* Navigation Links (Desktop) */}
        <nav>
          <ul className="nav-links">
            <li>
              <a 
                className={`nav-link-item ${currentPage === 'landing' ? 'active' : ''}`} 
                onClick={() => onNavigate('landing')}
              >
                Home
              </a>
            </li>
            <li>
              <a 
                className={`nav-link-item ${currentPage === 'guest' ? 'active' : ''}`} 
                onClick={() => onNavigate('guest')}
              >
                Guest Relay
              </a>
            </li>
            <li>
              <a className="nav-link-item" onClick={onOpenRecent}>
                Recent Drops
              </a>
            </li>
            {currentUser && (
              <li>
                <a 
                  className={`nav-link-item ${currentPage === 'user' ? 'active' : ''}`} 
                  onClick={() => onNavigate('user')}
                >
                  My Vault
                </a>
              </li>
            )}
            {currentUser?.role === 'admin' && (
              <li>
                <a 
                  className={`nav-link-item ${currentPage === 'admin' ? 'active' : ''}`} 
                  onClick={() => onNavigate('admin')}
                  style={{ color: 'var(--accent-rose)', display: 'flex', alignItems: 'center', gap: '4px' }}
                >
                  <ShieldAlert size={14} />
                  Admin
                </a>
              </li>
            )}
            <li>
              <a 
                className="nav-link-item" 
                onClick={() => {
                  if (currentPage !== 'landing') {
                    onNavigate('landing');
                    setTimeout(() => {
                      document.getElementById('faq')?.scrollIntoView({ behavior: 'smooth' });
                    }, 50);
                  } else {
                    document.getElementById('faq')?.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
              >
                FAQ
              </a>
            </li>
          </ul>
        </nav>

        {/* Actions (Upper Right) */}
        <div className="nav-actions">
          {/* Theme Toggle Button */}
          <button 
            className="btn-theme-toggle"
            onClick={onToggleTheme}
            title={`Switch to ${isDark ? 'Light' : 'Dark'} Mode`}
            aria-label="Toggle Theme"
          >
            {isDark ? <Sun size={18} color="#FBBF24" /> : <Moon size={18} />}
          </button>

          {/* Enter PIN Button (Desktop Only) */}
          <button 
            className="btn-pill btn-pill-ghost nav-desktop-action" 
            onClick={onOpenReceive}
            title="Enter 6-digit code from another device"
          >
            <KeyRound size={15} />
            <span>Enter PIN</span>
          </button>
          
          {/* Quick Drop Action */}
          <button 
            className="btn-pill btn-pill-dark"
            onClick={onOpenDrop}
          >
            <span>Drop Files</span>
            <ArrowUpRight size={15} />
          </button>

          {/* Profile / Sign In Section (Desktop Only) */}
          <div className="nav-desktop-profile">
            {currentUser ? (
              <div style={{ position: 'relative' }} ref={profileMenuRef}>
                <button 
                  onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                  className="btn-pill btn-pill-ghost"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '8px 16px',
                    borderRadius: 'var(--radius-full)'
                  }}
                >
                  <div style={{ width: '22px', height: '22px', borderRadius: '50%', background: 'var(--accent-rose-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--accent-rose-glow)', flexShrink: 0 }}>
                    <User size={12} color="var(--accent-rose)" />
                  </div>
                  <span style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--text-primary)', maxWidth: '100px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {currentUser.username}
                  </span>
                  <ChevronDown size={14} color="var(--text-muted)" />
                </button>

                {/* Profile Dropdown Menu */}
                {isProfileMenuOpen && (
                  <div 
                    style={{
                      position: 'absolute', right: 0, top: 'calc(100% + 8px)',
                      width: '230px', background: 'var(--bg-surface)',
                      border: '1px solid var(--glass-border-subtle)',
                      borderRadius: '20px', padding: '10px',
                      boxShadow: '0 20px 48px rgba(0,0,0,0.6)',
                      zIndex: 200, display: 'flex', flexDirection: 'column', gap: '4px'
                    }}
                  >
                    <div style={{ padding: '10px 14px', borderBottom: '1px solid var(--glass-border-subtle)', marginBottom: '4px' }}>
                      <div style={{ fontSize: '0.875rem', fontWeight: 750, color: 'var(--text-primary)' }}>{currentUser.username}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{currentUser.email}</div>
                      <div style={{ marginTop: '8px' }}>
                        <span style={{ 
                          fontSize: '0.625rem', fontWeight: 800, padding: '3px 8px', borderRadius: '9999px',
                          background: currentUser.role === 'admin' ? 'var(--accent-rose-soft)' : 'rgba(255,255,255,0.06)',
                          color: currentUser.role === 'admin' ? 'var(--accent-rose)' : 'var(--text-secondary)',
                          border: `1px solid ${currentUser.role === 'admin' ? 'var(--accent-rose-glow)' : 'transparent'}`
                        }}>
                          {currentUser.role.toUpperCase()}
                        </span>
                      </div>
                    </div>

                    <button 
                      onClick={() => { onNavigate('user'); setIsProfileMenuOpen(false); }}
                      className="btn-pill btn-pill-ghost"
                      style={{ width: '100%', justifyContent: 'flex-start', padding: '9px 14px', fontSize: '0.875rem', gap: '10px', borderRadius: '12px', border: 'none' }}
                    >
                      <HardDrive size={15} color="var(--accent-rose)" />
                      <span>My Vault</span>
                    </button>

                    {currentUser.role === 'admin' && (
                      <button 
                        onClick={() => { onNavigate('admin'); setIsProfileMenuOpen(false); }}
                        className="btn-pill btn-pill-ghost"
                        style={{ width: '100%', justifyContent: 'flex-start', padding: '9px 14px', fontSize: '0.875rem', gap: '10px', color: 'var(--accent-rose)', borderRadius: '12px', border: 'none' }}
                      >
                        <ShieldAlert size={15} />
                        <span>Admin Console</span>
                      </button>
                    )}

                    <div style={{ borderTop: '1px solid var(--glass-border-subtle)', marginTop: '4px', paddingTop: '4px' }}>
                      <button 
                        onClick={handleSignOutClick}
                        disabled={isSigningOut}
                        className="btn-pill btn-pill-danger"
                        style={{ width: '100%', justifyContent: 'flex-start', padding: '9px 14px', fontSize: '0.875rem', gap: '10px', borderRadius: '12px' }}
                      >
                        {isSigningOut ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <AetherSpinner size={14} inline color="currentColor" />
                            <span>Signing Out...</span>
                          </div>
                        ) : (
                          <>
                            <LogOut size={15} />
                            <span>Sign Out</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button 
                className="btn-pill btn-pill-ghost"
                onClick={() => onNavigate('auth')}
                style={{ padding: '8px 18px', fontSize: '0.875rem' }}
              >
                <User size={15} />
                <span>Sign In</span>
              </button>
            )}
          </div>

          {/* Hamburger Menu Button (Mobile/Tablet Only - Right-most position) */}
          <button
            className="nav-hamburger"
            onClick={() => setIsMobileDrawerOpen(true)}
            aria-label="Open Menu"
          >
            <Menu size={20} />
          </button>

        </div>
      </header>

      {/* =========================================================================
          MOBILE NAV DRAWER (Slide-in from right)
          ========================================================================= */}
      <div 
        className={`nav-mobile-backdrop ${isMobileDrawerOpen ? 'open' : ''}`} 
        onClick={() => setIsMobileDrawerOpen(false)} 
      />
      <div className={`nav-mobile-drawer ${isMobileDrawerOpen ? 'open' : ''}`}>
        {/* Drawer Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', paddingBottom: '12px', borderBottom: '1px solid var(--glass-border-subtle)' }}>
          <div className="nav-brand" onClick={() => handleNav('landing')}>
            <div className="brand-icon" style={{ width: '30px', height: '30px' }}>
              <Layers size={16} strokeWidth={2.5} />
            </div>
            <span className="brand-name" style={{ fontSize: '1.1rem' }}>Aether</span>
          </div>
          <button 
            className="nav-hamburger" 
            onClick={() => setIsMobileDrawerOpen(false)}
            style={{ display: 'flex' }}
            aria-label="Close Menu"
          >
            <X size={18} />
          </button>
        </div>

        {/* Drawer Nav Links */}
        <button className={`nav-drawer-link ${currentPage === 'landing' ? 'active' : ''}`} onClick={() => handleNav('landing')}>
          Home
        </button>
        <button className={`nav-drawer-link ${currentPage === 'guest' ? 'active' : ''}`} onClick={() => handleNav('guest')}>
          <UploadCloud size={16} /> Guest Relay
        </button>
        <button className="nav-drawer-link" onClick={() => { onOpenReceive(); setIsMobileDrawerOpen(false); }}>
          <KeyRound size={16} /> Enter PIN
        </button>
        <button className="nav-drawer-link" onClick={() => { onOpenRecent(); setIsMobileDrawerOpen(false); }}>
          Recent Drops
        </button>
        {currentUser && (
          <button className={`nav-drawer-link ${currentPage === 'user' ? 'active' : ''}`} onClick={() => handleNav('user')}>
            <HardDrive size={16} /> My Vault
          </button>
        )}
        {currentUser?.role === 'admin' && (
          <button 
            className={`nav-drawer-link ${currentPage === 'admin' ? 'active' : ''}`} 
            onClick={() => handleNav('admin')}
            style={{ color: 'var(--accent-rose)' }}
          >
            <ShieldAlert size={16} /> Admin Console
          </button>
        )}
        <button className="nav-drawer-link" onClick={() => {
          setIsMobileDrawerOpen(false);
          if (currentPage !== 'landing') {
            onNavigate('landing');
            setTimeout(() => document.getElementById('faq')?.scrollIntoView({ behavior: 'smooth' }), 50);
          } else {
            document.getElementById('faq')?.scrollIntoView({ behavior: 'smooth' });
          }
        }}>
          FAQ
        </button>

        {/* Drawer Footer */}
        <div style={{ marginTop: 'auto', paddingTop: '16px', borderTop: '1px solid var(--glass-border-subtle)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {currentUser ? (
            <>
              <div style={{ padding: '8px 16px', fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                Signed in as <strong style={{ color: 'var(--text-primary)' }}>{currentUser.username}</strong>
              </div>
              <button 
                className="nav-drawer-link"
                onClick={handleSignOutClick}
                disabled={isSigningOut}
                style={{ color: 'var(--accent-rose)', display: 'flex', alignItems: 'center', gap: '10px' }}
              >
                {isSigningOut ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <AetherSpinner size={14} inline color="var(--accent-rose)" />
                    <span>Signing Out...</span>
                  </div>
                ) : (
                  <>
                    <LogOut size={16} />
                    <span>Sign Out</span>
                  </>
                )}
              </button>
            </>
          ) : (
            <button 
              className="nav-drawer-link"
              onClick={() => handleNav('auth')}
            >
              <User size={16} /> Sign In
            </button>
          )}
        </div>
      </div>
    </>
  );
}
