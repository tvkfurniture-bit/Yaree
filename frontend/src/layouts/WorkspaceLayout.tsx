import React, { useState } from 'react';
import { DemoNoticeBanner } from '../components/DemoNoticeBanner';
import {
  IconBriefcase,
  IconCalendar,
  IconClose,
  IconHome,
  IconMenu,
  IconSearch,
  IconSettings,
  IconShieldCheck,
  IconSparkles,
  IconStar,
  IconUsers,
  IconWallet,
} from '../components/Icons';
import { useAuth } from '../hooks/useAuth';
import { useAppStore } from '../stores/appStore';
import type { AdminRoute, AppRoute, CustomerRoute, WorkerRoute } from '../types/domain';

interface NavEntry {
  route: AppRoute;
  label: string;
  shortLabel?: string;
  icon: React.ReactNode;
}

const WORKER_NAV: NavEntry[] = [
  { route: 'worker-dashboard', label: 'Worker Dashboard', shortLabel: 'Home', icon: <IconHome size={17} /> },
  { route: 'worker-profile', label: 'My Profile', shortLabel: 'Profile', icon: <IconUsers size={17} /> },
  { route: 'worker-services', label: 'My Services', shortLabel: 'Services', icon: <IconSparkles size={17} /> },
  { route: 'worker-tasks', label: 'Available Tasks', shortLabel: 'Tasks', icon: <IconSearch size={17} /> },
  { route: 'worker-applications', label: 'My Applications', icon: <IconBriefcase size={17} /> },
  { route: 'worker-bookings', label: 'My Bookings', shortLabel: 'Bookings', icon: <IconCalendar size={17} /> },
  { route: 'worker-availability', label: 'Availability Calendar', icon: <IconCalendar size={17} /> },
  { route: 'worker-portfolio', label: 'Portfolio', icon: <IconSparkles size={17} /> },
  { route: 'worker-earnings', label: 'Earnings', shortLabel: 'Earnings', icon: <IconWallet size={17} /> },
  { route: 'worker-reviews', label: 'Reviews', icon: <IconStar size={17} /> },
  { route: 'worker-settings', label: 'Settings', icon: <IconSettings size={17} /> },
];

const CUSTOMER_NAV: NavEntry[] = [
  { route: 'customer-dashboard', label: 'Customer Dashboard', shortLabel: 'Home', icon: <IconHome size={17} /> },
  { route: 'customer-discover', label: 'Discover Workers', shortLabel: 'Discover', icon: <IconSearch size={17} /> },
  { route: 'customer-tasks', label: 'My Tasks', shortLabel: 'Tasks', icon: <IconBriefcase size={17} /> },
  { route: 'customer-bookings', label: 'My Bookings', shortLabel: 'Bookings', icon: <IconCalendar size={17} /> },
  { route: 'customer-payments', label: 'Payments', shortLabel: 'Payments', icon: <IconWallet size={17} /> },
  { route: 'customer-reviews', label: 'Reviews', icon: <IconStar size={17} /> },
  { route: 'customer-settings', label: 'Settings', shortLabel: 'Settings', icon: <IconSettings size={17} /> },
];

const ADMIN_NAV: NavEntry[] = [
  { route: 'admin-overview', label: 'Overview', shortLabel: 'Overview', icon: <IconHome size={17} /> },
  { route: 'admin-users', label: 'Users', shortLabel: 'Users', icon: <IconUsers size={17} /> },
  { route: 'admin-categories', label: 'Categories', shortLabel: 'Categories', icon: <IconSparkles size={17} /> },
  { route: 'admin-services', label: 'Services', icon: <IconBriefcase size={17} /> },
  { route: 'admin-tasks', label: 'Tasks', icon: <IconSearch size={17} /> },
  { route: 'admin-bookings', label: 'Bookings', shortLabel: 'Bookings', icon: <IconCalendar size={17} /> },
  { route: 'admin-transactions', label: 'Transactions', icon: <IconWallet size={17} /> },
  { route: 'admin-settlements', label: 'Settlements', icon: <IconWallet size={17} /> },
  { route: 'admin-verification', label: 'Verification', shortLabel: 'Verify', icon: <IconShieldCheck size={17} /> },
  { route: 'admin-disputes', label: 'Disputes', icon: <IconShieldCheck size={17} /> },
  { route: 'admin-reports', label: 'Reports', icon: <IconStar size={17} /> },
  { route: 'admin-configuration', label: 'Configuration', icon: <IconSettings size={17} /> },
];

export const WorkspaceLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { route, workspaceGroup, navigate } = useAppStore();
  const { currentUser, isAdmin, signOut } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: NavEntry[] =
    workspaceGroup === 'WORKER'
      ? WORKER_NAV
      : workspaceGroup === 'CUSTOMER'
      ? CUSTOMER_NAV
      : ADMIN_NAV;

  const bottomShortcuts = navItems.filter((item) => item.shortLabel).slice(0, 5);

  const handleSelect = (target: AppRoute) => {
    setMobileMenuOpen(false);
    navigate(target);
  };

  const switchRoleGroup = (group: 'WORKER' | 'CUSTOMER' | 'ADMIN') => {
    setMobileMenuOpen(false);
    if (group === 'WORKER') navigate('worker-dashboard' as WorkerRoute);
    else if (group === 'CUSTOMER') navigate('customer-dashboard' as CustomerRoute);
    else navigate('admin-overview' as AdminRoute);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <DemoNoticeBanner />

      <header className="hm-header">
        <div className="hm-container hm-header-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button type="button" className="hm-brand" onClick={() => navigate('home')}>
              <span className="hm-brand-mark" aria-hidden="true">H</span>
              <span>
                <span className="hm-brand-name">HIREME</span>
                <span className="hm-brand-tag">{workspaceGroup} WORKSPACE</span>
              </span>
            </button>
          </div>

          <div className="hm-header-actions">
            <div className="hm-nav-desktop" style={{ gap: '6px' }}>
              <button
                type="button"
                className={`hm-btn hm-btn-sm ${workspaceGroup === 'WORKER' ? 'hm-btn-primary' : 'hm-btn-outline'}`}
                onClick={() => switchRoleGroup('WORKER')}
              >
                Worker
              </button>
              <button
                type="button"
                className={`hm-btn hm-btn-sm ${workspaceGroup === 'CUSTOMER' ? 'hm-btn-primary' : 'hm-btn-outline'}`}
                onClick={() => switchRoleGroup('CUSTOMER')}
              >
                Customer
              </button>
              {(isAdmin || workspaceGroup === 'ADMIN') && (
                <button
                  type="button"
                  className={`hm-btn hm-btn-sm ${workspaceGroup === 'ADMIN' ? 'hm-btn-primary' : 'hm-btn-outline'}`}
                  onClick={() => switchRoleGroup('ADMIN')}
                >
                  Admin
                </button>
              )}
              <button
                type="button"
                className="hm-btn hm-btn-sm hm-btn-secondary"
                onClick={() => navigate('home')}
              >
                Marketplace
              </button>
            </div>

            {currentUser && (
              <button
                type="button"
                className="hm-btn hm-btn-outline hm-btn-sm"
                onClick={() => void signOut()}
              >
                Sign Out
              </button>
            )}

            <button
              type="button"
              className="hm-icon-btn hm-hamburger-only"
              aria-label="Toggle workspace menu"
              onClick={() => setMobileMenuOpen((v) => !v)}
            >
              {mobileMenuOpen ? <IconClose size={20} /> : <IconMenu size={20} />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="hm-mobile-drawer">
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '10px' }}>
              <button type="button" className="hm-btn hm-btn-sm hm-btn-outline" onClick={() => switchRoleGroup('WORKER')}>
                Worker Mode
              </button>
              <button type="button" className="hm-btn hm-btn-sm hm-btn-outline" onClick={() => switchRoleGroup('CUSTOMER')}>
                Customer Mode
              </button>
              <button type="button" className="hm-btn hm-btn-sm hm-btn-outline" onClick={() => switchRoleGroup('ADMIN')}>
                Admin Mode
              </button>
              <button type="button" className="hm-btn hm-btn-sm hm-btn-secondary" onClick={() => handleSelect('home')}>
                Public Site
              </button>
            </div>

            {navItems.map((item) => (
              <button
                key={item.route}
                type="button"
                className={`hm-nav-link ${route === item.route ? 'active' : ''}`}
                onClick={() => handleSelect(item.route)}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </header>

      <div className="hm-workspace-shell">
        <aside className="hm-sidebar" aria-label={`${workspaceGroup} navigation`}>
          <div style={{ padding: '0 8px 14px', borderBottom: '1px solid var(--hm-border)', marginBottom: '12px' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--hm-text-soft)', fontWeight: 700 }}>
              SIGNED IN AS
            </div>
            <div style={{ fontWeight: 700, fontSize: '0.95rem', marginTop: '2px' }}>
              {currentUser?.fullName || 'Demonstration Preview'}
            </div>
          </div>

          <div className="hm-sidebar-list">
            {navItems.map((item) => (
              <button
                key={item.route}
                type="button"
                className={`hm-sidebar-item ${route === item.route ? 'active' : ''}`}
                onClick={() => handleSelect(item.route)}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </aside>

        <main className="hm-workspace-main">{children}</main>
      </div>

      {/* Fixed Mobile Bottom Navigation for Authenticated Workspaces */}
      <nav className="hm-bottom-nav" aria-label="Mobile quick navigation">
        {bottomShortcuts.map((item) => (
          <button
            key={item.route}
            type="button"
            className={`hm-bottom-nav-btn ${route === item.route ? 'active' : ''}`}
            onClick={() => handleSelect(item.route)}
          >
            {item.icon}
            <span>{item.shortLabel}</span>
          </button>
        ))}
      </nav>
    </div>
  );
};
