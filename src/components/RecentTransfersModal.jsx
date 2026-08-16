import React, { useEffect, useState } from 'react';
import { X, Clock, Trash2, File, FileText, ArrowUpRight, RefreshCw, Lock } from 'lucide-react';
import { dropsApi, getAuthToken } from '../services/api';
import AetherSpinner from './AetherSpinner';

export function RecentTransfersModal({ 
  isOpen, 
  onClose, 
  transfers = [], 
  currentUser,
  onDeleteTransfer, 
  onSelectTransfer, 
  addToast 
}) {
  const [remoteDrops, setRemoteDrops] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const token = getAuthToken();

  useEffect(() => {
    if (isOpen && token) {
      loadUserDrops();
    }
  }, [isOpen, token]);

  const loadUserDrops = async () => {
    setIsLoading(true);
    try {
      const res = await dropsApi.getMyDrops();
      if (res.success && res.drops) {
        setRemoteDrops(res.drops);
      }
    } catch (e) {
      console.warn('Could not load remote drops:', e.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (dropId) => {
    if (!currentUser) {
      addToast('Guests cannot delete relays. Sign in to manage your vault.', 'error');
      return;
    }

    setDeletingId(dropId);
    if (token) {
      try {
        await dropsApi.deleteDrop(dropId);
        setRemoteDrops(prev => prev.filter(d => d.id !== dropId));
      } catch (e) {
        console.warn('API delete failed, updating local state:', e.message);
      }
    }
    onDeleteTransfer(dropId);
    setDeletingId(null);
    addToast('Payload revoked and purged from storage.', 'info');
  };

  if (!isOpen) return null;

  const displayList = token && remoteDrops.length > 0 ? remoteDrops : transfers;
  const canDelete = Boolean(currentUser); // Guests cannot delete

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div 
        className="modal-card" 
        onClick={e => e.stopPropagation()} 
        style={{ 
          maxWidth: '580px',
          maxHeight: 'calc(100dvh - 40px)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden'
        }}
      >
        
        {/* Header */}
        <div style={{ padding: 'clamp(14px, 3vw, 20px) clamp(16px, 3vw, 28px) 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--glass-border-subtle)', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'var(--bg-input)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Clock size={18} color="var(--accent-rose)" />
            </div>
            <div>
              <h2 style={{ fontSize: 'clamp(1.1rem, 2.5vw, 1.25rem)', fontWeight: 800, color: 'var(--text-primary)' }}>
                Recent Relays
              </h2>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                {currentUser ? 'Encrypted drops in your authenticated vault' : 'Locally cached session transfers (Read-Only)'}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
            {currentUser && (
              <button 
                onClick={loadUserDrops}
                disabled={isLoading}
                className="btn-pill-ghost"
                style={{ padding: '6px', width: '34px', height: '34px', borderRadius: '50%' }}
                title="Refresh Vault"
              >
                <RefreshCw size={14} className={isLoading ? 'spin' : ''} />
              </button>
            )}
            <button 
              onClick={onClose}
              className="btn-pill-ghost"
              style={{ padding: '6px', width: '34px', height: '34px', borderRadius: '50%' }}
              aria-label="Close"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* List */}
        <div style={{ padding: 'clamp(16px, 3vw, 24px) clamp(16px, 3vw, 28px)', overflowY: 'auto', flex: 1, minHeight: 0 }}>
          {isLoading ? (
            <div style={{ textAlign: 'center', padding: '40px 0' }}>
              <AetherSpinner size={32} />
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginTop: '12px' }}>Loading encrypted vault transfers...</p>
            </div>
          ) : displayList.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
              <Clock size={36} strokeWidth={1.5} style={{ marginBottom: '10px', opacity: 0.5 }} />
              <p style={{ fontSize: '0.875rem' }}>No recent transfers yet. Create a drop to get started.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {displayList.map(item => (
                <div 
                  key={item.id}
                  style={{
                    padding: '12px 14px', background: 'var(--bg-input)',
                    borderRadius: '14px', border: '1px solid var(--glass-border-subtle)',
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', overflow: 'hidden', minWidth: 0 }}>
                    <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: 'var(--bg-surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--glass-border-subtle)', flexShrink: 0 }}>
                      {item.type === 'files' ? <File size={18} color="var(--accent-rose)" /> : <FileText size={18} color="var(--accent-rose)" />}
                    </div>
                    <div style={{ overflow: 'hidden', minWidth: 0 }}>
                      <div style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-primary)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                        {item.type === 'files' ? `${item.filesCount || item.files?.length || 1} File(s) (${((item.totalSizeBytes || item.totalSize || 0) / (1024 * 1024)).toFixed(2)} MB)` : item.textTitle}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
                        <span>PIN: <strong className="font-mono" style={{ color: 'var(--text-primary)' }}>{item.pin}</strong></span>
                        <span>·</span>
                        <span>{((item.totalSizeBytes || item.totalSize || 0) / 1024).toFixed(0)} KB</span>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                    <button 
                      className="btn-pill btn-pill-ghost"
                      onClick={() => { onSelectTransfer(item); onClose(); }}
                      style={{ padding: '6px 12px', fontSize: '0.75rem' }}
                    >
                      <span>View</span>
                      <ArrowUpRight size={12} />
                    </button>

                    {/* RBAC: Only authenticated users/admins can delete items */}
                    {canDelete && (
                      <button 
                        onClick={() => handleDelete(item.id)}
                        disabled={deletingId === item.id}
                        style={{ background: 'transparent', border: 'none', color: 'var(--accent-rose)', cursor: 'pointer', padding: '6px', borderRadius: '6px', minWidth: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                        title="Purge Now"
                      >
                        {deletingId === item.id ? (
                          <AetherSpinner size={14} inline color="var(--accent-rose)" />
                        ) : (
                          <Trash2 size={16} />
                        )}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{ padding: '12px clamp(16px, 3vw, 28px)', background: 'var(--bg-surface-elevated)', borderTop: '1px solid var(--glass-border-subtle)', textAlign: 'center', flexShrink: 0 }}>
          <button className="btn-pill btn-pill-ghost" onClick={onClose} style={{ width: '100%' }}>
            Done
          </button>
        </div>

      </div>
    </div>
  );
}
