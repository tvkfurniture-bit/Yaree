import React, { useEffect } from 'react';
import { useAppStore } from '../stores/appStore';
import { IconAlert, IconCheck, IconClose } from './Icons';

export const DemoNoticeBanner: React.FC = () => {
  const { effectiveMode, enterDemoWorkspace, resetDemoWorkspace } = useAppStore();

  if (effectiveMode === 'live') {
    return null;
  }

  return (
    <div className="hm-demo-strip" role="status" aria-live="polite">
      <span className="hm-demo-pill">PROTOTYPE · DEMO DATA</span>
      <span>
        Sample Indian profiles, tasks &amp; simulated bookings shown. No real payments or live KYC
        checks are processed in demo mode.
      </span>
      <span style={{ display: 'inline-flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
        <button
          type="button"
          className="hm-btn hm-btn-sm hm-btn-secondary"
          style={{ minHeight: '28px', padding: '2px 10px', fontSize: '0.74rem' }}
          onClick={() => enterDemoWorkspace('WORKER')}
        >
          Demo Worker
        </button>
        <button
          type="button"
          className="hm-btn hm-btn-sm hm-btn-secondary"
          style={{ minHeight: '28px', padding: '2px 10px', fontSize: '0.74rem' }}
          onClick={() => enterDemoWorkspace('CUSTOMER')}
        >
          Demo Customer
        </button>
        <button
          type="button"
          className="hm-btn hm-btn-sm hm-btn-secondary"
          style={{ minHeight: '28px', padding: '2px 10px', fontSize: '0.74rem' }}
          onClick={() => enterDemoWorkspace('ADMIN')}
        >
          Demo Admin
        </button>
        <button
          type="button"
          className="hm-btn hm-btn-sm hm-btn-outline"
          style={{
            minHeight: '28px',
            padding: '2px 10px',
            fontSize: '0.74rem',
            background: 'transparent',
            color: '#FAF9F6',
            borderColor: 'rgba(250,249,246,0.35)',
          }}
          onClick={resetDemoWorkspace}
        >
          Reset
        </button>
      </span>
    </div>
  );
};

export const ToastHost: React.FC = () => {
  const { toast, clearToast } = useAppStore();

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(clearToast, 4200);
    return () => window.clearTimeout(timer);
  }, [toast, clearToast]);

  if (!toast) return null;

  const bg =
    toast.tone === 'error'
      ? 'var(--hm-error)'
      : toast.tone === 'success'
      ? 'var(--hm-primary-dark)'
      : 'var(--hm-text)';

  return (
    <div
      role="alert"
      style={{
        position: 'fixed',
        bottom: '80px',
        right: '18px',
        zIndex: 80,
        background: bg,
        color: '#ffffff',
        padding: '12px 16px',
        borderRadius: 'var(--hm-radius-md)',
        boxShadow: 'var(--hm-shadow-lg)',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        maxWidth: '380px',
        fontSize: '0.9rem',
      }}
    >
      {toast.tone === 'success' ? <IconCheck size={18} /> : <IconAlert size={18} />}
      <span style={{ flex: 1 }}>{toast.text}</span>
      <button
        type="button"
        onClick={clearToast}
        aria-label="Dismiss notification"
        style={{
          background: 'transparent',
          border: 'none',
          color: '#ffffff',
          cursor: 'pointer',
          padding: '2px',
          display: 'inline-flex',
        }}
      >
        <IconClose size={16} />
      </button>
    </div>
  );
};
