import React from 'react';

export function TacticalDarkCanvas() {
  return (
    <div className="tactical-dark-backdrop" aria-hidden="true">
      {/* Precision Topographic & Waypoint Vector Grid (Subtle Ambient Visibility) */}
      <svg className="tactical-map-svg" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
        <defs>
          {/* Subtle Crimson Flare Gradient */}
          <radialGradient id="redFlare" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#EF4444" stopOpacity="0.14" />
            <stop offset="40%" stopColor="#DC2626" stopOpacity="0.05" />
            <stop offset="80%" stopColor="#991B1B" stopOpacity="0.01" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>

          {/* Subtle Cyan Flare Gradient */}
          <radialGradient id="cyanFlare" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#06B6D4" stopOpacity="0.12" />
            <stop offset="40%" stopColor="#0284C7" stopOpacity="0.04" />
            <stop offset="80%" stopColor="#0369A1" stopOpacity="0.01" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>

          {/* Subtle Amber Flare Gradient */}
          <radialGradient id="amberFlare" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.12" />
            <stop offset="40%" stopColor="#D97706" stopOpacity="0.04" />
            <stop offset="80%" stopColor="#78350F" stopOpacity="0.01" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Subtle Map Transit Curves */}
        <g stroke="rgba(255, 255, 255, 0.015)" strokeWidth="1" fill="none" strokeDasharray="3 5">
          <path d="M 60,280 C 320,240 540,380 880,340 S 1180,180 1400,220" />
          <path d="M 240,120 C 520,180 720,140 1020,220 S 1280,360 1440,340" />
          <path d="M 600,720 C 800,600 1020,640 1240,580 S 1360,680 1440,700" />
        </g>
        
        {/* Subtle Structural Lines */}
        <g stroke="rgba(255, 255, 255, 0.012)" strokeWidth="1" fill="none">
          <path d="M 0,380 Q 420,340 780,440 T 1440,400" />
          <path d="M 760,0 Q 800,340 960,560 T 1160,900" />
        </g>

        {/* ===================================================================
            SUBTLE PERIMETER LIGHT FLARES
            =================================================================== */}

        {/* 1. Crimson / Red Relay Beacon Flare (Top Right Perimeter) */}
        <g transform="translate(1180, 160)">
          <circle cx="0" cy="0" r="140" fill="url(#redFlare)" />
          <circle cx="0" cy="0" r="20" fill="none" stroke="rgba(239, 68, 68, 0.2)" strokeWidth="1">
            <animate attributeName="r" values="14;28;14" dur="3.6s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.5;0;0.5" dur="3.6s" repeatCount="indefinite" />
          </circle>
          <circle cx="0" cy="0" r="5" fill="#EF4444" opacity="0.8" />
          <circle cx="0" cy="0" r="2" fill="#FFFFFF" />
          
          <text x="14" y="4" fill="rgba(239, 68, 68, 0.45)" fontSize="10" fontFamily="var(--font-mono)" fontWeight="600">
            RELAY_NODE_01
          </text>
        </g>

        {/* 2. Amber Waypoint Flare (Mid Right Perimeter) */}
        <g transform="translate(1320, 440)">
          <circle cx="0" cy="0" r="110" fill="url(#amberFlare)" />
          <circle cx="0" cy="0" r="16" fill="none" stroke="rgba(245, 158, 11, 0.2)" strokeWidth="1">
            <animate attributeName="r" values="10;22;10" dur="3.2s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.45;0;0.45" dur="3.2s" repeatCount="indefinite" />
          </circle>
          <circle cx="0" cy="0" r="4.5" fill="#F59E0B" opacity="0.8" />
          <circle cx="0" cy="0" r="1.5" fill="#FFFFFF" />
          
          <text x="14" y="4" fill="rgba(245, 158, 11, 0.4)" fontSize="10" fontFamily="var(--font-mono)" fontWeight="600">
            PEER_GW_12MS
          </text>
        </g>

        {/* 3. Cyan Ephemeral Depot Flare (Far Lower Right) */}
        <g transform="translate(1120, 720)">
          <circle cx="0" cy="0" r="120" fill="url(#cyanFlare)" />
          <circle cx="0" cy="0" r="30" fill="rgba(6, 182, 212, 0.02)" stroke="rgba(6, 182, 212, 0.16)" strokeWidth="1" />
          <circle cx="0" cy="0" r="5" fill="#06B6D4" opacity="0.8" />
          <circle cx="0" cy="0" r="2" fill="#FFFFFF" />

          <text x="14" y="4" fill="rgba(6, 182, 212, 0.4)" fontSize="10" fontFamily="var(--font-mono)" fontWeight="600">
            VAULT_ACTIVE
          </text>
        </g>
      </svg>
    </div>
  );
}
