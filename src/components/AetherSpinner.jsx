import React from 'react';

/**
 * AetherSpinner - Distinctive Orbital Telemetry Spinner
 * Designed per skill-frontend-design.md: tactical concentric radar rings, glowing pip, high-contrast label.
 */
export function AetherSpinner({ 
  size = 20, 
  color = 'var(--accent-rose)', 
  label = null, 
  sublabel = null,
  inline = false,
  className = ''
}) {
  const spinnerElement = (
    <div 
      className={`aether-spinner-wrapper ${className}`} 
      style={{ 
        width: size, 
        height: size, 
        position: 'relative', 
        display: 'inline-flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        flexShrink: 0
      }}
    >
      {/* Outer Orbital Ring */}
      <svg 
        viewBox="0 0 50 50" 
        style={{ 
          width: '100%', 
          height: '100%', 
          animation: 'aetherOrbitalSpin 1s cubic-bezier(0.4, 0, 0.2, 1) infinite' 
        }}
      >
        <circle
          cx="25"
          cy="25"
          r="20"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          strokeDasharray="80"
          strokeDashoffset="60"
          strokeLinecap="round"
          style={{ color, opacity: 0.85 }}
        />
        {/* Glow Pip on the leading edge */}
        <circle
          cx="25"
          cy="5"
          r="2.5"
          fill="#FFFFFF"
          style={{ filter: `drop-shadow(0 0 4px ${color})` }}
        />
      </svg>

      {/* Inner Radar Core Pulse */}
      <div 
        style={{
          position: 'absolute',
          width: Math.max(4, size * 0.22),
          height: Math.max(4, size * 0.22),
          borderRadius: '50%',
          backgroundColor: color,
          boxShadow: `0 0 8px ${color}`,
          animation: 'aetherCorePulse 1.4s ease-in-out infinite alternate'
        }}
      />
    </div>
  );

  if (inline && !label) {
    return spinnerElement;
  }

  return (
    <div 
      style={{ 
        display: inline ? 'inline-flex' : 'flex', 
        flexDirection: inline ? 'row' : 'column',
        alignItems: 'center', 
        justifyContent: 'center',
        gap: inline ? '10px' : '14px',
        textAlign: 'center'
      }}
    >
      {spinnerElement}
      {label && (
        <div>
          <div style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.01em' }}>
            {label}
          </div>
          {sublabel && (
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '3px' }}>
              {sublabel}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default AetherSpinner;
