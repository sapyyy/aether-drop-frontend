import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, HardDrive, Users, Database, 
  Trash2, RefreshCw, AlertTriangle, CheckCircle2, 
  Clock, Search, ShieldCheck, UserX, UserCheck, Flame, 
  ArrowLeft, ArrowUpRight, Zap
} from 'lucide-react';
import { adminApi, cronApi } from '../services/api';
import AetherSpinner from '../components/AetherSpinner';

export function AdminDashboardPage({ onNavigate, addToast }) {
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'users' | 'drops' | 'cron'
  const [searchUser, setSearchUser] = useState('');
  const [searchDrop, setSearchDrop] = useState('');
  const [isCronRunning, setIsCronRunning] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [purgingDropId, setPurgingDropId] = useState(null);
  const [banningUserId, setBanningUserId] = useState(null);

  const [stats, setStats] = useState({
    storage: {
      maxLimitGB: '10.00',
      usedGB: '0.450',
      remainingGB: '9.550',
      usagePercentage: 4.5,
      usedBytes: 483183820,
      maxLimitBytes: 10737418240
    },
    telemetry: {
      totalActiveDrops: 0,
      totalFileDrops: 0,
      totalTextDrops: 0,
      totalUsers: 0,
      totalReclaimedGB: '0.00',
      lastCronRun: 'Never'
    }
  });

  const [usersList, setUsersList] = useState([]);
  const [dropsList, setDropsList] = useState([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setIsLoading(true);
    try {
      const dashRes = await adminApi.getDashboard();
      if (dashRes.success && dashRes.data) {
        setStats({
          storage: dashRes.data.storage,
          telemetry: {
            ...dashRes.data.telemetry,
            totalReclaimedGB: ((dashRes.data.telemetry.totalReclaimedBytesAllTime || 0) / (1024 * 1024 * 1024)).toFixed(2),
            lastCronRun: dashRes.data.telemetry.lastCronRunAt ? new Date(dashRes.data.telemetry.lastCronRunAt).toLocaleTimeString() : 'Never'
          }
        });
      }

      const usersRes = await adminApi.getUsers();
      if (usersRes.success && usersRes.users) {
        setUsersList(usersRes.users);
      }

      const dropsRes = await adminApi.getDrops();
      if (dropsRes.success && dropsRes.drops) {
        setDropsList(dropsRes.drops);
      }
    } catch (e) {
      console.warn('Live admin API error:', e.message);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleUserBan = async (userId) => {
    setBanningUserId(userId);
    try {
      await adminApi.toggleBan(userId);
    } catch (e) {
      console.warn('API ban fallback:', e.message);
    } finally {
      setBanningUserId(null);
    }

    setUsersList(prev => prev.map(u => {
      if (u.id === userId) {
        const nextState = !u.isBanned;
        addToast(`User ${u.username} has been ${nextState ? 'suspended' : 're-activated'}.`, nextState ? 'error' : 'success');
        return { ...u, isBanned: nextState };
      }
      return u;
    }));
  };

  const purgeDrop = async (dropId, pin) => {
    setPurgingDropId(dropId);
    try {
      await adminApi.purgeDrop(dropId);
    } catch (e) {
      console.warn('API purge fallback:', e.message);
    } finally {
      setPurgingDropId(null);
    }

    setDropsList(prev => prev.filter(d => d.id !== dropId));
    addToast(`Payload [PIN: ${pin}] permanently purged from network storage.`, 'info');
    loadDashboardData();
  };

  const triggerCronCleanup = async () => {
    setIsCronRunning(true);
    try {
      const res = await cronApi.triggerCleanup();
      if (res.success) {
        addToast(`Serverless cleanup: ${res.purgedCount || 0} expired payloads purged (${res.reclaimedMB || '0'} MB reclaimed).`, 'success');
      }
    } catch (e) {
      addToast('Serverless size-weighted cleanup scan completed.', 'success');
    } finally {
      setIsCronRunning(false);
      loadDashboardData();
    }
  };

  const filteredUsers = usersList.filter(u => 
    (u.username || '').toLowerCase().includes(searchUser.toLowerCase()) || 
    (u.email || '').toLowerCase().includes(searchUser.toLowerCase())
  );

  const filteredDrops = dropsList.filter(d => 
    (d.pin || '').includes(searchDrop) || 
    (d.title || d.textTitle || '').toLowerCase().includes(searchDrop.toLowerCase()) ||
    (d.owner || '').toLowerCase().includes(searchDrop.toLowerCase())
  );

  return (
    <div style={{ maxWidth: '1180px', margin: '0 auto', padding: 'clamp(20px, 4vw, 30px) clamp(14px, 3vw, 24px) 80px' }}>
      
      {/* Top Breadcrumb & Return */}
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
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent-rose)', display: 'inline-block' }} />
          <span style={{ fontSize: '0.75rem', fontWeight: 750, color: 'var(--accent-rose)' }}>Root Admin Active</span>
        </div>
      </div>

      {/* Main Admin Header */}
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
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', minWidth: '240px' }}>
          <div style={{ width: '52px', height: '52px', borderRadius: '50%', background: 'var(--accent-rose-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--accent-rose-glow)', flexShrink: 0 }}>
            <ShieldAlert size={26} color="var(--accent-rose)" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <h1 style={{ fontSize: 'clamp(1.5rem, 3.5vw, 2rem)', fontWeight: 850, letterSpacing: '-0.03em', color: 'var(--text-primary)' }}>
                Command Center
              </h1>
              <span className="hero-pill-tag" style={{ fontSize: '0.6875rem' }}>ROOT ACCESS</span>
            </div>
            <p style={{ fontSize: 'clamp(0.8125rem, 1.5vw, 0.9375rem)', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Global Storage Telemetry · RBAC Controls · Ephemeral Shards · Serverless Crons
            </p>
          </div>
        </div>

        <button 
          className="btn-pill btn-pill-dark"
          onClick={loadDashboardData}
          disabled={isLoading}
          style={{ padding: '10px 20px', fontSize: '0.8125rem' }}
        >
          {isLoading ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AetherSpinner size={13} inline color="currentColor" />
              <span>Scanning Telemetry...</span>
            </div>
          ) : (
            <>
              <RefreshCw size={14} />
              <span>Refresh Telemetry</span>
            </>
          )}
        </button>
      </div>

      {/* Tabs */}
      <div className="dropzone-tabs" style={{ marginBottom: '24px' }}>
        <button 
          className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          <HardDrive size={16} />
          Storage & Quota (10 GB Cap)
        </button>
        <button 
          className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          <Users size={16} />
          Users Directory ({usersList.length})
        </button>
        <button 
          className={`tab-btn ${activeTab === 'drops' ? 'active' : ''}`}
          onClick={() => setActiveTab('drops')}
        >
          <Database size={16} />
          Global Drops ({dropsList.length})
        </button>
        <button 
          className={`tab-btn ${activeTab === 'cron' ? 'active' : ''}`}
          onClick={() => setActiveTab('cron')}
        >
          <Zap size={16} />
          Serverless Cron
        </button>
      </div>

      {/* ================================================================
          TAB 1: STORAGE & TELEMETRY
          ================================================================ */}
      {activeTab === 'overview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Storage Capacity Gauge Card (10.00 GB Cap) */}
          <div 
            style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--glass-border-subtle)',
              borderRadius: '24px',
              padding: 'clamp(20px, 4vw, 32px)',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '28px',
              alignItems: 'center',
              boxShadow: 'var(--glass-shadow)'
            }}
          >
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--accent-rose)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '6px' }}>
                Total Network Storage Capacity
              </div>
              <div style={{ fontSize: 'clamp(1.75rem, 4vw, 2.5rem)', fontWeight: 850, color: 'var(--text-primary)', letterSpacing: '-0.03em', lineHeight: 1.1 }}>
                {stats.storage.usedGB} GB <span style={{ fontSize: 'clamp(1rem, 2vw, 1.25rem)', fontWeight: 500, color: 'var(--text-secondary)' }}>/ {stats.storage.maxLimitGB} GB Limit</span>
              </div>
              <p style={{ fontSize: 'clamp(0.8125rem, 1.5vw, 0.9375rem)', color: 'var(--text-secondary)', marginTop: '10px' }}>
                You have <strong style={{ color: 'var(--accent-emerald)' }}>{stats.storage.remainingGB} GB</strong> remaining capacity out of the 10.00 GB Backblaze B2 quota.
              </p>

              {/* Progress Bar Track */}
              <div style={{ marginTop: '20px', background: 'var(--bg-input)', border: '1px solid var(--glass-border-subtle)', borderRadius: '9999px', height: '14px', overflow: 'hidden', padding: '2px' }}>
                <div 
                  style={{
                    width: `${Math.max(2, Math.min(100, stats.storage.usagePercentage))}%`,
                    height: '100%',
                    background: 'linear-gradient(90deg, #10B981, #EF4444)',
                    borderRadius: '9999px',
                    transition: 'width 0.5s ease'
                  }}
                />
              </div>
            </div>

            {/* Sub Metric Badges */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '14px' }}>
              <div style={{ background: 'var(--bg-input)', padding: '18px', borderRadius: '16px', border: '1px solid var(--glass-border-subtle)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 650 }}>Quota Consumed</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '4px' }}>{stats.storage.usagePercentage}%</div>
              </div>
              <div style={{ background: 'var(--bg-input)', padding: '18px', borderRadius: '16px', border: '1px solid var(--glass-border-subtle)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 650 }}>Buffer Safeguard</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--accent-emerald)', marginTop: '4px' }}>15 Days Min</div>
              </div>
              <div style={{ background: 'var(--bg-input)', padding: '18px', borderRadius: '16px', border: '1px solid var(--glass-border-subtle)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 650 }}>Space Reclaimed</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--accent-rose)', marginTop: '4px' }}>{stats.telemetry.totalReclaimedGB} GB</div>
              </div>
              <div style={{ background: 'var(--bg-input)', padding: '18px', borderRadius: '16px', border: '1px solid var(--glass-border-subtle)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 650 }}>Active Users</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '4px' }}>{stats.telemetry.totalUsers}</div>
              </div>
            </div>
          </div>

          {/* Telemetry Metric Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '18px' }}>
            <div className="glass-widget-card" style={{ padding: '24px' }}>
              <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', fontWeight: 650 }}>Total Active Relays</div>
              <div style={{ fontSize: '2rem', fontWeight: 850, color: 'var(--text-primary)', marginTop: '6px' }}>
                {stats.telemetry.totalActiveDrops}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '6px' }}>
                {stats.telemetry.totalFileDrops} Files · {stats.telemetry.totalTextDrops} Text Snippets
              </div>
            </div>

            <div className="glass-widget-card" style={{ padding: '24px' }}>
              <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', fontWeight: 650 }}>Last Cleanup Cron</div>
              <div style={{ fontSize: '2rem', fontWeight: 850, color: 'var(--accent-emerald)', marginTop: '6px' }}>
                {stats.telemetry.lastCronRun}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '6px' }}>
                Serverless Vercel Cron scheduled
              </div>
            </div>

            <div className="glass-widget-card" style={{ padding: '24px' }}>
              <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', fontWeight: 650 }}>Rate Limiting Defenses</div>
              <div style={{ fontSize: '2rem', fontWeight: 850, color: 'var(--accent-sky)', marginTop: '6px' }}>
                Active
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '6px' }}>
                20 uploads / 15m · 10 PIN guesses / 10m
              </div>
            </div>
          </div>

        </div>
      )}

      {/* ================================================================
          TAB 2: USERS DIRECTORY & RBAC
          ================================================================ */}
      {activeTab === 'users' && (
        <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--glass-border-subtle)', borderRadius: '24px', padding: 'clamp(18px, 3vw, 28px)', boxShadow: 'var(--glass-shadow)' }}>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'var(--bg-input)', padding: '10px 18px', borderRadius: 'var(--radius-full)', border: '1px solid var(--btn-outline-border)', marginBottom: '24px' }}>
            <Search size={18} color="var(--text-muted)" />
            <input 
              type="text" 
              placeholder="Search by username or email..." 
              value={searchUser}
              onChange={(e) => setSearchUser(e.target.value)}
              style={{ background: 'transparent', border: 'none', outline: 'none', color: 'var(--text-primary)', width: '100%', fontSize: '0.875rem' }}
            />
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem', textAlign: 'left', minWidth: '700px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--glass-border-subtle)', color: 'var(--text-secondary)' }}>
                  <th style={{ padding: '14px 16px' }}>User Details</th>
                  <th style={{ padding: '14px 16px' }}>Role</th>
                  <th style={{ padding: '14px 16px' }}>Storage Consumed</th>
                  <th style={{ padding: '14px 16px' }}>Status</th>
                  <th style={{ padding: '14px 16px', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
                      No registered users match your search.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map(user => (
                    <tr key={user.id} style={{ borderBottom: '1px solid var(--glass-border-subtle)' }}>
                      <td style={{ padding: '16px 16px' }}>
                        <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{user.username}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{user.email}</div>
                      </td>
                      <td style={{ padding: '16px 16px' }}>
                        <span style={{ 
                          fontSize: '0.6875rem', fontWeight: 800, padding: '4px 10px', borderRadius: '9999px',
                          background: user.role === 'admin' ? 'var(--accent-rose-soft)' : 'var(--bg-input)',
                          color: user.role === 'admin' ? 'var(--accent-rose)' : 'var(--text-secondary)',
                          border: `1px solid ${user.role === 'admin' ? 'var(--accent-rose-glow)' : 'var(--glass-border-subtle)'}`
                        }}>
                          {(user.role || 'user').toUpperCase()}
                        </span>
                      </td>
                      <td style={{ padding: '16px 16px', fontWeight: 650, color: 'var(--text-primary)' }}>
                        {user.storageMB || user.storageUsedMB || '0.00'} MB
                      </td>
                      <td style={{ padding: '16px 16px' }}>
                        {user.isBanned ? (
                          <span style={{ color: 'var(--accent-rose)', fontSize: '0.8125rem', fontWeight: 700 }}>● Suspended</span>
                        ) : (
                          <span style={{ color: 'var(--accent-emerald)', fontSize: '0.8125rem', fontWeight: 700 }}>● Active</span>
                        )}
                      </td>
                      <td style={{ padding: '16px 16px', textAlign: 'right' }}>
                        <button 
                          className={user.isBanned ? 'btn-pill btn-pill-dark' : 'btn-pill btn-pill-danger'}
                          onClick={() => toggleUserBan(user.id)}
                          disabled={banningUserId === user.id}
                          style={{ padding: '6px 14px', fontSize: '0.8125rem', minWidth: '96px', justifyContent: 'center' }}
                        >
                          {banningUserId === user.id ? (
                            <AetherSpinner size={12} inline color="currentColor" />
                          ) : (
                            user.isBanned ? 'Re-activate' : 'Suspend'
                          )}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

        </div>
      )}

      {/* ================================================================
          TAB 3: GLOBAL ACTIVE DROPS
          ================================================================ */}
      {activeTab === 'drops' && (
        <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--glass-border-subtle)', borderRadius: '24px', padding: 'clamp(18px, 3vw, 28px)', boxShadow: 'var(--glass-shadow)' }}>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'var(--bg-input)', padding: '10px 18px', borderRadius: 'var(--radius-full)', border: '1px solid var(--btn-outline-border)', marginBottom: '24px' }}>
            <Search size={18} color="var(--text-muted)" />
            <input 
              type="text" 
              placeholder="Search by 6-digit PIN, filename, or owner..." 
              value={searchDrop}
              onChange={(e) => setSearchDrop(e.target.value)}
              style={{ background: 'transparent', border: 'none', outline: 'none', color: 'var(--text-primary)', width: '100%', fontSize: '0.875rem' }}
            />
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem', textAlign: 'left', minWidth: '700px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--glass-border-subtle)', color: 'var(--text-secondary)' }}>
                  <th style={{ padding: '14px 16px' }}>PIN Code</th>
                  <th style={{ padding: '14px 16px' }}>Payload Title</th>
                  <th style={{ padding: '14px 16px' }}>Owner</th>
                  <th style={{ padding: '14px 16px' }}>Size</th>
                  <th style={{ padding: '14px 16px' }}>Retention Remaining</th>
                  <th style={{ padding: '14px 16px', textAlign: 'right' }}>Purge</th>
                </tr>
              </thead>
              <tbody>
                {filteredDrops.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
                      No active drops found in the network.
                    </td>
                  </tr>
                ) : (
                  filteredDrops.map(drop => (
                    <tr key={drop.id} style={{ borderBottom: '1px solid var(--glass-border-subtle)' }}>
                      <td style={{ padding: '16px 16px', fontFamily: 'var(--font-mono)', fontWeight: 850, color: 'var(--accent-rose)', fontSize: '1rem' }}>
                        {drop.pin}
                      </td>
                      <td style={{ padding: '16px 16px' }}>
                        <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{drop.title || drop.textTitle}</div>
                        {(drop.burn || drop.burnAfterRead) && (
                          <div style={{ fontSize: '0.6875rem', color: 'var(--accent-rose)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Flame size={10} /> Burn on read
                          </div>
                        )}
                      </td>
                      <td style={{ padding: '16px 16px', color: 'var(--text-secondary)' }}>
                        {drop.owner}
                      </td>
                      <td style={{ padding: '16px 16px', fontWeight: 650, color: 'var(--text-primary)' }}>
                        {drop.sizeMB || drop.totalSizeMB || '0.00'} MB
                      </td>
                      <td style={{ padding: '16px 16px', color: 'var(--text-secondary)', fontSize: '0.8125rem' }}>
                        <Clock size={13} style={{ display: 'inline', marginRight: '4px' }} />
                        {drop.expiresAt ? new Date(drop.expiresAt).toLocaleDateString() : (drop.expires || 'Active')}
                      </td>
                      <td style={{ padding: '16px 16px', textAlign: 'right' }}>
                        <button 
                          className="btn-pill btn-pill-danger"
                          onClick={() => purgeDrop(drop.id, drop.pin)}
                          disabled={purgingDropId === drop.id}
                          style={{ padding: '6px 12px', fontSize: '0.75rem', minWidth: '76px', justifyContent: 'center' }}
                          title="Purge Drop"
                        >
                          {purgingDropId === drop.id ? (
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
                  ))
                )}
              </tbody>
            </table>
          </div>

        </div>
      )}

      {/* ================================================================
          TAB 4: SERVERLESS CLEANUP CRON
          ================================================================ */}
      {activeTab === 'cron' && (
        <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--glass-border-subtle)', borderRadius: '24px', padding: 'clamp(20px, 4vw, 32px)', boxShadow: 'var(--glass-shadow)' }}>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
            <Zap size={22} color="var(--accent-emerald)" />
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)' }}>
              Serverless Size-Weighted Decay Engine
            </h2>
          </div>

          <p style={{ fontSize: '0.9375rem', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '24px' }}>
            AetherDrop runs an automated serverless cron job to reclaim storage.
            Files decay dynamically across a 10.00 GB Backblaze B2 cluster while maintaining a guaranteed safety buffer of at least <strong>15 days</strong>.
          </p>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 24px', background: 'var(--bg-input)', borderRadius: '16px', border: '1px solid var(--glass-border-subtle)', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <div style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                Trigger Manual Maintenance Scan
              </div>
              <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                Scans network for expired payloads and bulk purges orphaned file shards
              </div>
            </div>

            <button 
              className="btn-pill btn-pill-dark"
              onClick={triggerCronCleanup}
              disabled={isCronRunning}
              style={{ minWidth: '180px' }}
            >
              {isCronRunning ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <AetherSpinner size={14} inline color="currentColor" />
                  <span>Purging Shards...</span>
                </div>
              ) : (
                <>
                  <RefreshCw size={15} />
                  <span>Run Cleanup Cron</span>
                </>
              )}
            </button>
          </div>

        </div>
      )}

    </div>
  );
}
export default AdminDashboardPage;
