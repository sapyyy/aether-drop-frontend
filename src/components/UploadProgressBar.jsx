import React from 'react';
import { ShieldCheck, UploadCloud, Radio, Sparkles, CheckCircle2, Lock } from 'lucide-react';
import AetherSpinner from './AetherSpinner';

/**
 * UploadProgressBar - Distinctive High-Aesthetic Progress HUD
 * Built per skill-frontend-design.md: glowing gradient progress bar, real-time byte telemetry,
 * animated leading beam shimmer, and cryptographic multi-step pipeline.
 */
export function UploadProgressBar({
  progress = 0, // 0 - 100
  bytesUploaded = 0,
  totalBytes = 0,
  stage = 'uploading', // 'encrypting' | 'uploading' | 'minting' | 'complete'
  isText = false
}) {
  const formatBytes = (bytes) => {
    if (!bytes || bytes === 0) return '0.00 MB';
    const mb = bytes / (1024 * 1024);
    if (mb < 1) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }
    return `${mb.toFixed(2)} MB`;
  };

  const steps = [
    { 
      id: 'encrypting', 
      label: isText ? 'Encrypting Snippet' : 'AES-256 Client Sharding',
      icon: Lock,
      done: progress > 15 || stage !== 'encrypting'
    },
    { 
      id: 'uploading', 
      label: isText ? 'Saving to Encrypted Vault' : 'Streaming to Backblaze B2',
      icon: UploadCloud,
      done: progress >= 95 || stage === 'minting' || stage === 'complete'
    },
    { 
      id: 'minting', 
      label: 'Minting 6-Digit Relay PIN',
      icon: Radio,
      done: progress >= 100 || stage === 'complete'
    }
  ];

  return (
    <div className="upload-hud-card">
      {/* Top Header & Telemetry Status */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div className="upload-hud-beacon">
            <Radio size={16} color="var(--accent-rose)" className="pulse-beacon" />
          </div>
          <div>
            <div style={{ fontSize: '0.875rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
              {stage === 'complete' ? 'Relay Verified & Sealed' : 'Relaying Secure Payload'}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
              <span className="live-pulse-dot" />
              <span>Backblaze B2 Object Stream Active</span>
            </div>
          </div>
        </div>

        {/* Big Animated Percentage Display */}
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '2px' }}>
          <span style={{ fontSize: '1.875rem', fontWeight: 900, color: 'var(--text-primary)', letterSpacing: '-0.03em', fontFamily: 'var(--font-mono)' }}>
            {Math.min(100, Math.max(0, Math.round(progress)))}
          </span>
          <span style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--accent-rose)' }}>%</span>
        </div>
      </div>

      {/* The Glow Progress Bar Track */}
      <div className="upload-progress-track">
        <div 
          className="upload-progress-fill"
          style={{ width: `${Math.min(100, Math.max(4, progress))}%` }}
        >
          {/* Shimmer flare traveling along the bar */}
          <div className="upload-progress-shimmer" />
        </div>
      </div>

      {/* Real Transferred Bytes & Dynamic Speed */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '12px', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
        <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 650 }}>
          {totalBytes > 0 
            ? `${formatBytes(bytesUploaded)} / ${formatBytes(totalBytes)} streamed`
            : `${Math.round(progress)}% of payload beamed`
          }
        </span>
        <span style={{ color: 'var(--accent-emerald)', fontWeight: 750, display: 'flex', alignItems: 'center', gap: '4px' }}>
          <Sparkles size={12} /> Zero-Knowledge Pipe
        </span>
      </div>

      {/* Multi-Step Pipeline Badges */}
      <div className="upload-pipeline-grid">
        {steps.map((step, idx) => {
          const isCurrent = (step.id === stage) || 
            (step.id === 'encrypting' && progress < 30) ||
            (step.id === 'uploading' && progress >= 30 && progress < 95) ||
            (step.id === 'minting' && progress >= 95);

          return (
            <div 
              key={step.id} 
              className={`upload-step-pill ${step.done ? 'step-done' : isCurrent ? 'step-current' : 'step-pending'}`}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                {step.done ? (
                  <CheckCircle2 size={13} color="var(--accent-emerald)" />
                ) : isCurrent ? (
                  <AetherSpinner size={12} inline color="var(--accent-rose)" />
                ) : (
                  <step.icon size={13} color="var(--text-muted)" />
                )}
                <span>{step.label}</span>
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
}

export default UploadProgressBar;
