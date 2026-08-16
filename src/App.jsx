import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { DropDeckModal } from './components/DropDeckModal';
import { TransferSuccessModal } from './components/TransferSuccessModal';
import { ReceiveModal } from './components/ReceiveModal';
import { RecentTransfersModal } from './components/RecentTransfersModal';
import { ToastContainer } from './components/Toast';
import { TacticalDarkCanvas } from './components/TacticalDarkCanvas';

// Dedicated Pages
import { LandingPage } from './pages/LandingPage';
import { GuestRelayPage } from './pages/GuestRelayPage';
import { AuthPage } from './pages/AuthPage';
import { UserDashboardPage } from './pages/UserDashboardPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

import { getSavedUser, authApi, clearAuthSession, getAuthToken } from './services/api';

const STORAGE_KEY = 'aether_transfers_vault';
const THEME_KEY = 'aether_theme';

export function App() {
  // Dark mode default
  const [theme, setTheme] = useState(() => {
    try {
      const savedTheme = localStorage.getItem(THEME_KEY);
      if (savedTheme) return savedTheme;
    } catch (e) {
      console.error(e);
    }
    return 'dark';
  });

  // Current page routing: 'landing' | 'guest' | 'auth' | 'user' | 'admin'
  const [currentPage, setCurrentPage] = useState(() => {
    const hash = window.location.hash.replace(/^#\/?/, '');
    if (hash === 'guest' || hash === 'drop') return 'guest';
    if (hash === 'auth') return 'auth';
    if (hash === 'user' || hash === 'vault') return 'user';
    if (hash === 'admin') return 'admin';
    return 'landing';
  });

  // Current authenticated user session
  const [currentUser, setCurrentUser] = useState(() => getSavedUser());

  const [transfers, setTransfers] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return Array.isArray(parsed) ? parsed.filter(t => !t.id?.startsWith('seed_')) : [];
      }
    } catch (e) {
      console.error(e);
    }
    return [];
  });

  const [isDropOpen, setIsDropOpen] = useState(false);
  const [isReceiveOpen, setIsReceiveOpen] = useState(false);
  const [isRecentOpen, setIsRecentOpen] = useState(false);
  const [activeTransfer, setActiveTransfer] = useState(null);
  const [initialReceivePin, setInitialReceivePin] = useState('');
  const [toasts, setToasts] = useState([]);

  // Sync data-theme attribute on document root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Validate session on load
  useEffect(() => {
    const token = getAuthToken();
    if (token) {
      authApi.getMe()
        .then(res => {
          if (res.success && res.user) {
            setCurrentUser(res.user);
          }
        })
        .catch(() => {
          clearAuthSession();
          setCurrentUser(null);
        });
    }
  }, []);

  // Save transfers to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(transfers));
    } catch (e) {
      console.error(e);
    }
  }, [transfers]);

  // Scroll-reveal IntersectionObserver for motion animations
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );

    const revealEls = document.querySelectorAll('.reveal, .reveal-stagger');
    revealEls.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  });

  // Hash Navigation Listener
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace(/^#\/?/, '');
      const activeUser = currentUser || getSavedUser();
      
      if (hash.includes('pin=')) {
        const pin = hash.split('pin=')[1]?.replace(/[^0-9]/g, '');
        if (pin && pin.length === 6) {
          setInitialReceivePin(pin);
          setIsReceiveOpen(true);
        }
      } else if (hash === 'guest' || hash === 'drop') {
        setCurrentPage('guest');
      } else if (hash === 'auth') {
        setCurrentPage('auth');
      } else if (hash === 'user' || hash === 'vault') {
        if (!activeUser) {
          setCurrentPage('auth');
        } else {
          setCurrentPage('user');
        }
      } else if (hash === 'admin') {
        if (!activeUser || activeUser.role !== 'admin') {
          setCurrentPage('auth');
        } else {
          setCurrentPage('admin');
        }
      } else {
        setCurrentPage('landing');
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [currentUser]);

  // Navigate Helper with hash sync & robust role-based protection
  const navigateTo = (page, explicitUser = null) => {
    const activeUser = explicitUser || currentUser || getSavedUser();

    if (page === 'user' && !activeUser) {
      addToast('Please sign in to access your personal vault.', 'info');
      setCurrentPage('auth');
      window.location.hash = '#auth';
      return;
    }
    if (page === 'admin' && activeUser?.role !== 'admin') {
      addToast('Admin root privileges required for Command Center.', 'error');
      setCurrentPage('auth');
      window.location.hash = '#auth';
      return;
    }

    setCurrentPage(page);
    window.location.hash = `#${page === 'landing' ? '' : page}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // View Transitions API - Cinematic Diagonal Shutter Wipe Animation
  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';

    if (!document.startViewTransition) {
      setTheme(nextTheme);
      document.documentElement.setAttribute('data-theme', nextTheme);
      try { localStorage.setItem(THEME_KEY, nextTheme); } catch(err){}
      return;
    }

    const transition = document.startViewTransition(() => {
      setTheme(nextTheme);
      document.documentElement.setAttribute('data-theme', nextTheme);
      try { localStorage.setItem(THEME_KEY, nextTheme); } catch(err){}
    });

    transition.ready.then(() => {
      document.documentElement.animate(
        [
          {
            clipPath: 'polygon(100% 0, 100% 0, 100% 100%, 100% 100%)',
            filter: 'blur(8px)',
            opacity: 0.7
          },
          {
            clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)',
            filter: 'blur(0px)',
            opacity: 1
          }
        ],
        {
          duration: 550,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          pseudoElement: '::view-transition-new(root)'
        }
      );
    });
  };

  // Global Clipboard Paste Listener (Ctrl+V anywhere on page)
  useEffect(() => {
    const handlePaste = (e) => {
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) {
        return;
      }

      if (e.clipboardData) {
        const items = e.clipboardData.items;
        for (let i = 0; i < items.length; i++) {
          if (items[i].kind === 'file' || items[i].kind === 'string') {
            setIsDropOpen(true);
            addToast('Clipboard content detected! Opening Drop Deck.', 'info');
            break;
          }
        }
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, []);

  const addToast = (message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const handleCreatedTransfer = (newTransfer) => {
    setTransfers(prev => [newTransfer, ...prev]);
    setActiveTransfer(newTransfer);
  };

  const handleDeleteTransfer = (id) => {
    setTransfers(prev => prev.filter(t => t.id !== id));
  };

  const handleBurnTransfer = (id) => {
    setTransfers(prev => prev.filter(t => t.id !== id));
    addToast('Ephemeral item has been burned and purged from storage.', 'info');
  };

  const handleLogout = () => {
    clearAuthSession();
    setCurrentUser(null);
    navigateTo('landing');
    addToast('Signed out of session.', 'info');
  };

  return (
    <div className="app-container">
      {/* Light Mode: Sunlit Scenic Backdrop */}
      <div className="scenic-landscape-bg" />

      {/* Dark Mode: Tactical Map Grid Canvas with Soft Perimeter Flares */}
      <TacticalDarkCanvas />

      {/* Navigation Bar with Upper-Right Profile Dropdown */}
      <Navbar 
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenDrop={() => setIsDropOpen(true)}
        onOpenReceive={() => setIsReceiveOpen(true)}
        onOpenRecent={() => setIsRecentOpen(true)}
        onNavigate={navigateTo}
        currentPage={currentPage}
        currentUser={currentUser}
        onLogout={handleLogout}
      />

      {/* Main Routed Page Content */}
      <main style={{ minHeight: '80vh' }}>
        
        {/* 1. PUBLIC LANDING PAGE */}
        {currentPage === 'landing' && (
          <LandingPage 
            onNavigate={navigateTo}
            onOpenDrop={() => setIsDropOpen(true)}
            onOpenReceive={() => setIsReceiveOpen(true)}
            completedDropsCount={transfers.length}
          />
        )}

        {/* 2. DEDICATED GUEST TERMINAL */}
        {currentPage === 'guest' && (
          <GuestRelayPage 
            onNavigate={navigateTo}
            addToast={addToast}
            onCreatedTransfer={handleCreatedTransfer}
            transfers={transfers}
            onBurnTransfer={handleBurnTransfer}
          />
        )}

        {/* 3. DEDICATED AUTH PAGE (LOGIN / REGISTER) */}
        {currentPage === 'auth' && (
          <AuthPage 
            onNavigate={navigateTo}
            onAuthSuccess={(user) => {
              setCurrentUser(user);
              navigateTo(user.role === 'admin' ? 'admin' : 'user', user);
            }}
            addToast={addToast}
          />
        )}

        {/* 4. DEDICATED USER DASHBOARD / VAULT */}
        {currentPage === 'user' && (
          <UserDashboardPage 
            currentUser={currentUser}
            onNavigate={navigateTo}
            onOpenDrop={() => setIsDropOpen(true)}
            addToast={addToast}
          />
        )}

        {/* 5. DEDICATED ADMIN COMMAND CENTER */}
        {currentPage === 'admin' && (
          <AdminDashboardPage 
            onNavigate={navigateTo}
            addToast={addToast}
          />
        )}

      </main>

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={removeToast} />

      {/* Drop Deck Modal (50MB Files & Text Snippets) */}
      <DropDeckModal 
        isOpen={isDropOpen}
        onClose={() => setIsDropOpen(false)}
        onCreatedTransfer={handleCreatedTransfer}
        addToast={addToast}
      />

      {/* Transfer Success Card (6-digit PIN, QR, countdown) */}
      <TransferSuccessModal 
        transfer={activeTransfer}
        onClose={() => setActiveTransfer(null)}
        addToast={addToast}
      />

      {/* Receive by PIN Punch Modal */}
      <ReceiveModal 
        isOpen={isReceiveOpen}
        onClose={() => {
          setIsReceiveOpen(false);
          setInitialReceivePin('');
        }}
        transfers={transfers}
        onBurnTransfer={handleBurnTransfer}
        addToast={addToast}
        initialPin={initialReceivePin}
      />

      {/* Recent Transfers Drawer (Enforces Guest Read-Only vs User/Admin Deletes) */}
      <RecentTransfersModal 
        isOpen={isRecentOpen}
        onClose={() => setIsRecentOpen(false)}
        transfers={transfers}
        currentUser={currentUser}
        onDeleteTransfer={handleDeleteTransfer}
        onSelectTransfer={(t) => setActiveTransfer(t)}
        addToast={addToast}
      />

    </div>
  );
}
export default App;
