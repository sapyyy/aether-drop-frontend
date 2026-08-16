import React from 'react';
import { Zap, ShieldCheck, Key } from 'lucide-react';

export function FeaturesSection({ onOpenDrop }) {
  const features = [
    {
      icon: <Zap size={22} color="var(--accent-rose)" />,
      title: "50MB Universal Capacity",
      desc: "Upload anything from high-resolution images, RAW captures, PDFs, and code archives to videos without compression loss."
    },
    {
      icon: <Key size={22} color="var(--accent-amber)" />,
      title: "6-Digit Punch Access",
      desc: "Forget long URLs and accounts. Punch a 6-digit code or scan a QR code from your phone camera to pull files immediately."
    },
    {
      icon: <ShieldCheck size={22} color="var(--accent-emerald)" />,
      title: "Zero-Knowledge Ephemeral",
      desc: "Custom expiration timers down to 15 minutes. Optional 'Burn after 1 read' auto-purges files from memory instantly."
    }
  ];

  return (
    <section className="features-container" id="features" style={{ maxWidth: '1200px', margin: '0 auto', padding: '60px 24px 100px', position: 'relative', zIndex: 10 }}>
      <div style={{ textAlign: 'center', marginBottom: '48px' }}>
        <div className="hero-pill-badge" style={{ marginBottom: '16px' }}>
          <span className="hero-pill-tag">Engineering</span>
          <span>Built for frictionless digital relay</span>
        </div>
        <h2 style={{ fontSize: '2.25rem', fontWeight: 850, letterSpacing: '-0.03em', color: 'var(--text-primary)', marginBottom: '14px' }}>
          Engineered for Instant Frictionless Transfers
        </h2>
        <p style={{ fontSize: '1.0625rem', color: 'var(--text-secondary)', maxWidth: '620px', margin: '0 auto' }}>
          No accounts required, no tracking, and zero bloated enterprise setups. Just pure peer-to-peer performance.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
        {features.map((f, i) => (
          <div 
            key={i} 
            className="glass-widget-card"
            style={{ padding: '32px 28px', display: 'flex', flexDirection: 'column', gap: '14px' }}
          >
            <div style={{ width: '46px', height: '46px', borderRadius: '12px', background: 'var(--bg-input)', border: '1px solid var(--glass-border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 14px rgba(0,0,0,0.06)' }}>
              {f.icon}
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 750, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
              {f.title}
            </h3>
            <p style={{ fontSize: '0.9375rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              {f.desc}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
