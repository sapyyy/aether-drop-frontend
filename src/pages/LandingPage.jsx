import React, { useState } from 'react';
import { 
  UploadCloud, KeyRound, Shield, Clock, HardDrive, 
  Flame, FileText, ChevronDown, ChevronUp, Layers, 
  ArrowRight, CheckCircle2, Lock, Sparkles, Heart, Zap, ArrowUpRight
} from 'lucide-react';

export function LandingPage({ 
  onNavigate, 
  onOpenDrop, 
  onOpenReceive, 
  completedDropsCount = 329 
}) {
  const [openFaq, setOpenFaq] = useState(null);

  const features = [
    {
      icon: <Zap size={22} color="var(--accent-rose)" />,
      title: "50MB Universal Capacity",
      desc: "Beam high-resolution images, RAW captures, PDFs, and code archives without compression loss or sign-up friction."
    },
    {
      icon: <KeyRound size={22} color="var(--accent-amber)" />,
      title: "6-Digit Punch Access",
      desc: "Retrieve your payload from any browser or screen by punching in a 6-digit numeric code or scanning a QR code."
    },
    {
      icon: <Flame size={22} color="var(--accent-emerald)" />,
      title: "Zero-Knowledge Ephemeral",
      desc: "Dynamic size-weighted decay with a guaranteed 15-day minimum buffer and optional single-read burn-on-download."
    }
  ];

  const faqs = [
    {
      q: 'Do I need an account to send or receive files?',
      a: 'No. AetherDrop offers a dedicated anonymous guest terminal where anyone can instantly beam files up to 50MB or secure text snippets with zero registration.'
    },
    {
      q: 'How does the size-weighted retention system work?',
      a: 'To guarantee optimal network reliability, files have dynamic lifespans with a guaranteed minimum safety buffer of at least 15 days. Text snippets and small files (< 1MB) stay active for 30 days.'
    },
    {
      q: 'What is Ephemeral Burn-on-Read?',
      a: 'When Burn-on-Read is enabled, the payload is permanently purged from cloud storage the instant the receiver views or downloads it once. Zero residual traces remain.'
    },
    {
      q: 'How are public transfers secured?',
      a: 'Every drop is assigned a collision-free 6-digit punch code. For additional privacy, senders can lock their payload with an optional secondary password.'
    },
    {
      q: 'What advantages do authenticated accounts have?',
      a: 'Creating a free account unlocks a personal cloud vault to track your active relays, check download analytics, and manage private storage.'
    }
  ];

  const toggleFaq = (idx) => {
    setOpenFaq(openFaq === idx ? null : idx);
  };

  return (
    <div style={{ width: '100%' }}>
      
      {/* =========================================================================
          1. HERO SECTION
          ========================================================================= */}
      <section style={{ maxWidth: '1120px', margin: '0 auto', padding: 'clamp(40px, 8vw, 80px) clamp(16px, 3vw, 24px) 60px', textAlign: 'center' }}>
        
        {/* Badge Pill */}
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 16px', background: 'var(--bg-surface)', border: '1px solid var(--glass-border-subtle)', borderRadius: '9999px', marginBottom: '24px' }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent-rose)', display: 'inline-block' }} />
          <span style={{ fontSize: '0.8125rem', fontWeight: 750, letterSpacing: '0.04em', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>
            Encrypted Ephemeral Cloud Relay
          </span>
        </div>

        {/* Hero Title */}
        <h1 style={{ fontSize: 'clamp(2.5rem, 5vw, 4.25rem)', fontWeight: 900, letterSpacing: '-0.04em', lineHeight: 1.08, color: 'var(--text-primary)', maxWidth: '840px', margin: '0 auto 20px' }}>
          Beam files and code with <span style={{ background: 'linear-gradient(135deg, var(--accent-rose), var(--accent-pink))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>zero friction</span>.
        </h1>

        {/* Subtitle */}
        <p style={{ fontSize: 'clamp(1rem, 2vw, 1.1875rem)', color: 'var(--text-secondary)', maxWidth: '620px', margin: '0 auto 36px', lineHeight: 1.6 }}>
          Instant, anonymous peer-to-peer payload transfers up to 50MB. Protected with cryptographically secure 6-digit punch codes and automatic burn-on-read.
        </p>

        {/* Call to Actions */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '14px', flexWrap: 'wrap', marginBottom: '48px' }}>
          <button 
            className="btn-pill btn-pill-dark"
            onClick={() => onNavigate('guest')}
            style={{ padding: '14px 28px', fontSize: '0.9375rem' }}
          >
            <UploadCloud size={18} />
            <span>Launch Guest Relay</span>
            <ArrowRight size={16} />
          </button>

          <button 
            className="btn-pill btn-pill-ghost"
            onClick={onOpenReceive}
            style={{ padding: '14px 24px', fontSize: '0.9375rem' }}
          >
            <KeyRound size={17} />
            <span>Receive by PIN</span>
          </button>
        </div>

        {/* Live Metrics Strip */}
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '24px', padding: '12px 28px', background: 'var(--bg-surface)', border: '1px solid var(--glass-border-subtle)', borderRadius: '16px', flexWrap: 'wrap', justifyContent: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Universal Limit:</span>
            <strong style={{ fontSize: '0.8125rem', color: 'var(--text-primary)' }}>50 MB</strong>
          </div>
          <span style={{ color: 'var(--glass-border-subtle)' }}>•</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Retention Buffer:</span>
            <strong style={{ fontSize: '0.8125rem', color: 'var(--accent-emerald)' }}>15 Days Guaranteed</strong>
          </div>
          <span style={{ color: 'var(--glass-border-subtle)' }}>•</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Relays Completed:</span>
            <strong style={{ fontSize: '0.8125rem', color: 'var(--accent-rose)' }}>{completedDropsCount}</strong>
          </div>
        </div>

      </section>

      {/* =========================================================================
          2. CORE FEATURES SECTION
          ========================================================================= */}
      <section id="features" className="reveal" style={{ maxWidth: '1120px', margin: '0 auto', padding: '40px clamp(16px, 3vw, 24px) 60px' }}>
        <div className="reveal-stagger" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
          {features.map((f, i) => (
            <div 
              key={i} 
              className="glass-widget-card"
              style={{ padding: '32px 28px', display: 'flex', flexDirection: 'column', gap: '14px' }}
            >
              <div style={{ width: '46px', height: '46px', borderRadius: '14px', background: 'var(--bg-input)', border: '1px solid var(--glass-border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {f.icon}
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
                {f.title}
              </h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* =========================================================================
          3. PROTOCOL ARCHITECTURE (3-STEP WORKFLOW)
          ========================================================================= */}
      <section className="reveal" style={{ maxWidth: '1120px', margin: '0 auto', padding: '40px clamp(16px, 3vw, 24px) 60px' }}>
        
        <div style={{ textAlign: 'center', marginBottom: '44px' }}>
          <span className="hero-pill-tag" style={{ marginBottom: '10px', display: 'inline-flex' }}>
            PROTOCOL WORKFLOW
          </span>
          <h2 style={{ fontSize: 'clamp(1.5rem, 3.5vw, 2rem)', fontWeight: 850, letterSpacing: '-0.03em', color: 'var(--text-primary)' }}>
            How Ephemeral Beaming Works
          </h2>
          <p style={{ fontSize: '0.9375rem', color: 'var(--text-secondary)', maxWidth: '500px', margin: '8px auto 0' }}>
            A streamlined 3-step pipeline designed for speed and complete confidentiality.
          </p>
        </div>

        <div className="reveal-stagger" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px' }}>
          
          <div className="glass-widget-card" style={{ padding: '32px 28px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'var(--accent-rose-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--accent-rose-glow)', marginBottom: '18px' }}>
              <UploadCloud size={22} color="var(--accent-rose)" />
            </div>
            <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--accent-rose)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '6px' }}>
              STEP 01
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '8px' }}>
              Drop Payload
            </h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              Select any file up to 50MB or paste formatted code snippets with syntax highlighting.
            </p>
          </div>

          <div className="glass-widget-card" style={{ padding: '32px 28px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'var(--accent-amber-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(245, 158, 11, 0.3)', marginBottom: '18px' }}>
              <KeyRound size={22} color="var(--accent-amber)" />
            </div>
            <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--accent-amber)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '6px' }}>
              STEP 02
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '8px' }}>
              6-Digit PIN Generated
            </h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              Receive an instantaneous 6-digit numeric punch code. Share the code with your recipient.
            </p>
          </div>

          <div className="glass-widget-card" style={{ padding: '32px 28px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'var(--accent-emerald-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(16, 185, 129, 0.3)', marginBottom: '18px' }}>
              <Flame size={22} color="var(--accent-emerald)" />
            </div>
            <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--accent-emerald)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '6px' }}>
              STEP 03
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '8px' }}>
              Instant Pickup & Burn
            </h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              The receiver punches in the PIN from any device. Shards are purged permanently after download.
            </p>
          </div>

        </div>

      </section>

      {/* =========================================================================
          4. ACCESS TIERS & CAPABILITIES (THEME MATCHED CARDS)
          ========================================================================= */}
      <section className="reveal" style={{ maxWidth: '980px', margin: '0 auto', padding: '40px clamp(16px, 3vw, 24px) 60px' }}>
        
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <span className="hero-pill-tag" style={{ marginBottom: '10px', display: 'inline-flex' }}>
            ACCESS TIERS
          </span>
          <h2 style={{ fontSize: 'clamp(1.5rem, 3.5vw, 2rem)', fontWeight: 850, letterSpacing: '-0.03em', color: 'var(--text-primary)' }}>
            Choose How You Beam
          </h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
          
          {/* Tier 1: Anonymous Guest */}
          <div 
            style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--glass-border-subtle)',
              borderRadius: '24px',
              padding: '36px 32px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between'
            }}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <span className="hero-pill-tag" style={{ fontSize: '0.6875rem' }}>PUBLIC TIER</span>
                <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>No Sign-in</span>
              </div>
              <h3 style={{ fontSize: '1.5rem', fontWeight: 850, color: 'var(--text-primary)', marginBottom: '8px' }}>
                Anonymous Guest
              </h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '24px', lineHeight: 1.6 }}>
                Instant ephemeral beaming without creating an account.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '32px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                  <CheckCircle2 size={16} color="var(--accent-emerald)" />
                  <span>50MB Universal file upload</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                  <CheckCircle2 size={16} color="var(--accent-emerald)" />
                  <span>Text & formatted code snippets</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                  <CheckCircle2 size={16} color="var(--accent-emerald)" />
                  <span>6-Digit PIN & QR code generation</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                  <CheckCircle2 size={16} color="var(--accent-emerald)" />
                  <span>Ephemeral Burn-on-Read toggle</span>
                </div>
              </div>
            </div>

            <button 
              className="btn-pill btn-pill-dark"
              onClick={() => onNavigate('guest')}
              style={{ width: '100%', padding: '12px' }}
            >
              <span>Use Guest Relay</span>
              <ArrowRight size={15} />
            </button>
          </div>

          {/* Tier 2: Authenticated Vault */}
          <div 
            style={{
              background: 'linear-gradient(135deg, var(--accent-rose-soft), var(--bg-surface-elevated))',
              border: '1px solid var(--accent-rose-glow)',
              borderRadius: '24px',
              padding: '36px 32px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              boxShadow: 'var(--glass-shadow-lg)'
            }}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <span className="hero-pill-tag" style={{ fontSize: '0.6875rem', background: 'var(--accent-rose-soft)', color: 'var(--accent-rose)', border: '1px solid var(--accent-rose-glow)' }}>
                  AUTHENTICATED
                </span>
                <span style={{ fontSize: '0.8125rem', color: 'var(--accent-rose)', fontWeight: 700 }}>Free Account</span>
              </div>
              <h3 style={{ fontSize: '1.5rem', fontWeight: 850, color: 'var(--text-primary)', marginBottom: '8px' }}>
                Registered Vault
              </h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '24px', lineHeight: 1.6 }}>
                Persistent cloud workspace with complete history and password encryption.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '32px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                  <CheckCircle2 size={16} color="var(--accent-rose)" />
                  <span>All Anonymous Guest features</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                  <CheckCircle2 size={16} color="var(--accent-rose)" />
                  <span>Personal Vault with history sync</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                  <CheckCircle2 size={16} color="var(--accent-rose)" />
                  <span>Secondary password protection</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                  <CheckCircle2 size={16} color="var(--accent-rose)" />
                  <span>Download analytics & instant purge</span>
                </div>
              </div>
            </div>

            <button 
              className="btn-pill btn-pill-dark"
              onClick={() => onNavigate('auth')}
              style={{ width: '100%', padding: '12px' }}
            >
              <span>Create Free Account</span>
              <ArrowRight size={15} />
            </button>
          </div>

        </div>

      </section>

      {/* =========================================================================
          5. FREQUENTLY ASKED QUESTIONS (CLEAN TYPOGRAPHY)
          ========================================================================= */}
      <section id="faq" className="reveal" style={{ maxWidth: '820px', margin: '0 auto', padding: '40px clamp(16px, 3vw, 24px) 80px' }}>
        
        <div style={{ textAlign: 'center', marginBottom: '36px' }}>
          <span className="hero-pill-tag" style={{ marginBottom: '10px', display: 'inline-flex' }}>
            FAQ
          </span>
          <h2 style={{ fontSize: 'clamp(1.5rem, 3.5vw, 2rem)', fontWeight: 850, letterSpacing: '-0.03em', color: 'var(--text-primary)' }}>
            Frequently Asked Questions
          </h2>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {faqs.map((faq, idx) => (
            <div 
              key={idx}
              style={{
                background: 'var(--bg-surface)',
                border: '1px solid var(--glass-border-subtle)',
                borderRadius: '16px',
                overflow: 'hidden'
              }}
            >
              <button 
                onClick={() => toggleFaq(idx)}
                style={{
                  width: '100%', padding: '18px 22px', background: 'transparent',
                  border: 'none', display: 'flex', justifyContent: 'space-between',
                  alignItems: 'center', cursor: 'pointer', textAlign: 'left',
                  fontFamily: 'var(--font-sans)'
                }}
              >
                <span style={{ fontSize: '0.9375rem', fontWeight: 750, color: 'var(--text-primary)', letterSpacing: '-0.01em' }}>
                  {faq.q}
                </span>
                {openFaq === idx ? (
                  <ChevronUp size={16} color="var(--accent-rose)" />
                ) : (
                  <ChevronDown size={16} color="var(--text-muted)" />
                )}
              </button>

              {openFaq === idx && (
                <div style={{ padding: '0 22px 18px', fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.7, borderTop: '1px solid var(--glass-border-subtle)', paddingTop: '14px', fontFamily: 'var(--font-sans)' }}>
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>

      </section>

      {/* =========================================================================
          6. FOOTER (Exact Credit: 'created by sapyyy with love')
          ========================================================================= */}
      <footer style={{ borderTop: '1px solid var(--glass-border-subtle)', background: 'var(--bg-surface)', padding: '40px clamp(16px, 3vw, 24px)' }}>
        <div style={{ maxWidth: '1120px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: 'var(--accent-rose-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--accent-rose-glow)' }}>
              <Layers size={15} color="var(--accent-rose)" />
            </div>
            <span style={{ fontSize: '1rem', fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--text-primary)' }}>
              AetherDrop
            </span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              · Ephemeral Cloud Relay
            </span>
          </div>

          {/* Exact wording requested: created by sapyyy with love */}
          <div style={{ fontSize: '0.875rem', fontWeight: 650, color: 'var(--text-secondary)' }}>
            created by <strong style={{ color: 'var(--accent-rose)', fontWeight: 800 }}>sapyyy</strong> with love
          </div>

        </div>
      </footer>

    </div>
  );
}
