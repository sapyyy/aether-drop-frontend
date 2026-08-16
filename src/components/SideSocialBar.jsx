import React from 'react';
import { UploadCloud, KeyRound, Clock, ClipboardPaste, Send } from 'lucide-react';

export function SideSocialBar({ onOpenDrop, onOpenReceive, onOpenRecent, onTriggerPaste, addToast }) {
  return (
    <aside className="floating-side-dock" aria-label="Quick Navigation">
      {/* 1. Quick Drop Trigger */}
      <button 
        className="dock-btn active-highlight" 
        onClick={onOpenDrop}
        title="Drop Files & Media (Up to 50MB)"
        aria-label="Create New Drop"
      >
        <UploadCloud size={19} />
      </button>

      {/* 2. Enter 6-Digit PIN */}
      <button 
        className="dock-btn" 
        onClick={onOpenReceive}
        title="Enter 6-Digit PIN to Retrieve"
        aria-label="Enter PIN"
      >
        <KeyRound size={18} />
      </button>
      
      {/* 3. Recent Beams */}
      <button 
        className="dock-btn" 
        onClick={onOpenRecent}
        title="View Active Beams & Transfers"
        aria-label="Recent Transfers"
      >
        <Clock size={18} />
      </button>

      {/* 4. Clipboard Direct Paste */}
      <button 
        className="dock-btn" 
        onClick={onTriggerPaste}
        title="Paste Clipboard Content (Ctrl+V)"
        aria-label="Paste from Clipboard"
      >
        <ClipboardPaste size={18} />
      </button>

      {/* 5. Network Mesh Status */}
      <button 
        className="dock-btn" 
        onClick={() => addToast("Mesh Relay: 14 Edge Regions Online · Zero-Knowledge Active", "info")}
        title="Mesh Relay Active"
        aria-label="Relay Status"
      >
        <Send size={18} />
      </button>
    </aside>
  );
}
