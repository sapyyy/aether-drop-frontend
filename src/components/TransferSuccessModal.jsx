import React, { useEffect, useState } from 'react';
import { X, Copy, Check, QrCode, Clock, Flame, ShieldCheck, Zap } from 'lucide-react';
import QRCodeLib from 'qrcode';

export function TransferSuccessModal({ transfer, onClose, addToast }) {
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedPin, setCopiedPin] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState('');

  const shareUrl = `${window.location.origin}/#pin=${transfer?.pin}`;

  useEffect(() => {
    if (transfer?.pin) {
      QRCodeLib.toDataURL(shareUrl, { 
        width: 200, 
        margin: 1, 
        color: { dark: '#09090C', light: '#FAF9FB' } 
      })
        .then(url => setQrDataUrl(url))
        .catch(err => console.error(err));
    }
  }, [transfer, shareUrl]);

  if (!transfer) return null;

  const copyToClipboard = (text, type) => {
    navigator.clipboard.writeText(text);
    if (type === 'pin') {
      setCopiedPin(true);
      setTimeout(() => setCopiedPin(false), 2000);
      addToast('PIN copied to clipboard', 'info');
    } else {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
      addToast('Share URL copied to clipboard', 'info');
    }
  };

  const getRetentionText = () => {
    if (transfer.burnAfterRead) {
      return 'Burn after 1st read';
    }
    if (transfer.expiresAt) {
      const exp = new Date(transfer.expiresAt);
      if (!isNaN(exp.getTime())) {
        return `Expires ${exp.toLocaleDateString()}`;
      }
    }
    if (transfer.expiresIn) {
      if (transfer.expiresIn >= 86400) {
        const days = (transfer.expiresIn / 86400).toFixed(0);
        return `${days} Days Retention`;
      }
      if (transfer.expiresIn >= 3600) {
        return `${(transfer.expiresIn / 3600).toFixed(0)} Hours Retention`;
      }
      return `${(transfer.expiresIn / 60).toFixed(0)} Mins Retention`;
    }
    return 'Dynamic Size-Weighted Retention';
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div 
        className="modal-card" 
        onClick={e => e.stopPropagation()} 
        style={{ 
          maxWidth: '520px',
          maxHeight: 'calc(100dvh - 40px)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden'
        }}
      >
        
        {/* Header */}
        <div style={{ padding: 'clamp(14px, 3vw, 20px) clamp(16px, 3vw, 28px) 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--glass-border-subtle)', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span className="hero-pill-tag" style={{ fontSize: '0.6875rem' }}>Relay Ready</span>
            <h2 style={{ fontSize: 'clamp(1.1rem, 2.5vw, 1.25rem)', fontWeight: 800, color: 'var(--text-primary)' }}>
              Beam Activated
            </h2>
          </div>
          <button 
            onClick={onClose}
            className="btn-pill-ghost"
            style={{ padding: '6px', width: '34px', height: '34px', borderRadius: '50%', flexShrink: 0 }}
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>

        {/* Content */}
        <div style={{ padding: 'clamp(16px, 3vw, 24px) clamp(16px, 3vw, 28px)', overflowY: 'auto', flex: 1, minHeight: 0, textAlign: 'center' }}>
          
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '18px' }}>
            Access this payload from any device by entering the 6-digit PIN or scanning the QR code.
          </p>

          {/* 6-Digit Punch Pin Card */}
          <div 
            onClick={() => copyToClipboard(transfer.pin, 'pin')}
            style={{
              background: 'var(--bg-input)', padding: '14px 18px', borderRadius: '16px',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer',
              marginBottom: '20px', border: '1px solid var(--glass-border-subtle)', gap: '10px'
            }}
          >
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontSize: '0.6875rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Universal 6-Digit PIN
              </div>
              <div className="font-mono" style={{ fontSize: 'clamp(1.4rem, 3.5vw, 1.75rem)', fontWeight: 800, letterSpacing: '0.12em', color: 'var(--text-primary)' }}>
                {transfer.pin.slice(0, 3)} {transfer.pin.slice(3)}
              </div>
            </div>
            <button className="btn-pill btn-pill-ghost" style={{ padding: '7px 12px', fontSize: '0.8125rem', flexShrink: 0 }}>
              {copiedPin ? <Check size={14} color="var(--accent-emerald)" /> : <Copy size={14} />}
              <span>{copiedPin ? 'Copied' : 'Copy PIN'}</span>
            </button>
          </div>

          {/* QR Code */}
          {qrDataUrl && (
            <div style={{ display: 'inline-block', padding: '12px', background: '#FAF9FB', borderRadius: '16px', border: '1px solid var(--glass-border)', boxShadow: '0 8px 24px rgba(0,0,0,0.3)', marginBottom: '18px' }}>
              <img src={qrDataUrl} alt="QR Code" style={{ width: '120px', height: '120px', display: 'block', borderRadius: '4px' }} />
              <span style={{ fontSize: '0.6875rem', color: '#5C5C66', marginTop: '6px', display: 'block', fontWeight: 600 }}>
                Scan with phone camera
              </span>
            </div>
          )}

          {/* Share Link Row */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
            <input 
              type="text" 
              readOnly 
              value={shareUrl}
              style={{
                flex: 1, padding: '9px 12px', borderRadius: '12px',
                border: '1px solid var(--btn-outline-border)', fontSize: '0.8125rem',
                color: 'var(--text-secondary)', background: 'var(--bg-input)', minWidth: 0
              }}
            />
            <button 
              className="btn-pill btn-pill-dark" 
              onClick={() => copyToClipboard(shareUrl, 'link')}
              style={{ padding: '9px 14px', fontSize: '0.8125rem', flexShrink: 0 }}
            >
              {copiedLink ? <Check size={14} /> : <Copy size={14} />}
              <span>{copiedLink ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          {/* Real Retention / Expiry Info */}
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '18px', fontSize: '0.8125rem', color: 'var(--text-secondary)', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Clock size={14} color="var(--accent-rose)" />
              <span>{getRetentionText()}</span>
            </div>
            {transfer.burnAfterRead && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--accent-rose)', fontWeight: 650 }}>
                <Flame size={14} />
                <span>Single use burn</span>
              </div>
            )}
          </div>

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
export default TransferSuccessModal;
