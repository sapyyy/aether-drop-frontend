import React from 'react';
import { Sparkles, ArrowRight, UploadCloud, FileText, Smartphone } from 'lucide-react';
import { FloatingWidgets } from './FloatingWidgets';

export function Hero({ onOpenDrop, onOpenReceive, completedDropsCount }) {
  return (
    <section className="hero-wrapper" id="home">
      {/* Eyebrow Pill Badge */}
      <div className="hero-eyebrow-container">
        <div className="hero-pill-badge">
          <span className="hero-pill-tag">Aether</span>
          <span>Universal 50MB Transfer & Text Relay</span>
        </div>
      </div>

      {/* Main Headline */}
      <h1 className="hero-headline">
        Take Control and Streamline Your Transfers with Aether
      </h1>

      {/* Subtitle */}
      <p className="hero-subtitle">
        Drop high-res images, files up to 50MB, or raw text snippets. Access them instantly from any browser with secure 6-digit codes or QR pairing.
      </p>

      {/* Main Action Group */}
      <div className="hero-actions-group">
        <button 
          className="btn-pill btn-pill-dark"
          onClick={onOpenDrop}
          style={{ padding: '14px 28px', fontSize: '1rem' }}
        >
          <UploadCloud size={20} />
          <span>Drop Files Now</span>
        </button>

        <div className="hero-metric-pill">
          <span className="metric-tag-pink">50MB</span>
          <span>max file size · 1M+ relays monthly</span>
        </div>
      </div>

      {/* Floating Constellation Widgets */}
      <FloatingWidgets completedCount={completedDropsCount} />
    </section>
  );
}
