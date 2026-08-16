import React, { useState, useEffect } from 'react';
import { 
  HardDrive, Plus, Trash2, Clock, 
  Flame, RefreshCw, ArrowLeft, Search, Layers, ShieldCheck
} from 'lucide-react';
import { dropsApi } from '../services/api';
import AetherSpinner from '../components/AetherSpinner';

export function UserDashboardPage({ onNavigate, onOpenDrop, userProfile, addToast }) {
  const [drops, setDrops] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [purgingId, setPurgingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    setIsLoading(true);
    try {
      const res = await dropsApi.getMyDrops();
      if (res.success && res.drops) {
        setDrops(res.drops);
      }
    } catch (e) {
      console.warn('API fetch user drops error:', e.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteDrop = async (id, pin) => {
    setPurgingId(id);
    try {
      await dropsApi.deleteDrop(id);
      setDrops(prev => prev.filter(d => d.id !== id));
      addToast(`Payload [PIN: ${pin}] successfully purged from your personal vault.`, 'info');
    } catch (e) {
      addToast(e.message || 'Failed to delete drop', 'error');
    } finally {
      setPurgingId(null);
    }
  };

  const totalUsedBytes = drops.reduce((acc, d) => acc + (d.totalSizeBytes || 0), 0);
  const storageUsedMB = (totalUsedBytes / (1024 * 1024)).toFixed(2);

  const filteredDrops = drops.filter(d => 
    (d.pin || '').includes(searchQuery) ||
    (d.textTitle || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div style={{ maxWidth: '1180px', margin: '0 auto', padding: 'clamp(20px, 4vw, 30px) clamp(14px, 3vw, 24px) 80px' }}>
      
      {/* Top Header & Breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
        <button 
          onClick={() => onNavigate('landing')}
          className="btn-pill btn-pill-ghost"
          style={{ padding: '7px 18px', fontSize: '0.8125rem', display: 'inline-flex', alignItems: 'center', gap: '6px', borderRadius: 'var(--radius-full)' }}
        >
          <ArrowLeft size={14} />
          <span>Return to Home</span>
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent-emerald)', display: 'inline-block' }} />
          <span style={{ fontSize: '0.75rem', fontWeight: 750, color: 'var(--accent-emerald)' }}>Personal Vault Online</span>
        </div>
      </div>

      {/* User Welcome Banner */}
      <div 
        style={{
          background: 'linear-gradient(135deg, var(--accent-rose-soft), var(--bg-surface-elevated))',
          border: '1px solid var(--accent-rose-glow)',
          borderRadius: '24px',
          padding: 'clamp(20px, 4vw, 32px)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '20px',
          marginBottom: '28px',
          boxShadow: 'var(--glass-shadow)'
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px', flexWrap: 'wrap' }}>
            <span className="hero-pill-tag" style={{ fontSize: '0.6875rem' }}>
              PERSONAL WORKSPACE
            </span>
            <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
              Protected with End-to-End Relay Keys
            </span>
          </div>
          <h1 style={{ fontSize: 'clamp(1.5rem, 3.5vw, 2rem)', fontWeight: 850, letterSpacing: '-0.03em', color: 'var(--text-primary)', lineHeight: 1.2 }}>
            Welcome back, {userProfile?.username || 'Vault User'}
          </h1>
          <p style={{ fontSize: 'clamp(0.8125rem, 1.5vw, 0.9375rem)', color: 'var(--text-secondary)', marginTop: '6px' }}>
            Monitor your personal storage consumption, active relays, and download counters.
          </p>
        </div>

        {/* Action Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <button 
            className="btn-pill btn-pill-dark"
            onClick={onOpenDrop}
            style={{ padding: '10px 22px', fontSize: '0.875rem' }}
          >
            <Plus size={16} />
            <span>Create Relay</span>
          </button>

          {userProfile?.role === 'admin' && (
            <button 
              className="btn-pill btn-pill-ghost"
              onClick={() => onNavigate('admin')}
              style={{ color: 'var(--accent-rose)', border: '1px solid var(--accent-rose-glow)', padding: '10px 20px', fontSize: '0.875rem' }}
            >
              <ShieldCheck size={16} />
              <span>Admin Console</span>
            </button>
          )}
        </div>
      </div>

      {/* Storage & Telemetry Widgets Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '18px', marginBottom: '32px' }}>
        
        {/* Personal Storage Consumed */}
        <div className="glass-widget-card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-secondary)' }}>Storage Consumed</span>
            <HardDrive size={18} color="var(--accent-rose)" />
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 850, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
            {storageUsedMB} <span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>MB</span>
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--accent-emerald)', marginTop: '6px', fontWeight: 650 }}>
            ● Zero Egress Fees Active
          </div>
        </div>

        {/* Active Drops Count */}
        <div className="glass-widget-card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-secondary)' }}>Active Drops</span>
            <Layers size={18} color="var(--accent-amber)" />
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 850, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
            {drops.length}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '6px' }}>
            Protected by size-weighted decay
          </div>
        </div>

        {/* Minimum Buffer Guarantee */}
        <div className="glass-widget-card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-secondary)' }}>Safety Buffer</span>
            <Clock size={18} color="var(--accent-emerald)" />
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 850, color: 'var(--accent-emerald)', letterSpacing: '-0.02em' }}>
            15 Days Min
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '6px' }}>
            Guaranteed retention period
          </div>
        </div>

      </div>

      {/* Active Relays Directory Table */}
      <div 
        style={{
          background: 'var(--bg-surface)',
          border: '1px solid var(--glass-border-subtle)',
          borderRadius: '24px',
          overflow: 'hidden',
          boxShadow: 'var(--glass-shadow)'
        }}
      >
        {/* Table Header Controls */}
        <div style={{ padding: 'clamp(14px, 3vw, 20px) clamp(16px, 3vw, 28px)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--glass-border-subtle)', flexWrap: 'wrap', gap: '14px' }}>
          <div>
            <h2 style={{ fontSize: 'clamp(1.1rem, 2.5vw, 1.25rem)', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
              My Active Payloads & Relays
            </h2>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
              Encrypted payloads created in this account
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {/* Search Input */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'var(--bg-input)', padding: '8px 16px', borderRadius: 'var(--radius-full)', border: '1px solid var(--btn-outline-border)' }}>
              <Search size={15} color="var(--text-muted)" />
              <input 
                type="text" 
                placeholder="Search by PIN or title..." 
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                style={{ background: 'transparent', border: 'none', outline: 'none', color: 'var(--text-primary)', fontSize: '0.8125rem', width: '180px' }}
              />
            </div>

            <button 
              className="btn-pill btn-pill-ghost" 
              onClick={loadUserData} 
              style={{ padding: '8px 14px', borderRadius: 'var(--radius-full)' }}
              title="Refresh Drops"
            >
              <RefreshCw size={14} className={isLoading ? 'spin' : ''} />
            </button>
          </div>
        </div>

        {/* Drops Content */}
        <div>
          {isLoading ? (
            <div style={{ padding: '60px 24px', textAlign: 'center' }}>
              <AetherSpinner 
                size={32} 
                label="Accessing Personal Vault..." 
                sublabel="Querying active relays & decrypting zero-knowledge metadata" 
              />
            </div>
          ) : filteredDrops.length === 0 ? (
            <div style={{ padding: '64px 24px', textAlign: 'center', color: 'var(--text-muted)' }}>
              <HardDrive size={40} strokeWidth={1.5} style={{ opacity: 0.4, margin: '0 auto 14px' }} />
              <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>No active drops found</h3>
              <p style={{ fontSize: '0.875rem', marginBottom: '20px' }}>Ready to beam files or secure code snippets?</p>
              <button className="btn-pill btn-pill-dark" onClick={onOpenDrop}>
                <Plus size={16} />
                <span>Create Your First Drop</span>
              </button>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem', textAlign: 'left', minWidth: '700px' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--glass-border-subtle)', color: 'var(--text-secondary)', background: 'var(--bg-surface-elevated)' }}>
                    <th style={{ padding: '14px 24px' }}>PIN Code</th>
                    <th style={{ padding: '14px 16px' }}>Payload Title</th>
                    <th style={{ padding: '14px 16px' }}>Type</th>
                    <th style={{ padding: '14px 16px' }}>Size</th>
                    <th style={{ padding: '14px 16px' }}>Downloads</th>
                    <th style={{ padding: '14px 16px' }}>Expires In</th>
                    <th style={{ padding: '14px 24px', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDrops.map(drop => (
                    <tr key={drop.id} style={{ borderBottom: '1px solid var(--glass-border-subtle)' }}>
                      <td style={{ padding: '16px 24px', fontFamily: 'var(--font-mono)', fontWeight: 850, color: 'var(--accent-rose)', fontSize: '1rem' }}>
                        {drop.pin}
                      </td>
                      <td style={{ padding: '16px 16px' }}>
                        <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{drop.textTitle}</div>
                        {drop.burnAfterRead && (
                          <div style={{ fontSize: '0.6875rem', color: 'var(--accent-rose)', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                            <Flame size={10} /> Burn on 1st read
                          </div>
                        )}
                      </td>
                      <td style={{ padding: '16px 16px' }}>
                        <span style={{ 
                          fontSize: '0.6875rem', fontWeight: 800, padding: '3px 8px', borderRadius: '9999px',
                          background: drop.type === 'files' ? 'var(--accent-sky-soft)' : 'var(--accent-amber-soft)',
                          color: drop.type === 'files' ? 'var(--accent-sky)' : 'var(--accent-amber)'
                        }}>
                          {drop.type === 'files' ? `${drop.filesCount || (drop.files ? drop.files.length : 1)} FILE(S)` : 'TEXT / CODE'}
                        </span>
                      </td>
                      <td style={{ padding: '16px 16px', fontWeight: 650, color: 'var(--text-primary)' }}>
                        {((drop.totalSizeBytes || 0) / (1024 * 1024)).toFixed(2)} MB
                      </td>
                      <td style={{ padding: '16px 16px', color: 'var(--text-secondary)' }}>
                        {drop.downloadCount || 0} times
                      </td>
                      <td style={{ padding: '16px 16px', color: 'var(--text-secondary)', fontSize: '0.8125rem' }}>
                        <Clock size={13} style={{ display: 'inline', marginRight: '4px' }} />
                        {new Date(drop.expiresAt).toLocaleDateString()}
                      </td>
                      <td style={{ padding: '16px 24px', textAlign: 'right' }}>
                        <button 
                          className="btn-pill btn-pill-danger"
                          onClick={() => handleDeleteDrop(drop.id, drop.pin)}
                          disabled={purgingId === drop.id}
                          style={{ padding: '6px 12px', fontSize: '0.75rem', minWidth: '76px', justifyContent: 'center' }}
                          title="Purge Drop"
                        >
                          {purgingId === drop.id ? (
                            <AetherSpinner size={12} inline color="currentColor" />
                          ) : (
                            <>
                              <Trash2 size={14} />
                              <span>Purge</span>
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
export default UserDashboardPage;
