import React, { useState } from 'react';
import { DemoNoticeBanner } from '../components/DemoNoticeBanner';
import { IconClose, IconMenu, IconPlus } from '../components/Icons';
import { useAuth } from '../hooks/useAuth';
import { useAppStore } from '../stores/appStore';
import type { PublicRoute, SupportedLocale } from '../types/domain';

const PUBLIC_NAV_ITEMS: Array<{ route: PublicRoute; label: string }> = [
  { route: 'home', label: 'Home' },
  { route: 'explore-services', label: 'Explore Services' },
  { route: 'find-professionals', label: 'Find Professionals' },
  { route: 'browse-tasks', label: 'Browse Tasks' },
  { route: 'how-it-works', label: 'How HIREME Works' },
  { route: 'become-worker', label: 'Become a Worker' },
  { route: 'business-solutions', label: 'Business Solutions' },
];

export const PublicLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { route, locale, setLocale, navigate, setTaskPostModalOpen } = useAppStore();
  const { isAuthenticated, isWorker, isAdmin, currentUser, signOut } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleNav = (target: PublicRoute) => {
    setDrawerOpen(false);
    navigate(target);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <DemoNoticeBanner />

      <header className="hm-header">
        <div className="hm-container hm-header-inner">
          <button type="button" className="hm-brand" onClick={() => handleNav('home')}>
            <span className="hm-brand-mark" aria-hidden="true">H</span>
            <span>
              <span className="hm-brand-name">HIREME</span>
              <span className="hm-brand-tag">Your Time. Your Skills.</span>
            </span>
          </button>

          <nav className="hm-nav-desktop" aria-label="Primary navigation">
            {PUBLIC_NAV_ITEMS.map((item) => (
              <button
                key={item.route}
                type="button"
                className={`hm-nav-link ${route === item.route ? 'active' : ''}`}
                onClick={() => handleNav(item.route)}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="hm-header-actions">
            <select
              aria-label="Language"
              className="hm-select"
              style={{ minHeight: '36px', padding: '4px 10px', width: 'auto', fontSize: '0.8rem' }}
              value={locale}
              onChange={(e) => setLocale(e.target.value as SupportedLocale)}
            >
              <option value="en-IN">EN</option>
              <option value="hi-IN">हिन्दी</option>
              <option value="bn-IN">বাংলা</option>
            </select>

            <button
              type="button"
              className="hm-btn hm-btn-outline hm-btn-sm"
              onClick={() => setTaskPostModalOpen(true)}
            >
              <IconPlus size={15} />
              <span className="hm-nav-desktop" style={{ display: 'inline' }}>Post Task</span>
            </button>

            {isAuthenticated ? (
              <button
                type="button"
                className="hm-btn hm-btn-primary hm-btn-sm"
                onClick={() =>
                  navigate(isAdmin ? 'admin-overview' : isWorker ? 'worker-dashboard' : 'customer-dashboard')
                }
              >
                Workspace
              </button>
            ) : (
              <button
                type="button"
                className="hm-btn hm-btn-primary hm-btn-sm"
                onClick={() => handleNav('sign-in')}
              >
                Sign In
              </button>
            )}

            <button
              type="button"
              className="hm-icon-btn hm-hamburger-only"
              aria-label={drawerOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={drawerOpen}
              onClick={() => setDrawerOpen((o) => !o)}
            >
              {drawerOpen ? <IconClose size={20} /> : <IconMenu size={20} />}
            </button>
          </div>
        </div>

        {drawerOpen && (
          <nav className="hm-mobile-drawer" aria-label="Mobile navigation">
            {PUBLIC_NAV_ITEMS.map((item) => (
              <button
                key={item.route}
                type="button"
                className={`hm-nav-link ${route === item.route ? 'active' : ''}`}
                onClick={() => handleNav(item.route)}
              >
                {item.label}
              </button>
            ))}
            {isAuthenticated ? (
              <>
                <button
                  type="button"
                  className="hm-nav-link"
                  onClick={() => {
                    setDrawerOpen(false);
                    navigate('worker-dashboard');
                  }}
                >
                  Worker Dashboard
                </button>
                <button
                  type="button"
                  className="hm-nav-link"
                  onClick={() => {
                    setDrawerOpen(false);
                    navigate('customer-dashboard');
                  }}
                >
                  Customer Dashboard
                </button>
                {isAdmin && (
                  <button
                    type="button"
                    className="hm-nav-link"
                    onClick={() => {
                      setDrawerOpen(false);
                      navigate('admin-overview');
                    }}
                  >
                    Admin Console
                  </button>
                )}
                <button
                  type="button"
                  className="hm-nav-link"
                  onClick={() => {
                    setDrawerOpen(false);
                    void signOut();
                  }}
                >
                  Sign Out ({currentUser?.fullName})
                </button>
              </>
            ) : (
              <button
                type="button"
                className="hm-btn hm-btn-primary"
                onClick={() => handleNav('sign-in')}
              >
                Sign In with OTP
              </button>
            )}
          </nav>
        )}
      </header>

      <main style={{ flex: 1 }}>{children}</main>

      <footer className="hm-footer">
        <div className="hm-container">
          <div className="hm-footer-grid">
            <div>
              <h3 style={{ color: '#FAF9F6', marginBottom: '8px' }}>HIREME</h3>
              <p style={{ fontSize: '0.88rem', maxWidth: '320px' }}>
                Your Time. Your Skills. Your Earning Opportunities. Connecting 18+ eligible workers
                with physical and digital work across India.
              </p>
              <p style={{ fontSize: '0.78rem', color: '#9f9c92' }}>
                Worker Protection Charter: Zero fees to register or apply for work.
              </p>
            </div>

            <div>
              <h4 style={{ color: '#FAF9F6', marginBottom: '10px' }}>Marketplace</h4>
              <div style={{ display: 'grid', gap: '6px', justifyItems: 'start' }}>
                <button type="button" className="hm-nav-link" onClick={() => handleNav('explore-services')}>
                  Explore Services
                </button>
                <button type="button" className="hm-nav-link" onClick={() => handleNav('find-professionals')}>
                  Find Professionals
                </button>
                <button type="button" className="hm-nav-link" onClick={() => handleNav('browse-tasks')}>
                  Browse Tasks
                </button>
              </div>
            </div>

            <div>
              <h4 style={{ color: '#FAF9F6', marginBottom: '10px' }}>Get Started</h4>
              <div style={{ display: 'grid', gap: '6px', justifyItems: 'start' }}>
                <button type="button" className="hm-nav-link" onClick={() => handleNav('how-it-works')}>
                  How HIREME Works
                </button>
                <button type="button" className="hm-nav-link" onClick={() => handleNav('become-worker')}>
                  Become a Worker
                </button>
                <button type="button" className="hm-nav-link" onClick={() => handleNav('business-solutions')}>
                  Business Solutions
                </button>
              </div>
            </div>

            <div>
              <h4 style={{ color: '#FAF9F6', marginBottom: '10px' }}>India Launch Scope</h4>
              <p style={{ fontSize: '0.82rem', margin: '0 0 8px' }}>
                Digital Services: Pan-India Remote
              </p>
              <p style={{ fontSize: '0.82rem', margin: 0 }}>
                Physical Services Pilot: Kolkata · Expansion Candidates: Bengaluru &amp; Pune
              </p>
            </div>
          </div>

          <div
            style={{
              paddingTop: '18px',
              borderTop: '1px solid rgba(250,249,246,0.14)',
              display: 'flex',
              justifyContent: 'space-between',
              gap: '12px',
              flexWrap: 'wrap',
              fontSize: '0.78rem',
              color: '#a8a59b',
            }}
          >
            <span>© {new Date().getFullYear()} HIREME Unified Workforce Marketplace</span>
            <span>OTP Auth · DPDP Privacy Readiness · 18+ Eligible Workers Only</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
