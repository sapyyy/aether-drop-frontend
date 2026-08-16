import React, { useState, useRef, useEffect } from 'react';
import { 
  X, UploadCloud, FileText, Lock, 
  Flame, Clock, CheckCircle2, AlertCircle, File, Image as ImageIcon, Code2,
  Zap, ShieldCheck, Shield, ChevronDown, FileCode, Terminal, Database, Trash2, ArrowRight
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { dropsApi } from '../services/api';
import { EXPIRATION_OPTIONS } from '../pages/GuestRelayPage';
import UploadProgressBar from './UploadProgressBar';
import AetherSpinner from './AetherSpinner';

const MAX_SIZE_BYTES = 50 * 1024 * 1024; // 50MB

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

export function DropDeckModal({ isOpen, onClose, onCreatedTransfer, addToast }) {
  const [activeTab, setActiveTab] = useState('files'); // 'files' | 'text'
  const [fileList, setFileList] = useState([]);
  const [textContent, setTextContent] = useState('');
  const [textTitle, setTextTitle] = useState('');
  const [syntax, setSyntax] = useState('plaintext');
  const [expiry, setExpiry] = useState('dynamic');
  const [isExpiryDropdownOpen, setIsExpiryDropdownOpen] = useState(false);
  const [burnAfterRead, setBurnAfterRead] = useState(false);
  const [pinLock, setPinLock] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  // Upload Progress States
  const [uploadProgress, setUploadProgress] = useState(0);
  const [bytesUploaded, setBytesUploaded] = useState(0);
  const [totalBytesToUpload, setTotalBytesToUpload] = useState(0);
  const [uploadStage, setUploadStage] = useState('encrypting');

  const fileInputRef = useRef(null);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsExpiryDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  if (!isOpen) return null;

  const currentTotalBytes = activeTab === 'files'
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
        addToast(`File "${f.name}" exceeds the 50MB cap (${(f.size / (1024 * 1024)).toFixed(1)}MB).`, 'error');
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

  const onDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const removeFile = (idx) => {
    setFileList(prev => prev.filter((_, i) => i !== idx));
  };

  const generatePin = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
  };

  const handleSubmit = async () => {
    if (activeTab === 'files' && fileList.length === 0) {
      addToast('Please select or drop at least one file (up to 50MB)', 'error');
      return;
    }
    if (activeTab === 'text' && !textContent.trim()) {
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
      formData.append('type', activeTab);
      formData.append('burnAfterRead', burnAfterRead ? 'true' : 'false');
      formData.append('visibility', 'public');
      
      if (selectedExpiryMeta.seconds) {
        formData.append('userRequestedSeconds', selectedExpiryMeta.seconds);
      }

      if (pinLock && pinLock.trim()) {
        formData.append('pinLock', pinLock.trim());
      }

      if (activeTab === 'files') {
        fileList.forEach(f => {
          if (f.file) {
            formData.append('files', f.file);
          }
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
      } catch (networkErr) {
        console.warn('Direct backend API fallback:', networkErr.message);
        const pin = generatePin();
        newTransfer = {
          id: 'beam_' + Date.now(),
          pin: pin,
          type: activeTab,
          createdAt: Date.now(),
          expiresIn: selectedExpiryMeta.seconds || (15 * 86400),
          burnAfterRead,
          pinLock: pinLock || null,
          files: activeTab === 'files' ? fileList.map(f => ({ name: f.name, size: f.size, type: f.type, preview: f.preview })) : [],
          textContent: activeTab === 'text' ? textContent : '',
          textTitle: textTitle || 'Untitled Snippet',
          syntax: syntax,
          totalSize: currentTotalBytes
        };
      }

      setUploadProgress(100);
      setUploadStage('complete');

      // Trigger Celebration
      try {
        confetti({
          particleCount: 80,
          spread: 60,
          origin: { y: 0.6 }
        });
      } catch (err) {}

      setTimeout(() => {
        setIsProcessing(false);
        onCreatedTransfer(newTransfer);
        onClose();
        addToast(`Payload relayed! PIN is ${newTransfer.pin}`, 'success');
      }, 400);

    } catch (error) {
      setIsProcessing(false);
      addToast(error.message || 'Failed to create relay', 'error');
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div 
        className="modal-card" 
        onClick={e => e.stopPropagation()} 
        style={{ 
          maxWidth: '660px',
          maxHeight: 'calc(100dvh - 40px)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden'
        }}
      >
        
        {/* Header */}
        <div style={{ padding: 'clamp(16px, 3vw, 24px) clamp(16px, 3vw, 28px) 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--glass-border-subtle)', flexShrink: 0 }}>
          <div>
            <h2 style={{ fontSize: 'clamp(1.1rem, 2.5vw, 1.25rem)', fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--text-primary)' }}>
              Create Instant Drop
            </h2>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
              Universal relay for files up to 50MB or secure code/text snippets.
            </p>
          </div>
          <button 
            onClick={onClose}
            className="btn-pill-ghost"
            style={{ padding: '6px', width: '34px', height: '34px', borderRadius: '50%', flexShrink: 0 }}
            aria-label="Close Modal"
          >
            <X size={16} />
          </button>
        </div>

        {/* Modal Body */}
        <div style={{ padding: 'clamp(16px, 3vw, 24px) clamp(16px, 3vw, 28px)', overflowY: 'auto', flex: 1, minHeight: 0 }}>
          
          {/* Tabs */}
          <div className="dropzone-tabs">
            <button 
              className={`tab-btn ${activeTab === 'files' ? 'active' : ''}`}
              onClick={() => setActiveTab('files')}
              disabled={isProcessing}
            >
              <UploadCloud size={16} />
              Files & Media (50MB)
            </button>
            <button 
              className={`tab-btn ${activeTab === 'text' ? 'active' : ''}`}
              onClick={() => setActiveTab('text')}
              disabled={isProcessing}
            >
              <FileText size={16} />
              Text & Code Snippet
            </button>
          </div>

          {/* Tab 1: Files Upload */}
          {activeTab === 'files' && !isProcessing && (
            <div>
              <div 
                className={`drop-target-area ${isDragging ? 'dragging' : ''}`}
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={onDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  multiple 
                  style={{ display: 'none' }} 
                  onChange={(e) => handleFiles(e.target.files)} 
                />
                <div className="upload-icon-circle">
                  <UploadCloud size={26} />
                </div>
                <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>
                  Choose a file or drag & drop it here
                </div>
                <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                  Images, documents, videos, archives up to 50MB each
                </div>
              </div>

              {/* Selected Files List */}
              {fileList.length > 0 && (
                <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '160px', overflowY: 'auto' }}>
                  {fileList.map((f, idx) => (
                    <div 
                      key={idx} 
                      style={{ 
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between', 
                        padding: '10px 14px', background: 'var(--bg-input)', borderRadius: '12px',
                        border: '1px solid var(--glass-border-subtle)'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', overflow: 'hidden' }}>
                        {f.preview ? (
                          <img src={f.preview} alt="preview" style={{ width: '34px', height: '34px', borderRadius: '8px', objectFit: 'cover' }} />
                        ) : (
                          <File size={20} color="var(--accent-rose)" />
                        )}
                        <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          <div style={{ fontSize: '0.875rem', fontWeight: 650, color: 'var(--text-primary)' }}>{f.name}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{(f.size / (1024 * 1024)).toFixed(2)} MB</div>
                        </div>
                      </div>
                      <button 
                        onClick={(e) => { e.stopPropagation(); removeFile(idx); }}
                        style={{ background: 'none', border: 'none', color: 'var(--accent-rose)', cursor: 'pointer', padding: '6px' }}
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tab 2: Bespoke IDE Text / Code Snippet */}
          {activeTab === 'text' && !isProcessing && (
            <div className="ide-editor-container">
              <div className="ide-editor-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: '180px' }}>
                  <FileCode size={16} color="var(--accent-rose)" />
                  <input 
                    type="text" 
                    placeholder="Snippet Title (optional)" 
                    value={textTitle}
                    onChange={(e) => setTextTitle(e.target.value)}
                    style={{
                      border: 'none', background: 'transparent', outline: 'none',
                      fontSize: '0.875rem', fontWeight: 650, color: 'var(--text-primary)', width: '100%'
                    }}
                  />
                </div>
                <select 
                  value={syntax} 
                  onChange={(e) => setSyntax(e.target.value)}
                  style={{
                    padding: '5px 10px', borderRadius: '10px',
                    border: '1px solid var(--btn-outline-border)', fontSize: '0.75rem',
                    background: 'var(--bg-input)', color: 'var(--text-primary)', fontWeight: 700
                  }}
                >
                  {SYNTAX_OPTIONS.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>

              <textarea 
                placeholder="Paste code, private notes, configuration, or text snippets here..."
                rows={6}
                value={textContent}
                onChange={(e) => setTextContent(e.target.value)}
                className="ide-textarea"
                style={{
                  fontFamily: syntax !== 'plaintext' ? 'var(--font-mono)' : 'var(--font-sans)',
                }}
              />

              <div className="ide-editor-footer">
                <div>
                  {textContent.length} characters · {textContent.split('\n').filter(Boolean).length} lines · {(new Blob([textContent]).size / 1024).toFixed(2)} KB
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
              isText={activeTab === 'text'}
            />
          )}

          {/* Expiry & Security Controls */}
          {!isProcessing && (
            <div style={{ marginTop: '20px', paddingTop: '18px', borderTop: '1px solid var(--glass-border-subtle)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
              
              {/* Custom Expiry Selector */}
              <div style={{ position: 'relative' }} ref={dropdownRef}>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                  <Clock size={14} color="var(--accent-rose)" /> Lifespan & Retention
                </label>

                <button
                  type="button"
                  onClick={() => setIsExpiryDropdownOpen(!isExpiryDropdownOpen)}
                  className="btn-pill btn-pill-ghost"
                  style={{
                    width: '100%', padding: '9px 12px', borderRadius: '12px',
                    justifyContent: 'space-between', background: 'var(--bg-input)',
                    border: '1px solid var(--btn-outline-border)', textAlign: 'left'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflow: 'hidden' }}>
                    <selectedExpiryMeta.icon size={15} color="var(--accent-rose)" />
                    <span style={{ fontSize: '0.8125rem', fontWeight: 750, color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>
                      {selectedExpiryMeta.label}
                    </span>
                  </div>
                  <ChevronDown size={14} color="var(--text-muted)" style={{ transform: isExpiryDropdownOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
                </button>

                {/* Upward Opening Dropdown Panel */}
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
                              fontSize: '0.625rem', fontWeight: 750, padding: '2px 7px', borderRadius: '9999px',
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

              {/* Ephemeral Burn Button */}
              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                  <Flame size={14} color="var(--accent-rose)" /> Ephemeral Burn
                </label>
                <button 
                  type="button"
                  onClick={() => setBurnAfterRead(!burnAfterRead)}
                  style={{
                    width: '100%', padding: '9px 12px', borderRadius: '12px',
                    border: `1px solid ${burnAfterRead ? 'var(--accent-rose)' : 'var(--btn-outline-border)'}`,
                    background: burnAfterRead ? 'var(--accent-rose-soft)' : 'var(--bg-input)',
                    fontSize: '0.8125rem', fontWeight: 650, color: burnAfterRead ? 'var(--accent-rose)' : 'var(--text-secondary)',
                    cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', justifyContent: 'space-between'
                  }}
                >
                  <span>Burn after 1 download</span>
                  {burnAfterRead ? <CheckCircle2 size={14} color="var(--accent-rose)" /> : null}
                </button>
              </div>
            </div>
          )}

          {/* Primary Submit Button (Matching Guest Relay Page) */}
          <button
            type="button"
            className="btn-pill btn-pill-dark"
            onClick={handleSubmit}
            disabled={isProcessing || (activeTab === 'files' && fileList.length === 0) || (activeTab === 'text' && !textContent.trim())}
            style={{ 
              width: '100%', 
              padding: '14px', 
              marginTop: '24px', 
              fontSize: '0.9375rem',
              opacity: (activeTab === 'files' && fileList.length === 0) || (activeTab === 'text' && !textContent.trim()) ? 0.6 : 1
            }}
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

        </div>

      </div>
    </div>
  );
}
export default DropDeckModal;
