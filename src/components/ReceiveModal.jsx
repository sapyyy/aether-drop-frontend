import React, { useState, useRef, useEffect } from 'react';
import { X, KeyRound, Download, Copy, Check, File, AlertCircle, Flame, Lock, ArrowRight } from 'lucide-react';
import { dropsApi } from '../services/api';
import AetherSpinner from './AetherSpinner';

export function ReceiveModal({ isOpen, onClose, transfers = [], onBurnTransfer, addToast, initialPin = '' }) {
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [retrievedItem, setRetrievedItem] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedText, setCopiedText] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [requiresPassword, setRequiresPassword] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const inputRefs = useRef([]);

  useEffect(() => {
    if (initialPin && initialPin.length === 6) {
      setDigits(initialPin.split(''));
      lookupPin(initialPin);
    }
  }, [initialPin, isOpen]);

  if (!isOpen) return null;

  /* =========================================================================
     PIN INPUT UX: FULL PASTE SUPPORT & SMART BACKSPACE NAVIGATION
     ========================================================================= */

  const handlePaste = (e) => {
    e.preventDefault();
    const paste = e.clipboardData?.getData('text') || '';
    const cleanDigits = paste.replace(/[^0-9]/g, '').slice(0, 6);
    if (!cleanDigits) return;

    const newDigits = ['', '', '', '', '', ''];
    for (let i = 0; i < cleanDigits.length; i++) {
      newDigits[i] = cleanDigits[i];
    }
    setDigits(newDigits);

    const targetIdx = Math.min(cleanDigits.length, 5);
    inputRefs.current[targetIdx]?.focus();

    if (cleanDigits.length === 6) {
      lookupPin(cleanDigits);
    }
  };

  const handleDigitChange = (index, value) => {
    const clean = value.replace(/[^0-9]/g, '');
    if (!clean) {
      const newDigits = [...digits];
      newDigits[index] = '';
      setDigits(newDigits);
      return;
    }

    // Handle case where user pastes multiple characters into a single input
    if (clean.length > 1) {
      const cleanSlice = clean.slice(0, 6);
      const newDigits = [...digits];
      for (let i = 0; i < cleanSlice.length; i++) {
        if (index + i < 6) {
          newDigits[index + i] = cleanSlice[i];
        }
      }
      setDigits(newDigits);
      const nextIdx = Math.min(index + cleanSlice.length, 5);
      inputRefs.current[nextIdx]?.focus();

      const fullPin = newDigits.join('');
      if (fullPin.length === 6) {
        lookupPin(fullPin);
      }
      return;
    }

    const lastChar = clean[clean.length - 1];
    const newDigits = [...digits];
    newDigits[index] = lastChar;
    setDigits(newDigits);

    if (index < 5 && lastChar) {
      inputRefs.current[index + 1]?.focus();
    }

    const fullPin = newDigits.join('');
    if (fullPin.length === 6) {
      lookupPin(fullPin);
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace') {
      if (!digits[index] && index > 0) {
        e.preventDefault();
        const newDigits = [...digits];
        newDigits[index - 1] = '';
        setDigits(newDigits);
        inputRefs.current[index - 1]?.focus();
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault();
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      e.preventDefault();
      inputRefs.current[index + 1]?.focus();
    }
  };

  const lookupPin = async (pin, password = null) => {
    setErrorMsg('');
    setIsLoading(true);
    setRequiresPassword(false);

    try {
      // 1. First try backend API
      const response = await dropsApi.lookupPin(pin, password);
      if (response.success && response.drop) {
        setRetrievedItem(response.drop);
        addToast('Payload decrypted from cloud vault!', 'success');
        if (response.drop.burnAfterRead && onBurnTransfer) {
          onBurnTransfer(response.drop.id);
        }
      }
    } catch (apiError) {
      // Check if it failed due to secondary password lock
      if (apiError.message?.includes('password')) {
        setRequiresPassword(true);
        setErrorMsg('This payload is locked with a secondary password.');
        setIsLoading(false);
        return;
      }

      // 2. Fallback to locally cached transfers if offline
      const match = transfers.find(t => t.pin === pin);
      if (match) {
        setRetrievedItem(match);
        addToast('Payload found and decrypted!', 'success');
        if (match.burnAfterRead && onBurnTransfer) {
          onBurnTransfer(match.id);
        }
      } else {
        setRetrievedItem(null);
        setErrorMsg('No active transfer found with this PIN. Code may have expired.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    const fullPin = digits.join('');
    if (fullPin.length === 6 && passwordInput) {
      lookupPin(fullPin, passwordInput);
    }
  };

  const copySnippet = (text) => {
    navigator.clipboard.writeText(text);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
    addToast('Text copied to clipboard', 'info');
  };

  const downloadFile = async (file) => {
    const fileName = file.originalName || file.name || 'download';

    try {
      // 1. Handle base64 data URI (direct binary blob reconstruction)
      if (file.url && file.url.startsWith('data:')) {
        const parts = file.url.split(';base64,');
        const contentType = parts[0].replace('data:', '') || file.mimeType || 'application/octet-stream';
        const byteCharacters = atob(parts[1]);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: contentType });
        const blobUrl = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = blobUrl;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        setTimeout(() => {
          document.body.removeChild(a);
          URL.revokeObjectURL(blobUrl);
        }, 1000);
        addToast(`Downloaded ${fileName}`, 'success');
        return;
      }

      // 2. Handle remote URL (B2 presigned URL or /api stream)
      if (file.url && (file.url.startsWith('http') || file.url.startsWith('/api') || file.url.startsWith('/'))) {
        addToast(`Starting download for ${fileName}...`, 'info');
        try {
          const res = await fetch(file.url);
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const blob = await res.blob();
          const blobUrl = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = blobUrl;
          a.download = fileName;
          document.body.appendChild(a);
          a.click();
          setTimeout(() => {
            document.body.removeChild(a);
            URL.revokeObjectURL(blobUrl);
          }, 1000);
          addToast(`Downloaded ${fileName}`, 'success');
          return;
        } catch (fetchErr) {
          // Direct fallback to browser native anchor download
          const a = document.createElement('a');
          a.href = file.url;
          a.download = fileName;
          a.target = '_blank';
          document.body.appendChild(a);
          a.click();
          setTimeout(() => document.body.removeChild(a), 1000);
          addToast(`Downloaded ${fileName}`, 'success');
          return;
        }
      }

      // 3. Handle File / Blob preview
      if (file.preview || file instanceof Blob || file instanceof File) {
        const blobUrl = file.preview || URL.createObjectURL(file);
        const a = document.createElement('a');
        a.href = blobUrl;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        setTimeout(() => {
          document.body.removeChild(a);
          if (!file.preview) URL.revokeObjectURL(blobUrl);
        }, 1000);
        addToast(`Downloaded ${fileName}`, 'success');
        return;
      }
    } catch (err) {
      console.error('Download error:', err);
      addToast(`Download failed: ${err.message}`, 'error');
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div 
        className="modal-card" 
        onClick={e => e.stopPropagation()} 
        style={{ 
          maxWidth: '580px', 
          maxHeight: '90vh',
          display: 'flex', 
          flexDirection: 'column', 
          overflow: 'hidden' 
        }}
      >
        
        {/* Header */}
        <div style={{ padding: 'clamp(14px, 3vw, 20px) clamp(16px, 3vw, 28px) 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--glass-border-subtle)', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'var(--accent-rose-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--accent-rose-glow)', flexShrink: 0 }}>
              <KeyRound size={18} color="var(--accent-rose)" />
            </div>
            <div>
              <h2 style={{ fontSize: 'clamp(1.1rem, 2.5vw, 1.25rem)', fontWeight: 800, color: 'var(--text-primary)' }}>
                Enter 6-Digit PIN
              </h2>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>Retrieve shared payload from any browser</p>
            </div>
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
        <div style={{ padding: 'clamp(16px, 3vw, 24px) clamp(16px, 3vw, 28px)', overflowY: 'auto', flex: 1, minHeight: 0 }}>
          
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', textAlign: 'center', marginBottom: '20px' }}>
            Type or paste the 6-digit punch code from the sender to decrypt files or text.
          </p>

          {/* 6 Digit Input Boxes */}
          <div 
            className="pin-input-grid"
            onPaste={handlePaste}
          >
            {digits.map((digit, idx) => (
              <input
                key={idx}
                ref={el => inputRefs.current[idx] = el}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={e => handleDigitChange(idx, e.target.value)}
                onKeyDown={e => handleKeyDown(idx, e)}
                className="pin-digit-box"
                autoFocus={idx === 0}
              />
            ))}
          </div>

          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center', marginBottom: '16px' }}>
            Tip: Paste full 6-digit code with <kbd style={{ padding: '2px 6px', background: 'var(--bg-input)', borderRadius: '6px', border: '1px solid var(--glass-border-subtle)', fontFamily: 'var(--font-mono)' }}>Ctrl+V</kbd>
          </div>

          {/* Decrypt Payload Action Button */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginBottom: '16px' }}>
            <button
              type="button"
              onClick={() => {
                const fullPin = digits.join('');
                if (fullPin.length !== 6) {
                  addToast('Please enter all 6 digits of the PIN punch code', 'info');
                  return;
                }
                lookupPin(fullPin, passwordInput || null);
              }}
              disabled={isLoading || digits.join('').length !== 6}
              className="btn-pill btn-pill-dark"
              style={{ padding: '10px 24px', fontSize: '0.875rem', opacity: digits.join('').length === 6 ? 1 : 0.6 }}
            >
              {isLoading ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <AetherSpinner size={14} inline color="currentColor" />
                  <span>Decrypting Vault...</span>
                </div>
              ) : (
                <>
                  <span>Decrypt Payload</span>
                  <ArrowRight size={15} />
                </>
              )}
            </button>
          </div>

          {isLoading && (
            <div style={{ margin: '16px 0', textAlign: 'center' }}>
              <AetherSpinner 
                size={24} 
                label="Decrypting Payload Shards..." 
                sublabel="Querying Backblaze B2 Object Mesh" 
              />
            </div>
          )}

          {requiresPassword && (
            <form onSubmit={handlePasswordSubmit} style={{ marginTop: '16px', background: 'var(--bg-input)', padding: '16px', borderRadius: '14px', border: '1px solid var(--accent-rose-glow)' }}>
              <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                <Lock size={14} color="var(--accent-rose)" /> Secondary Password Required
              </label>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input 
                  type="password"
                  placeholder="Enter payload password..."
                  value={passwordInput}
                  onChange={e => setPasswordInput(e.target.value)}
                  style={{ flex: 1, padding: '9px 12px', borderRadius: '10px', border: '1px solid var(--btn-outline-border)', background: 'var(--bg-surface)', color: 'var(--text-primary)', fontSize: '0.8125rem' }}
                />
                <button type="submit" className="btn-pill btn-pill-dark" style={{ padding: '8px 14px', fontSize: '0.75rem' }}>
                  <span>Unlock</span>
                  <ArrowRight size={13} />
                </button>
              </div>
            </form>
          )}

          {errorMsg && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', color: 'var(--accent-rose)', fontSize: '0.8125rem', marginBottom: '16px', marginTop: '8px' }}>
              <AlertCircle size={14} />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Retrieved Result Display */}
          {retrievedItem && (
            <div style={{ marginTop: '20px', padding: '18px', background: 'var(--glass-bg-tint)', border: '1px solid var(--glass-border)', borderRadius: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <span style={{ fontSize: '0.875rem', fontWeight: 750, color: 'var(--text-primary)' }}>
                  Payload Decrypted ({retrievedItem.type === 'files' ? `${retrievedItem.files?.length || 1} File(s)` : 'Text Snippet'})
                </span>
                {retrievedItem.burnAfterRead && (
                  <span style={{ fontSize: '0.6875rem', color: 'var(--accent-rose)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Flame size={12} /> Burned on read
                  </span>
                )}
              </div>

              {/* Files Payload */}
              {retrievedItem.type === 'files' && retrievedItem.files && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {retrievedItem.files.map((file, i) => {
                    const isImg = file.mimeType?.startsWith('image/') || /\.(png|jpe?g|gif|webp|svg)$/i.test(file.originalName || file.name || '');
                    return (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--bg-input)', padding: '12px 14px', borderRadius: '12px', border: '1px solid var(--glass-border-subtle)', gap: '10px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0, overflow: 'hidden' }}>
                          {isImg && file.url ? (
                            <img 
                              src={file.url} 
                              alt={file.originalName || 'Preview'} 
                              style={{ width: '38px', height: '38px', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--glass-border)', flexShrink: 0 }} 
                            />
                          ) : (
                            <div style={{ width: '38px', height: '38px', borderRadius: '8px', background: 'var(--bg-surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                              <File size={18} color="var(--accent-rose)" />
                            </div>
                          )}
                          <div style={{ minWidth: 0, overflow: 'hidden' }}>
                            <div style={{ fontSize: '0.8125rem', fontWeight: 650, color: 'var(--text-primary)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{file.originalName || file.name}</div>
                            <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>{((file.size || 0) / (1024 * 1024)).toFixed(2)} MB</div>
                          </div>
                        </div>
                        <button 
                          className="btn-pill btn-pill-dark"
                          onClick={() => downloadFile(file)}
                          style={{ padding: '6px 14px', fontSize: '0.75rem', flexShrink: 0 }}
                        >
                          <Download size={12} />
                          <span>Download</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Text Snippet Payload */}
              {retrievedItem.type === 'text' && (
                <div>
                  <div style={{ fontSize: '0.8125rem', fontWeight: 650, color: 'var(--text-secondary)', marginBottom: '8px' }}>
                    {retrievedItem.textTitle}
                  </div>
                  <pre 
                    style={{ 
                      background: 'var(--bg-input)', padding: '14px', borderRadius: '12px', 
                      fontFamily: 'var(--font-mono)', fontSize: '0.8125rem', maxHeight: '160px', 
                      overflowY: 'auto', whiteSpace: 'pre-wrap', wordBreak: 'break-all',
                      color: 'var(--text-primary)', border: '1px solid var(--glass-border-subtle)'
                    }}
                  >
                    {retrievedItem.textContent}
                  </pre>
                  <div style={{ marginTop: '12px', textAlign: 'right' }}>
                    <button 
                      className="btn-pill btn-pill-dark"
                      onClick={() => copySnippet(retrievedItem.textContent)}
                      style={{ padding: '8px 16px', fontSize: '0.8125rem' }}
                    >
                      {copiedText ? <Check size={14} /> : <Copy size={14} />}
                      <span>{copiedText ? 'Copied' : 'Copy Text'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

        </div>

        {/* Footer */}
        <div style={{ padding: '12px clamp(16px, 3vw, 28px)', background: 'var(--bg-surface-elevated)', borderTop: '1px solid var(--glass-border-subtle)', textAlign: 'center', flexShrink: 0 }}>
          <button className="btn-pill btn-pill-ghost" onClick={onClose} style={{ width: '100%' }}>
            Close
          </button>
        </div>

      </div>
    </div>
  );
}
export default ReceiveModal;
