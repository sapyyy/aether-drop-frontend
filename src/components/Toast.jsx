import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export function ToastContainer({ toasts, onDismiss }) {
  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="toast-stack" aria-live="polite">
      {toasts.map(t => {
        const toastType = t.type || 'info';
        return (
          <div 
            key={t.id} 
            className={`toast-item toast-${toastType}`}
          >
            <div className="toast-icon-badge">
              {toastType === 'success' && <CheckCircle2 size={16} />}
              {toastType === 'error' && <AlertCircle size={16} />}
              {toastType === 'info' && <Info size={16} />}
            </div>

            <div style={{ flex: 1, paddingRight: '8px', lineHeight: 1.35 }}>
              {t.message}
            </div>

            <button 
              onClick={() => onDismiss(t.id)}
              className="btn-pill-ghost"
              style={{
                padding: '4px',
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                flexShrink: 0
              }}
              aria-label="Dismiss notification"
            >
              <X size={13} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
export default ToastContainer;
