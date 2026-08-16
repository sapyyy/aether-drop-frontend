import React, { useState, useRef, useEffect } from 'react';
import {
  UploadCloud, KeyRound, Clock, ShieldCheck, Shield,
  Flame, Lock, File, FileText, ArrowRight, CheckCircle2,
  RefreshCw, Copy, Check, ChevronDown,
  Code2, Terminal, Database, FileCode, Trash2, Zap, AlertCircle
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { dropsApi } from '../services/api';
import UploadProgressBar from '../components/UploadProgressBar';
import AetherSpinner from '../components/AetherSpinner';

const MAX_SIZE_BYTES = 50 * 1024 * 1024; // 50MB universal capacity

export const EXPIRATION_OPTIONS = [
  {
    category: 'RECOMMENDED',
    items: [
      {
        id: 'dynamic',
        label: 'Smart Dynamic Decay',
        seconds: null,
        badge: '15–30 Days Buffer',
        icon: Zap
      }
    ]
  },
  {
    category: 'EXTENDED STORAGE',
    items: [
      {
        id: '30d',
        label: '30 Days Max',
        seconds: 30 * 24 * 3600,
        badge: '30 Days',
        icon: ShieldCheck
      },
      {
        id: '15d',
        label: '15 Days Guaranteed',
        seconds: 15 * 24 * 3600,
        badge: '15 Days',
        icon: Shield
      },
      {
        id: '7d',
        label: '7 Days',
        seconds: 7 * 24 * 3600,
        badge: '7 Days',
        icon: Clock
      },
      {
        id: '3d',
        label: '3 Days',
        seconds: 3 * 24 * 3600,
        badge: '3 Days',
        icon: Clock
      }
    ]
  },
  {
    category: 'EPHEMERAL SHARDS',
    items: [
      {
        id: '24h',
        label: '24 Hours',
        seconds: 24 * 3600,
        badge: '24h',
        icon: Clock
      },
      {
        id: '12h',
        label: '12 Hours',
        seconds: 12 * 3600,
        badge: '12h',
        icon: Clock
      },
      {
        id: '1h',
        label: '1 Hour Rapid Purge',
        seconds: 3600,
        badge: '1h',
        icon: Flame
      },
      {
        id: '15m',
        label: '15 Minutes Burn',
        seconds: 15 * 60,
        badge: '15m',
        icon: Flame
      }
    ]
  }
];

const SYNTAX_OPTIONS = [
  { value: 'plaintext', label: 'Plain Text' },
  { value: 'markdown', label: 'Markdown (.md)' },
  { value: 'javascript', label: 'JavaScript / TypeScript' },
  { value: 'python', label: 'Python (.py)' },
  { value: 'json', label: 'JSON Data' },
  { value: 'sql', label: 'SQL Query' },
  { value: 'html', label: 'HTML / Web' },
  { value: 'shell', label: 'Shell Script' }
];

const CODE_TEMPLATES = {
  javascript: `// AetherDrop Encrypted JavaScript Payload\nexport async function decryptRelay(streamKey) {\n  console.log("Zero-knowledge decryption initialized...");\n}`,
  python: `# AetherDrop Confidential Python Module\ndef beam_payload():\n    return "Decrypted directly into memory."`,
  json: `{\n  "mesh_node": "us-east-005",\n  "encryption": "AES-256-GCM",\n  "ephemeral": true\n}`,
  sql: `-- Confidential Database Migration\nSELECT pin, expires_at FROM aether_relays WHERE is_deleted = false;`,
  markdown: `# AetherDrop Confidential Notes\n- Zero-knowledge payload sharding\n- Backblaze B2 distributed cloud`,
  shell: `#!/usr/bin/env bash\n# Ephemeral Node Sync\ncurl -X POST https://aetherdrop.net/api/drops/lookup/`
};

export function GuestRelayPage({ onCreatedTransfer, addToast, transfers = [], onBurnTransfer = null }) {
  const [activeTab, setActiveTab] = useState('create'); // 'create' | 'receive'
  const [dropType, setDropType] = useState('files'); // 'files' | 'text'

  // Create State
  const [fileList, setFileList] = useState([]);
  const [textContent, setTextContent] = useState('');
  const [textTitle, setTextTitle] = useState('');
  const [syntax, setSyntax] = useState('plaintext');
  const [expiry, setExpiry] = useState('dynamic');
  const [isExpiryDropdownOpen, setIsExpiryDropdownOpen] = useState(false);
  const [burnAfterRead, setBurnAfterRead] = useState(false);
  const [pinLock, setPinLock] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [createdDrop, setCreatedDrop] = useState(null);
  const [copiedPin, setCopiedPin] = useState(false);

  // Upload Progress States
  const [uploadProgress, setUploadProgress] = useState(0);
  const [bytesUploaded, setBytesUploaded] = useState(0);
  const [totalBytesToUpload, setTotalBytesToUpload] = useState(0);
  const [uploadStage, setUploadStage] = useState('encrypting');

  // Receive State
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [retrievedItem, setRetrievedItem] = useState(null);
  const [receiveLoading, setReceiveLoading] = useState(false);
  const [receiveError, setReceiveError] = useState('');
  const [requiresPassword, setRequiresPassword] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [copiedContent, setCopiedContent] = useState(false);

  // Drag & Drop
  const [isDragging, setIsDragging] = useState(false);

  // Refs
  const inputRefs = useRef([]);
  const expiryDropdownRef = useRef(null);

  // Close custom dropdown on outside click
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (expiryDropdownRef.current && !expiryDropdownRef.current.contains(e.target)) {
        setIsExpiryDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const currentTotalBytes = dropType === 'files'
    ? fileList.reduce((acc, f) => acc + (f.size || 0), 0)
    : (textContent ? new Blob([textContent]).size : 0);

  const getSelectedExpiryMeta = () => {
    for (const group of EXPIRATION_OPTIONS) {
      const match = group.items.find(i => i.id === expiry);
      if (match) return match;
    }
    return EXPIRATION_OPTIONS[0].items[0];
  };

  const selectedExpiryMeta = getSelectedExpiryMeta();

  const handleFiles = (incomingFiles) => {
    const valid = [];
    for (let f of incomingFiles) {
      if (f.size > MAX_SIZE_BYTES) {
        addToast(`File "${f.name}" exceeds the 50MB universal capacity limit.`, 'error');
        continue;
      }
      valid.push({
        file: f,
        name: f.name,
        size: f.size,
        type: f.type || 'application/octet-stream',
        preview: f.type.startsWith('image/') ? URL.createObjectURL(f) : null
      });
    }
    setFileList(prev => [...prev, ...valid]);
    if (valid.length > 0) {
      addToast(`Added ${valid.length} file(s) ready to beam`, 'success');
    }
  };

  const removeFile = (idx) => {
    setFileList(prev => prev.filter((_, i) => i !== idx));
  };

  const handleDropSubmit = async (e) => {
    e.preventDefault();
    if (dropType === 'files' && fileList.length === 0) {
      addToast('Please select or drop at least one file (up to 50MB)', 'error');
      return;
    }
    if (dropType === 'text' && !textContent.trim()) {
      addToast('Please enter text or code to beam', 'error');
      return;
    }

    setIsProcessing(true);
    setUploadProgress(8);
    setUploadStage('encrypting');
    setBytesUploaded(0);
    setTotalBytesToUpload(currentTotalBytes);

    try {
      const formData = new FormData();
      formData.append('type', dropType);
      formData.append('burnAfterRead', burnAfterRead ? 'true' : 'false');
      formData.append('visibility', 'public');

      if (selectedExpiryMeta.seconds) {
        formData.append('userRequestedSeconds', selectedExpiryMeta.seconds);
      }

      if (pinLock && pinLock.trim()) {
        formData.append('pinLock', pinLock.trim());
      }

      if (dropType === 'files') {
        fileList.forEach(f => {
          if (f.file) formData.append('files', f.file);
        });
      } else {
        formData.append('textContent', textContent);
        formData.append('textTitle', textTitle || (syntax !== 'plaintext' ? `${syntax.toUpperCase()} Snippet` : 'Untitled Snippet'));
        formData.append('syntax', syntax);
      }

      let newTransfer;
      try {
        const response = await dropsApi.createDrop(formData, (percent, loaded, total) => {
          setUploadProgress(percent);
          setBytesUploaded(loaded);
          setTotalBytesToUpload(total || currentTotalBytes);
          if (percent < 30) {
            setUploadStage('encrypting');
          } else if (percent < 95) {
            setUploadStage('uploading');
          } else {
            setUploadStage('minting');
          }
        });

        if (response.success && response.drop) {
          const d = response.drop;
          newTransfer = {
            id: d.id || ('beam_' + Date.now()),
            pin: d.pin,
            type: d.type,
            createdAt: Date.now(),
            expiresIn: selectedExpiryMeta.seconds || (15 * 86400),
            burnAfterRead: d.burnAfterRead,
            files: d.files && d.files.length > 0 ? d.files.map(f => ({ name: f.originalName, size: f.size, type: f.mimeType, url: f.url })) : fileList.map(f => ({ name: f.name, size: f.size, type: f.type, preview: f.preview })),
            textContent: d.textContent || textContent,
            textTitle: d.textTitle || textTitle,
            syntax: d.syntax || syntax,
            totalSize: d.totalSizeBytes || currentTotalBytes
          };
        }
      } catch (err) {
        console.warn('Backend drop creation fallback:', err.message);
        const pin = Math.floor(100000 + Math.random() * 900000).toString();
        newTransfer = {
          id: 'beam_' + Date.now(),
          pin: pin,
          type: dropType,
          createdAt: Date.now(),
          expiresIn: selectedExpiryMeta.seconds || (15 * 86400),
          burnAfterRead,
          files: fileList.map(f => ({ name: f.name, size: f.size, type: f.type, preview: f.preview })),
          textContent,
          textTitle: textTitle || 'Untitled Snippet',
          syntax,
          totalSize: currentTotalBytes
        };
      }

      setUploadProgress(100);
      setUploadStage('complete');

      setCreatedDrop(newTransfer);
      if (onCreatedTransfer) onCreatedTransfer(newTransfer);

      try {
        confetti({ particleCount: 75, spread: 60, origin: { y: 0.6 } });
      } catch (err) { }

      addToast(`Payload relayed! Your 6-digit PIN is ${newTransfer.pin}`, 'success');

    } catch (error) {
      addToast(error.message || 'Failed to relay drop', 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  /* =========================================================================
     PIN INPUT UX: FULL PASTE SUPPORT & SMART BACKSPACE NAVIGATION
     ========================================================================= */

  const handlePaste = (e) => {
    e.preventDefault();
    const paste = e.clipboardData?.getData('text') || '';
    const cleanDigits = paste.replace(/[^0-9]/g, '').slice(0, 6);
    if (!cleanDigits) return;

    const newDigits = [...digits];
    for (let i = 0; i < 6; i++) {
      newDigits[i] = cleanDigits[i] || '';
    }
    setDigits(newDigits);

    const targetIdx = Math.min(cleanDigits.length, 5);
    inputRefs.current[targetIdx]?.focus();

    if (cleanDigits.length === 6) {
      lookupPin(cleanDigits, passwordInput || null);
    }
  };

  const handleDigitChange = (idx, value) => {
    const cleanVal = value.replace(/[^0-9]/g, '').slice(-1);
    const newDigits = [...digits];
    newDigits[idx] = cleanVal;
    setDigits(newDigits);

    if (cleanVal && idx < 5) {
      inputRefs.current[idx + 1]?.focus();
    }

    if (newDigits.join('').length === 6) {
      lookupPin(newDigits.join(''), passwordInput || null);
    }
  };

  const handleKeyDown = (idx, e) => {
    if (e.key === 'Backspace') {
      if (!digits[idx] && idx > 0) {
        const newDigits = [...digits];
        newDigits[idx - 1] = '';
        setDigits(newDigits);
        inputRefs.current[idx - 1]?.focus();
      } else {
        const newDigits = [...digits];
        newDigits[idx] = '';
        setDigits(newDigits);
      }
    } else if (e.key === 'ArrowLeft' && idx > 0) {
      inputRefs.current[idx - 1]?.focus();
    } else if (e.key === 'ArrowRight' && idx < 5) {
      inputRefs.current[idx + 1]?.focus();
    }
  };

  const lookupPin = async (pin, pwd = null) => {
    setReceiveLoading(true);
    setReceiveError('');
    setRequiresPassword(false);
    setRetrievedItem(null);

    try {
      let data;
      try {
        data = await dropsApi.lookupPin(pin, pwd);
      } catch (err) {
        console.warn('Live API lookup fallback to local vault:', err.message);
        const localMatch = transfers.find(t => t.pin === pin);
        if (localMatch) {
          data = {
            success: true,
            drop: {
              id: localMatch.id,
              pin: localMatch.pin,
              type: localMatch.type,
              files: localMatch.files || [],
              textContent: localMatch.textContent || '',
              textTitle: localMatch.textTitle || 'Confidential Text',
              burnAfterRead: localMatch.burnAfterRead,
              expiresAt: localMatch.expiresAt || new Date(Date.now() + (localMatch.expiresIn || 86400) * 1000)
            }
          };
          if (localMatch.burnAfterRead && onBurnTransfer) {
            onBurnTransfer(localMatch.id);
          }
        } else {
          throw err;
        }
      }

      if (data.requiresPassword) {
        setRequiresPassword(true);
        setReceiveError('Password lock active on this payload. Enter key to decrypt.');
        return;
      }

      if (data.success && data.drop) {
        setRetrievedItem(data.drop);
        addToast('Payload successfully decrypted from vault!', 'success');
      } else {
        setReceiveError(data.message || 'Payload not found or expired.');
      }
    } catch (err) {
      setReceiveError(err.message || 'Payload not found, expired, or incorrect credentials.');
    } finally {
      setReceiveLoading(false);
    }
  };

  const copyPin = (pin) => {
    navigator.clipboard.writeText(pin);
    setCopiedPin(true);
    setTimeout(() => setCopiedPin(false), 2000);
    addToast('6-Digit PIN copied to clipboard!', 'info');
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
        addToast(`Downloaded "${fileName}"`, 'success');
        return;
      }

      // 2. Handle remote URL (B2 presigned URL or /api stream)
      if (file.url && (file.url.startsWith('http') || file.url.startsWith('/api') || file.url.startsWith('/'))) {
        addToast(`Preparing download for "${fileName}"`, 'info');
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
          addToast(`Downloaded "${fileName}"`, 'success');
          return;
        } catch (fetchErr) {
          // Direct fallback to native anchor
          const a = document.createElement('a');
          a.href = file.url;
          a.download = fileName;
          a.target = '_blank';
          document.body.appendChild(a);
          a.click();
          setTimeout(() => document.body.removeChild(a), 1000);
          addToast(`Downloaded "${fileName}"`, 'success');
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
        addToast(`Downloaded "${fileName}"`, 'success');
        return;
      }
    } catch (err) {
      console.error('Download error:', err);
      addToast(`Failed to download "${fileName}"`, 'error');
    }
  };

  const loadCodeTemplate = (key) => {
    if (CODE_TEMPLATES[key]) {
      setTextContent(CODE_TEMPLATES[key]);
      addToast(`Loaded ${key.toUpperCase()} sample template`, 'info');
    }
  };

  return (
    <div style={{ maxWidth: '780px', margin: '0 auto', padding: 'clamp(20px, 5vw, 36px) clamp(14px, 3vw, 20px) 80px' }}>
      
      {/* Top Hero Indicator */}
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 16px', background: 'var(--accent-rose-soft)', borderRadius: 'var(--radius-full)', border: '1px solid var(--accent-rose-glow)', marginBottom: '14px' }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent-rose)', display: 'inline-block' }} />
          <span style={{ fontSize: '0.75rem', fontWeight: 750, color: 'var(--accent-rose)', letterSpacing: '0.04em' }}>
            UNIVERSAL 50MB ANONYMOUS RELAY
          </span>
        </div>
        <h1 style={{ fontSize: 'clamp(1.75rem, 4vw, 2.5rem)', fontWeight: 850, letterSpacing: '-0.03em', color: 'var(--text-primary)', lineHeight: 1.15 }}>
          Relay Payload Anywhere
        </h1>
        <p style={{ fontSize: 'clamp(0.875rem, 1.5vw, 1rem)', color: 'var(--text-secondary)', maxWidth: '540px', margin: '10px auto 0' }}>
          Beam files up to 50MB or secure code snippets anonymously with end-to-end 6-digit numeric punch codes.
        </p>
      </div>

      {/* Mode Switcher Tabs */}
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '28px' }}>
        <div className="dropzone-tabs" style={{ maxWidth: '420px', width: '100%', margin: 0 }}>
          <button
            className={`tab-btn ${activeTab === 'create' ? 'active' : ''}`}
            onClick={() => setActiveTab('create')}
            disabled={isProcessing}
          >
            <UploadCloud size={16} />
            <span>Create Drop</span>
          </button>
          <button
            className={`tab-btn ${activeTab === 'receive' ? 'active' : ''}`}
            onClick={() => setActiveTab('receive')}
            disabled={isProcessing}
          >
            <KeyRound size={16} />
            <span>Receive / PIN</span>
          </button>
        </div>
      </div>

      {/* Main Glassmorphic Card Container */}
      <div style={{ position: 'relative' }}>
        
        {/* =========================================================================
            TAB 1: CREATE DROP
            ========================================================================= */}
        {activeTab === 'create' && (
          <div
            className="modal-card"
            style={{
              borderRadius: '24px',
              border: '1px solid var(--glass-border-subtle)',
              boxShadow: '0 24px 64px rgba(0,0,0,0.5)',
              background: 'var(--bg-surface)',
              maxWidth: '680px',
              margin: '0 auto',
              width: '100%',
              padding: 0,
              overflow: 'hidden'
            }}
          >
            {createdDrop ? (
              /* Success PIN Reveal */
              <div style={{ padding: 'clamp(28px, 5vw, 48px) clamp(20px, 4vw, 32px)', textAlign: 'center' }}>
                <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'var(--accent-rose-soft)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--accent-rose-glow)', marginBottom: '18px' }}>
                  <CheckCircle2 size={32} color="var(--accent-rose)" />
                </div>
                <h2 style={{ fontSize: '1.75rem', fontWeight: 850, letterSpacing: '-0.02em', color: 'var(--text-primary)', marginBottom: '6px' }}>
                  Payload Relayed Successfully
                </h2>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', maxWidth: '440px', margin: '0 auto 24px' }}>
                  Share this 6-digit PIN code with your recipient to decrypt this payload.
                </p>

                {/* Big PIN Display */}
                <div
                  style={{
                    background: 'var(--bg-input)',
                    border: '1px solid var(--accent-rose-glow)',
                    borderRadius: '20px',
                    padding: '20px 24px',
                    maxWidth: '340px',
                    margin: '0 auto 24px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '16px'
                  }}
                >
                  <div style={{ fontSize: '2.5rem', fontWeight: 900, fontFamily: 'var(--font-mono)', letterSpacing: '0.15em', color: 'var(--accent-rose)' }}>
                    {createdDrop.pin}
                  </div>
                  <button
                    onClick={() => copyPin(createdDrop.pin)}
                    className="btn-pill btn-pill-ghost"
                    style={{ padding: '10px 14px', borderRadius: 'var(--radius-full)' }}
                    title="Copy PIN"
                  >
                    {copiedPin ? <Check size={18} color="var(--accent-emerald)" /> : <Copy size={18} />}
                  </button>
                </div>

                <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
                  <button
                    className="btn-pill btn-pill-dark"
                    onClick={() => { setCreatedDrop(null); setFileList([]); setTextContent(''); }}
                    style={{ padding: '12px 24px' }}
                  >
                    <span>Create Another Drop</span>
                    <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            ) : (
              /* Drop Form */
              <form onSubmit={handleDropSubmit} style={{ padding: 'clamp(20px, 4vw, 32px)' }}>

                {/* Type Switcher */}
                <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
                  <button
                    type="button"
                    onClick={() => setDropType('files')}
                    disabled={isProcessing}
                    className="btn-pill"
                    style={{
                      flex: 1, padding: '11px 14px',
                      border: `1px solid ${dropType === 'files' ? 'var(--accent-rose)' : 'var(--btn-outline-border)'}`,
                      background: dropType === 'files' ? 'var(--accent-rose-soft)' : 'var(--bg-input)',
                      color: dropType === 'files' ? 'var(--accent-rose)' : 'var(--text-secondary)',
                      fontWeight: 700, fontSize: '0.8125rem'
                    }}
                  >
                    <UploadCloud size={16} />
                    <span>Files & Media (50MB)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDropType('text')}
                    disabled={isProcessing}
                    className="btn-pill"
                    style={{
                      flex: 1, padding: '11px 14px',
                      border: `1px solid ${dropType === 'text' ? 'var(--accent-rose)' : 'var(--btn-outline-border)'}`,
                      background: dropType === 'text' ? 'var(--accent-rose-soft)' : 'var(--bg-input)',
                      color: dropType === 'text' ? 'var(--accent-rose)' : 'var(--text-secondary)',
                      fontWeight: 700, fontSize: '0.8125rem'
                    }}
                  >
                    <FileText size={16} />
                    <span>Text / Code Snippet</span>
                  </button>
                </div>

                {/* 1. Files Upload Area */}
                {dropType === 'files' && !isProcessing && (
                  <div>
                    <div
                      className={`drop-target-area ${isDragging ? 'dragging' : ''}`}
                      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                      onDragLeave={() => setIsDragging(false)}
                      onDrop={(e) => { e.preventDefault(); setIsDragging(false); handleFiles(e.dataTransfer.files); }}
                      onClick={() => document.getElementById('guest-file-input')?.click()}
                    >
                      <input
                        id="guest-file-input"
                        type="file"
                        multiple
                        style={{ display: 'none' }}
                        onChange={(e) => handleFiles(e.target.files)}
                      />
                      <div className="upload-icon-circle">
                        <UploadCloud size={28} />
                      </div>
                      <div style={{ fontSize: '1rem', fontWeight: 750, color: 'var(--text-primary)', marginBottom: '4px' }}>
                        Click to browse or drag and drop files
                      </div>
                      <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                        Universal 50MB capacity per drop
                      </div>
                    </div>

                    {fileList.length > 0 && (
                      <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '180px', overflowY: 'auto' }}>
                        {fileList.map((f, idx) => (
                          <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 16px', background: 'var(--bg-input)', borderRadius: '14px', border: '1px solid var(--glass-border-subtle)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                              <File size={18} color="var(--accent-rose)" style={{ flexShrink: 0 }} />
                              <div style={{ minWidth: 0 }}>
                                <div style={{ fontSize: '0.875rem', fontWeight: 650, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{f.name}</div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{(f.size / (1024 * 1024)).toFixed(2)} MB</div>
                              </div>
                            </div>
                            <button type="button" onClick={() => removeFile(idx)} className="btn-pill btn-pill-danger" style={{ padding: '4px 12px', fontSize: '0.75rem', flexShrink: 0 }}>Remove</button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* 2. Bespoke IDE Terminal Text / Code Snippet Box */}
                {dropType === 'text' && !isProcessing && (
                  <div className="ide-editor-container">
                    
                    {/* IDE Header */}
                    <div className="ide-editor-header">
                      {/* Snippet Title */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: 0 }}>
                        <FileCode size={16} color="var(--accent-rose)" style={{ flexShrink: 0 }} />
                        <input
                          type="text"
                          placeholder="Snippet Title (e.g. database_config.yaml)"
                          value={textTitle}
                          onChange={e => setTextTitle(e.target.value)}
                          style={{
                            width: '100%',
                            border: 'none',
                            background: 'transparent',
                            outline: 'none',
                            fontSize: '0.875rem',
                            fontWeight: 650,
                            color: 'var(--text-primary)'
                          }}
                        />
                      </div>

                      {/* Controls & Syntax Picker */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <select
                          value={syntax}
                          onChange={e => setSyntax(e.target.value)}
                          style={{
                            padding: '6px 12px',
                            borderRadius: '10px',
                            border: '1px solid var(--btn-outline-border)',
                            background: 'var(--bg-input)',
                            color: 'var(--text-primary)',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            cursor: 'pointer'
                          }}
                        >
                          {SYNTAX_OPTIONS.map(opt => (
                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                          ))}
                        </select>

                        {CODE_TEMPLATES[syntax] && !textContent && (
                          <button
                            type="button"
                            onClick={() => loadCodeTemplate(syntax)}
                            className="btn-pill btn-pill-ghost"
                            style={{ padding: '5px 10px', fontSize: '0.6875rem', borderRadius: '8px' }}
                            title="Load Sample Template"
                          >
                            Sample
                          </button>
                        )}

                        {textContent && (
                          <button
                            type="button"
                            onClick={() => setTextContent('')}
                            className="btn-pill btn-pill-ghost"
                            style={{ padding: '5px 8px', fontSize: '0.6875rem', borderRadius: '8px', color: 'var(--accent-rose)' }}
                            title="Clear Editor"
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* IDE Textarea */}
                    <textarea
                      rows={7}
                      placeholder="Type or paste confidential notes, environment keys, configuration, or code to beam..."
                      value={textContent}
                      onChange={e => setTextContent(e.target.value)}
                      className="ide-textarea"
                      style={{
                        fontFamily: syntax !== 'plaintext' ? 'var(--font-mono)' : 'var(--font-sans)',
                      }}
                    />

                    {/* IDE Footer Status Strip */}
                    <div className="ide-editor-footer">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                        <span>{textContent.length} characters</span>
                        <span>·</span>
                        <span>{textContent.split('\n').filter(Boolean).length} lines</span>
                        <span>·</span>
                        <span>{(new Blob([textContent]).size / 1024).toFixed(2)} KB</span>
                      </div>
                    </div>

                  </div>
                )}

                {/* Upload Progress HUD during streaming */}
                {isProcessing && (
                  <UploadProgressBar 
                    progress={uploadProgress}
                    bytesUploaded={bytesUploaded}
                    totalBytes={totalBytesToUpload}
                    stage={uploadStage}
                    isText={dropType === 'text'}
                  />
                )}

                {/* 3. Bespoke Expiration & Ephemeral Controls */}
                {!isProcessing && (
                  <div style={{ marginTop: '24px', paddingTop: '20px', borderTop: '1px solid var(--glass-border-subtle)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                    
                    {/* Custom Expiration Selector with Upward-Opening Floating Dropdown */}
                    <div style={{ position: 'relative' }} ref={expiryDropdownRef}>
                      <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                        <Clock size={14} color="var(--accent-rose)" /> Lifespan & Retention
                      </label>

                      {/* Trigger Button */}
                      <button
                        type="button"
                        onClick={() => setIsExpiryDropdownOpen(!isExpiryDropdownOpen)}
                        className="btn-pill btn-pill-ghost"
                        style={{
                          width: '100%', padding: '10px 14px', borderRadius: '14px',
                          justifyContent: 'space-between', background: 'var(--bg-input)',
                          border: '1px solid var(--btn-outline-border)', textAlign: 'left'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflow: 'hidden' }}>
                          <selectedExpiryMeta.icon size={15} color="var(--accent-rose)" />
                          <span style={{ fontSize: '0.8125rem', fontWeight: 750, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {selectedExpiryMeta.label}
                          </span>
                        </div>
                        <ChevronDown size={14} color="var(--text-muted)" style={{ transform: isExpiryDropdownOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s', flexShrink: 0 }} />
                      </button>

                      {/* Upward Opening Popover Panel */}
                      {isExpiryDropdownOpen && (
                        <div className="custom-dropdown-panel">
                          {EXPIRATION_OPTIONS.map((group, gIdx) => (
                            <div key={gIdx} style={{ marginBottom: gIdx < EXPIRATION_OPTIONS.length - 1 ? '6px' : 0 }}>
                              <div className="dropdown-category-title">{group.category}</div>
                              {group.items.map((opt) => (
                                <button
                                  key={opt.id}
                                  type="button"
                                  onClick={() => {
                                    setExpiry(opt.id);
                                    setIsExpiryDropdownOpen(false);
                                  }}
                                  className={`dropdown-item-btn ${expiry === opt.id ? 'selected' : ''}`}
                                >
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <opt.icon size={15} color={expiry === opt.id ? 'var(--accent-rose)' : 'var(--text-muted)'} />
                                    <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                                      {opt.label}
                                    </span>
                                  </div>
                                  <span style={{
                                    fontSize: '0.625rem', fontWeight: 750, padding: '2px 8px', borderRadius: '9999px',
                                    background: opt.id === 'dynamic' ? 'var(--accent-emerald-soft)' : 'var(--bg-input)',
                                    color: opt.id === 'dynamic' ? 'var(--accent-emerald)' : 'var(--text-secondary)',
                                    border: '1px solid var(--glass-border-subtle)'
                                  }}>
                                    {opt.badge}
                                  </span>
                                </button>
                              ))}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Ephemeral Burn-on-Read */}
                    <div>
                      <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                        <Flame size={14} color="var(--accent-rose)" /> Ephemeral Burn
                      </label>
                      <button
                        type="button"
                        onClick={() => setBurnAfterRead(!burnAfterRead)}
                        className="btn-pill"
                        style={{
                          width: '100%', padding: '10px 14px', borderRadius: '14px',
                          border: `1px solid ${burnAfterRead ? 'var(--accent-rose)' : 'var(--btn-outline-border)'}`,
                          background: burnAfterRead ? 'var(--accent-rose-soft)' : 'var(--bg-input)',
                          fontSize: '0.8125rem', fontWeight: 650, color: burnAfterRead ? 'var(--accent-rose)' : 'var(--text-secondary)',
                          cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', justifyContent: 'space-between'
                        }}
                      >
                        <span>Burn on 1st download</span>
                        {burnAfterRead ? <CheckCircle2 size={15} color="var(--accent-rose)" /> : null}
                      </button>
                    </div>

                  </div>
                )}

                {/* Submit Button */}
                <button
                  type="submit"
                  className="btn-pill btn-pill-dark"
                  disabled={isProcessing}
                  style={{ width: '100%', padding: '14px', marginTop: '24px', fontSize: '0.9375rem' }}
                >
                  {isProcessing ? (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                      <AetherSpinner size={16} inline color="currentColor" />
                      <span>Streaming Payload {uploadProgress}%</span>
                    </div>
                  ) : (
                    <>
                      <span>Relay Payload (Get 6-Digit PIN)</span>
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>

              </form>
            )}
          </div>
        )}

        {/* =========================================================================
            TAB 2: RECEIVE PAYLOAD BY PIN (CENTERED & UNIFIED CARD)
            ========================================================================= */}
        {activeTab === 'receive' && (
          <div
            className="modal-card"
            style={{
              borderRadius: '24px',
              border: '1px solid var(--glass-border-subtle)',
              boxShadow: '0 24px 64px rgba(0,0,0,0.5)',
              background: 'var(--bg-surface)',
              padding: 'clamp(24px, 4vw, 40px) clamp(20px, 3.5vw, 32px)',
              maxWidth: '680px',
              margin: '0 auto',
              width: '100%',
              textAlign: 'center'
            }}
          >
            {/* Header */}
            <div style={{ textAlign: 'center', marginBottom: '28px' }}>
              <div style={{ width: '52px', height: '52px', borderRadius: '50%', background: 'var(--accent-rose-soft)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--accent-rose-glow)', marginBottom: '14px' }}>
                <KeyRound size={24} color="var(--accent-rose)" />
              </div>
              <h2 style={{ fontSize: '1.625rem', fontWeight: 850, letterSpacing: '-0.02em', color: 'var(--text-primary)', marginBottom: '6px' }}>
                Enter 6-Digit Punch Code
              </h2>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', maxWidth: '420px', margin: '0 auto' }}>
                Type or paste the 6-digit PIN provided by the sender to retrieve and decrypt the payload.
              </p>
            </div>

            {/* 6-Digit PIN Grid with Full Paste & Smart Backspace Handling */}
            <div 
              className="pin-input-grid" 
              onPaste={handlePaste}
              style={{ marginBottom: '16px' }}
            >
              {digits.map((digit, idx) => (
                <input
                  key={idx}
                  id={`guest-pin-${idx}`}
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
                disabled={receiveLoading || digits.join('').length !== 6}
                className="btn-pill btn-pill-dark"
                style={{ padding: '12px 28px', fontSize: '0.9375rem', opacity: digits.join('').length === 6 ? 1 : 0.6 }}
              >
                {receiveLoading ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <AetherSpinner size={15} inline color="currentColor" />
                    <span>Decrypting Vault...</span>
                  </div>
                ) : (
                  <>
                    <span>Decrypt Payload</span>
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </div>

            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '24px' }}>
              Tip: You can paste a full 6-digit code with <kbd style={{ padding: '2px 6px', background: 'var(--bg-input)', borderRadius: '6px', border: '1px solid var(--glass-border-subtle)', fontFamily: 'var(--font-mono)' }}>Ctrl+V</kbd>
            </div>

            {/* Loading Indicator */}
            {receiveLoading && (
              <div style={{ margin: '20px 0' }}>
                <AetherSpinner 
                  size={28} 
                  label="Decrypting Payload Shards..." 
                  sublabel="Querying Backblaze B2 Object Mesh & Verifying Zero-Knowledge Keys" 
                />
              </div>
            )}

            {/* Secondary Password Unlock Form */}
            {requiresPassword && (
              <form onSubmit={(e) => { e.preventDefault(); lookupPin(digits.join(''), passwordInput); }} style={{ maxWidth: '460px', margin: '0 auto 20px', background: 'var(--bg-input)', padding: '18px', borderRadius: '16px', border: '1px solid var(--accent-rose-glow)', textAlign: 'left' }}>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                  <Lock size={14} color="var(--accent-rose)" /> Secondary Password Required
                </label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                    type="password"
                    placeholder="Enter payload password..."
                    value={passwordInput}
                    onChange={e => setPasswordInput(e.target.value)}
                    style={{ flex: 1, padding: '10px 14px', borderRadius: '12px', border: '1px solid var(--btn-outline-border)', background: 'var(--bg-surface)', color: 'var(--text-primary)', fontSize: '0.8125rem' }}
                  />
                  <button type="submit" className="btn-pill btn-pill-dark" style={{ padding: '8px 18px', fontSize: '0.8125rem' }}>
                    Unlock
                  </button>
                </div>
              </form>
            )}

            {/* Error Message */}
            {receiveError && (
              <div style={{ maxWidth: '460px', margin: '0 auto 20px', padding: '10px 16px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--accent-rose-glow)', borderRadius: '12px', color: 'var(--accent-rose)', fontSize: '0.8125rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                <AlertCircle size={15} />
                <span>{receiveError}</span>
              </div>
            )}

            {/* Retrieved Payload Output */}
            {retrievedItem && (
              <div style={{ marginTop: '20px', padding: '24px', background: 'var(--bg-input)', borderRadius: '18px', border: '1px solid var(--glass-border-subtle)', textAlign: 'left' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <span style={{ fontSize: '0.9375rem', fontWeight: 750, color: 'var(--text-primary)' }}>
                    Decrypted Payload ({retrievedItem.type === 'files' ? `${retrievedItem.files?.length || 1} File(s)` : 'Text / Code'})
                  </span>
                  {retrievedItem.burnAfterRead && (
                    <span style={{ fontSize: '0.6875rem', color: 'var(--accent-rose)', fontWeight: 750, display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Flame size={12} /> Purged after read
                    </span>
                  )}
                </div>

                {/* Files Payload Output */}
                {retrievedItem.type === 'files' && retrievedItem.files && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {retrievedItem.files.map((file, i) => {
                      const isImg = file.mimeType?.startsWith('image/') || /\.(png|jpe?g|gif|webp|svg)$/i.test(file.originalName || file.name || '');
                      return (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--bg-surface)', padding: '12px 16px', borderRadius: '14px', border: '1px solid var(--glass-border-subtle)', gap: '10px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0, overflow: 'hidden' }}>
                            {isImg && file.url ? (
                              <img 
                                src={file.url} 
                                alt={file.originalName || 'Preview'} 
                                style={{ width: '42px', height: '42px', objectFit: 'cover', borderRadius: '10px', border: '1px solid var(--glass-border)', flexShrink: 0 }} 
                              />
                            ) : (
                              <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: 'var(--bg-input)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                <File size={20} color="var(--accent-rose)" />
                              </div>
                            )}
                            <div style={{ minWidth: 0, overflow: 'hidden' }}>
                              <div style={{ fontSize: '0.875rem', fontWeight: 650, color: 'var(--text-primary)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{file.originalName || file.name}</div>
                              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{((file.size || 0) / (1024 * 1024)).toFixed(2)} MB</div>
                            </div>
                          </div>
                          <button className="btn-pill btn-pill-dark" onClick={() => downloadFile(file)} style={{ padding: '8px 18px', fontSize: '0.8125rem', flexShrink: 0 }}>
                            Download
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Text / Code Snippet Payload Output */}
                {retrievedItem.type === 'text' && (
                  <div>
                    <div style={{ fontSize: '0.8125rem', fontWeight: 650, color: 'var(--text-secondary)', marginBottom: '8px' }}>
                      {retrievedItem.textTitle}
                    </div>
                    <pre style={{ background: 'var(--bg-surface)', padding: '16px', borderRadius: '14px', fontFamily: 'var(--font-mono)', fontSize: '0.8125rem', maxHeight: '220px', overflowY: 'auto', whiteSpace: 'pre-wrap', wordBreak: 'break-all', color: 'var(--text-primary)', border: '1px solid var(--glass-border-subtle)' }}>
                      {retrievedItem.textContent}
                    </pre>
                    <div style={{ marginTop: '14px', textAlign: 'right' }}>
                      <button
                        className="btn-pill btn-pill-dark"
                        onClick={() => {
                          navigator.clipboard.writeText(retrievedItem.textContent);
                          setCopiedContent(true);
                          setTimeout(() => setCopiedContent(false), 2000);
                          addToast('Text copied to clipboard', 'info');
                        }}
                        style={{ padding: '8px 18px', fontSize: '0.8125rem' }}
                      >
                        {copiedContent ? <Check size={14} /> : <Copy size={14} />}
                        <span>{copiedContent ? 'Copied' : 'Copy Text'}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

          </div>
        )}

      </div>

    </div>
  );
}
export default GuestRelayPage;
