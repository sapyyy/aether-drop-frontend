import React, { useState } from 'react';
import { Globe, X } from 'lucide-react';

export function BottomPrivacyBar({ onAccept, onDecline }) {
  const [visible, setVisible] = useState(true);

  if (!visible) return null;

  return (
    <aside className="bottom-privacy-dock" role="dialog" aria-label="Privacy and Ephemeral Policy">
      <div className="privacy-content">
        <Globe className="privacy-globe-icon" strokeWidth={1.5} />
        <div>
          We Use Cookies And Ephemeral Cryptography To Provide Zero-Knowledge 50MB Relays. Read Our Privacy Policy For More Information.
        </div>
      </div>

      <div className="privacy-btn-group">
        <button 
          className="btn-pill-sm btn-pill-sm-outline"
          onClick={() => {
            setVisible(false);
            if (onDecline) onDecline();
          }}
        >
          Decline
        </button>
        <button 
          className="btn-pill-sm btn-pill-sm-dark"
          onClick={() => {
            setVisible(false);
            if (onAccept) onAccept();
          }}
        >
          Accept
        </button>
      </div>
    </aside>
  );
}
