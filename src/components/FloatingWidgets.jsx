import React from 'react';
import { TrendingUp, ArrowUpRight, ShieldCheck, Activity } from 'lucide-react';

export function FloatingWidgets({ completedCount = 327, activeTransfers = 3 }) {
  return (
    <div className="widgets-constellation">
      {/* Left Widget: Completed Drops */}
      <div className="glass-widget-card widget-left-card tint-green">
        <div className="widget-title-sm">Completed Drops</div>
        <div className="widget-stat-row">
          <span className="widget-stat-num">{completedCount}</span>
          <span className="widget-stat-badge">
            +11.02%
            <TrendingUp size={14} />
          </span>
        </div>
        <div className="widget-stat-subtext">
          1,391 payload units relayed securely today
        </div>
      </div>

      {/* Center Widget: Transfer Analytics Curve */}
      <div className="glass-widget-card widget-center-card">
        <div className="chart-header">
          <span className="widget-title-sm" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Activity size={14} color="var(--accent-pink)" />
            Relay Bandwidth
          </span>
          <span className="chart-badge-pill">+23%</span>
        </div>
        
        {/* Responsive SVG Wave Curve */}
        <div style={{ height: '60px', width: '100%', position: 'relative' }}>
          <svg viewBox="0 0 200 60" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
            <defs>
              <linearGradient id="curveGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--accent-pink)" stopOpacity="0.25" />
                <stop offset="100%" stopColor="var(--accent-pink)" stopOpacity="0.0" />
              </linearGradient>
            </defs>
            <path
              d="M 0,45 Q 35,52 65,30 T 130,22 T 200,35"
              fill="none"
              stroke="var(--accent-pink)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d="M 0,45 Q 35,52 65,30 T 130,22 T 200,35 L 200,60 L 0,60 Z"
              fill="url(#curveGradient)"
            />
            {/* Pulsing point */}
            <circle cx="130" cy="22" r="4.5" fill="var(--accent-pink)" />
            <circle cx="130" cy="22" r="8" fill="var(--accent-pink-soft)">
              <animate attributeName="r" values="4;9;4" dur="2s" repeatCount="indefinite" />
            </circle>
          </svg>
        </div>
      </div>

      {/* Right Widget: Project Statistic Radial Gauge */}
      <div className="glass-widget-card widget-right-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="widget-title-sm" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
            <ShieldCheck size={14} color="var(--accent-emerald)" />
            Vault Capacity
          </span>
          <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>50MB Cap</span>
        </div>

        <div className="dial-wrapper">
          {/* Radial Arc SVG */}
          <svg viewBox="0 0 120 70" width="130" height="70">
            <path
              d="M 15,60 A 45,45 0 0,1 105,60"
              fill="none"
              stroke="rgba(148, 163, 184, 0.3)"
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray="2, 4"
            />
            <path
              d="M 15,60 A 45,45 0 0,1 105,60"
              fill="none"
              stroke="var(--text-primary)"
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray="142"
              strokeDashoffset="40"
            />
          </svg>
          <div className="dial-center-val">72<span style={{ fontSize: '1rem', fontWeight: 600 }}>%</span></div>
        </div>

        <div className="dial-meta-row">
          <div>
            <span style={{ color: 'var(--text-muted)' }}>Completed </span>
            <strong>62%</strong>
          </div>
          <div>
            <span style={{ color: 'var(--text-muted)' }}>In relay </span>
            <strong>32%</strong>
          </div>
        </div>
      </div>
    </div>
  );
}
