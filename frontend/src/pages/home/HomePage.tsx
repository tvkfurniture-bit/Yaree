import React, { useState } from 'react';
import { DemoBadge } from '../../components/Badges';
import {
  CategoryIcon,
  IconBriefcase,
  IconCalendar,
  IconMapPin,
  IconSearch,
  IconShieldCheck,
  IconSparkles,
} from '../../components/Icons';
import { ServiceCard } from '../../components/ServiceCard';
import { TaskCard } from '../../components/TaskCard';
import { WorkerCard } from '../../components/WorkerCard';
import {
  getCategoryName,
  getChildCategories,
  getLocalizedStrings,
  getParentCategories,
} from '../../services/marketplaceService';
import { useAppStore } from '../../stores/appStore';

export const HomePage: React.FC = () => {
  const {
    locale,
    categories,
    workers,
    services,
    tasks,
    navigate,
    setSearchFilters,
    openServiceModal,
    openBookingModal,
    setTaskPostModalOpen,
  } = useAppStore();

  const strings = getLocalizedStrings(locale);
  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('');

  const parentCategories = getParentCategories(categories);
  const childCategories = getChildCategories(categories).slice(0, 8);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchFilters({ keyword: keyword.trim(), city: location.trim(), categoryId: '' });
    navigate('explore-services');
  };

  return (
    <div>
      {/* 2, 3, 4, 5, 6. Hero Section + Search Bar + Dual CTAs */}
      <section className="hm-hero">
        <div className="hm-container hm-hero-grid">
          <div>
            <span className="hm-badge hm-badge-brand" style={{ marginBottom: '12px' }}>
              <IconSparkles size={13} /> Digital Pan-India · Kolkata Physical Pilot
            </span>
            <h1>{strings.heroHeadline}</h1>
            <p style={{ fontSize: '1.08rem', maxWidth: '560px', color: 'var(--hm-text-muted)' }}>
              {strings.heroSubheading}
            </p>

            <form className="hm-search-bar" onSubmit={handleHeroSearch} role="search">
              <div className="hm-search-field">
                <IconSearch size={17} />
                <input
                  type="text"
                  aria-label="Service or skill"
                  placeholder={strings.searchPlaceholder}
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                />
              </div>

              <div className="hm-search-field">
                <IconMapPin size={17} />
                <input
                  type="text"
                  aria-label="Location"
                  placeholder={strings.locationPlaceholder}
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>

              <button type="submit" className="hm-btn hm-btn-primary">
                {strings.searchButton}
              </button>
            </form>

            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="hm-btn hm-btn-primary"
                onClick={() => navigate('browse-tasks')}
              >
                {strings.ctaFindWork}
              </button>
              <button
                type="button"
                className="hm-btn hm-btn-outline"
                onClick={() => navigate('find-professionals')}
              >
                {strings.ctaHirePros}
              </button>
              <button
                type="button"
                className="hm-btn hm-btn-secondary"
                onClick={() => setTaskPostModalOpen(true)}
              >
                Post a Task
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <img
              src="./illustrations/hero-workforce.svg"
              alt="HIREME physical and digital Indian workforce illustration"
              style={{ width: '100%', maxWidth: '520px', height: 'auto', borderRadius: 'var(--hm-radius-lg)' }}
            />
          </div>
        </div>
      </section>

      {/* 7. Illustrated Category Discovery */}
      <section className="hm-section-alt">
        <div className="hm-container">
          <div className="hm-section-head">
            <div>
              <h2>Explore Work &amp; Service Categories</h2>
              <p style={{ margin: 0 }}>
                Dynamic categories across remote digital skills and active local city zones.
              </p>
            </div>
            <button
              type="button"
              className="hm-btn hm-btn-outline hm-btn-sm"
              onClick={() => navigate('explore-services')}
            >
              View All Services
            </button>
          </div>

          <div className="hm-grid-3" style={{ marginBottom: '20px' }}>
            {parentCategories.map((cat) => (
              <button
                key={cat.categoryId}
                type="button"
                className="hm-card hm-card-hover"
                style={{ textAlign: 'left', cursor: 'pointer', display: 'flex', gap: '14px', alignItems: 'flex-start' }}
                onClick={() => {
                  setSearchFilters({ categoryId: cat.categoryId, keyword: '', city: '' });
                  navigate('explore-services');
                }}
              >
                <span
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: '12px',
                    background: 'var(--hm-primary-soft)',
                    color: 'var(--hm-primary-dark)',
                    display: 'grid',
                    placeItems: 'center',
                    flexShrink: 0,
                  }}
                >
                  <CategoryIcon iconName={cat.iconName} size={22} />
                </span>
                <div>
                  <h3 style={{ margin: '0 0 4px' }}>{cat.name}</h3>
                  <p style={{ margin: '0 0 8px', fontSize: '0.86rem' }}>{cat.description}</p>
                  <span className="hm-badge hm-badge-neutral">
                    {cat.permittedModes.join(' · ')}
                  </span>
                </div>
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {childCategories.map((sub) => (
              <button
                key={sub.categoryId}
                type="button"
                className="hm-btn hm-btn-outline hm-btn-sm"
                onClick={() => {
                  setSearchFilters({ categoryId: sub.categoryId, keyword: '', city: '' });
                  navigate('explore-services');
                }}
              >
                {sub.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Featured Professional Cards */}
      <section className="hm-section">
        <div className="hm-container">
          <div className="hm-section-head">
            <div>
              <h2>Featured Professionals</h2>
              <p style={{ margin: 0 }}>
                Shareable professional portfolios with clear availability and granular verification labels.
              </p>
            </div>
            <button
              type="button"
              className="hm-btn hm-btn-outline hm-btn-sm"
              onClick={() => navigate('find-professionals')}
            >
              Find Professionals
            </button>
          </div>

          <div className="hm-grid-2">
            {workers.slice(0, 4).map((w) => (
              <WorkerCard
                key={w.profileId}
                worker={w}
                onOpenProfile={(slug) => navigate('public-profile', { profileSlug: slug })}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 9. Popular Services */}
      <section className="hm-section-alt">
        <div className="hm-container">
          <div className="hm-section-head">
            <div>
              <h2>Popular Services</h2>
              <p style={{ margin: 0 }}>Clear INR packages, hourly rates, and scheduled bookings.</p>
            </div>
            <button
              type="button"
              className="hm-btn hm-btn-outline hm-btn-sm"
              onClick={() => navigate('explore-services')}
            >
              Explore All
            </button>
          </div>

          <div className="hm-grid-4">
            {services.slice(0, 4).map((srv) => (
              <ServiceCard
                key={srv.serviceId}
                service={srv}
                categoryName={getCategoryName(categories, srv.categoryId)}
                onViewDetails={(s) => openServiceModal(s)}
                onBookService={(s) => openBookingModal(s)}
                onOpenWorkerProfile={(slug) => navigate('public-profile', { profileSlug: slug })}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 10. Recently Posted Tasks */}
      <section className="hm-section">
        <div className="hm-container">
          <div className="hm-section-head">
            <div>
              <h2>Recently Posted Tasks</h2>
              <p style={{ margin: 0 }}>Submit a quotation for remote or local work—zero application fees.</p>
            </div>
            <button
              type="button"
              className="hm-btn hm-btn-outline hm-btn-sm"
              onClick={() => navigate('browse-tasks')}
            >
              Browse All Tasks
            </button>
          </div>

          <div className="hm-grid-3">
            {tasks.slice(0, 3).map((tsk) => (
              <TaskCard
                key={tsk.taskId}
                task={tsk}
                categoryName={getCategoryName(categories, tsk.categoryId)}
                onApply={() => navigate('browse-tasks')}
                actionLabel="View & Quote"
              />
            ))}
          </div>
        </div>
      </section>

      {/* 11. How HIREME Works */}
      <section className="hm-section-alt">
        <div className="hm-container">
          <div className="hm-section-head">
            <div>
              <h2>How HIREME Works</h2>
              <p style={{ margin: 0 }}>Simple, transparent workflows for workers, households, and businesses.</p>
            </div>
            <button
              type="button"
              className="hm-btn hm-btn-outline hm-btn-sm"
              onClick={() => navigate('how-it-works')}
            >
              Detailed Guide
            </button>
          </div>

          <div className="hm-grid-3">
            <div className="hm-card">
              <span className="hm-badge hm-badge-brand" style={{ marginBottom: '10px' }}>Step 1</span>
              <h3>Create Profile &amp; Availability</h3>
              <p style={{ margin: 0, fontSize: '0.9rem' }}>
                Verify via Email OTP (18+ only), set your skills, and toggle available days &amp; time slots ON or OFF.
              </p>
            </div>
            <div className="hm-card">
              <span className="hm-badge hm-badge-brand" style={{ marginBottom: '10px' }}>Step 2</span>
              <h3>Book Services or Quote Tasks</h3>
              <p style={{ margin: 0, fontSize: '0.9rem' }}>
                Customers book packaged services or review worker quotations with clear INR scope before work begins.
              </p>
            </div>
            <div className="hm-card">
              <span className="hm-badge hm-badge-brand" style={{ marginBottom: '10px' }}>Step 3</span>
              <h3>Deliver, Confirm &amp; Build Reputation</h3>
              <p style={{ margin: 0, fontSize: '0.9rem' }}>
                Remote sessions support Google Meet; completed bookings unlock transparent settlements and verified reviews.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 12. Worker Success Stories (Clearly Labelled Demonstration Content) */}
      <section className="hm-section">
        <div className="hm-container">
          <div className="hm-section-head">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '6px' }}>
                <h2 style={{ margin: 0 }}>Illustrative Worker Journeys</h2>
                <DemoBadge label="Demonstration Content" />
              </div>
              <p style={{ margin: 0 }}>
                Sample scenarios illustrating how HIREME works across segments (not guaranteed income).
              </p>
            </div>
          </div>

          <div className="hm-grid-3">
            <div className="hm-card-sand">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <strong>Priya S. · Student, Kolkata</strong>
                <DemoBadge label="Demo Story" />
              </div>
              <p style={{ fontSize: '0.88rem', margin: 0 }}>
                Publishes evening availability for spreadsheet cleanup and MIS reports, building a shareable
                portfolio alongside college classes.
              </p>
            </div>
            <div className="hm-card-sand">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <strong>Arjun C. · Technician, Kolkata</strong>
                <DemoBadge label="Demo Story" />
              </div>
              <p style={{ fontSize: '0.88rem', margin: 0 }}>
                Uses scheduled local slots and physical check-in/out logs to win repeat residential repair bookings
                without middleman lock-in.
              </p>
            </div>
            <div className="hm-card-sand">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <strong>Ananya K. · Designer, Pune</strong>
                <DemoBadge label="Demo Story" />
              </div>
              <p style={{ fontSize: '0.88rem', margin: 0 }}>
                Serves Indian SMEs remotely across Bengaluru, Delhi, and Kolkata through her public HIREME
                profile link and QR code.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 13. Business Workforce Solutions */}
      <section className="hm-section-alt">
        <div className="hm-container">
          <div className="hm-card" style={{ display: 'grid', gap: '18px', padding: '28px', background: 'var(--hm-surface)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '20px', flexWrap: 'wrap' }}>
              <div style={{ maxWidth: '640px' }}>
                <span className="hm-badge hm-badge-info" style={{ marginBottom: '10px' }}>
                  <IconBriefcase size={13} /> HIREME for Businesses
                </span>
                <h2>Flexible Workforce Capacity for Growing Teams</h2>
                <p style={{ margin: 0 }}>
                  Create an organization account with multiple authorized team members, post recurring shifts,
                  audit inventories, and manage multi-worker projects cleanly.
                </p>
              </div>
              <button
                type="button"
                className="hm-btn hm-btn-primary"
                onClick={() => navigate('business-solutions')}
              >
                Explore Business Solutions
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 14. Trust, Safety & Worker Protection Charter */}
      <section className="hm-section">
        <div className="hm-container">
          <div className="hm-section-head">
            <div>
              <h2>Trust, Safety &amp; Worker Protection Charter</h2>
              <p style={{ margin: 0 }}>Built for dignity, transparent terms, and Indian privacy compliance.</p>
            </div>
          </div>

          <div className="hm-grid-3">
            <div className="hm-card">
              <IconShieldCheck size={24} />
              <h3 style={{ marginTop: '10px' }}>Zero Fee to Apply</h3>
              <p style={{ margin: 0, fontSize: '0.88rem' }}>
                Registration, profile hosting, availability management, and task applications are always free for workers.
              </p>
            </div>
            <div className="hm-card">
              <IconMapPin size={24} />
              <h3 style={{ marginTop: '10px' }}>Privacy &amp; Physical Safety</h3>
              <p style={{ margin: 0, fontSize: '0.88rem' }}>
                Home addresses and identity documents never appear publicly. Physical jobs include check-in/out logs.
              </p>
            </div>
            <div className="hm-card">
              <IconCalendar size={24} />
              <h3 style={{ marginTop: '10px' }}>Clear Verification Labels</h3>
              <p style={{ margin: 0, fontSize: '0.88rem' }}>
                Badges explicitly state whether email, identity, or professional credentials have been reviewed.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 15. Honest Mobile Experience Preview (Does NOT claim native app is live) */}
      <section className="hm-section-alt">
        <div className="hm-container">
          <div className="hm-card" style={{ background: 'var(--hm-primary)', color: '#FAF9F6', padding: '28px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
              <div style={{ maxWidth: '640px' }}>
                <span className="hm-badge" style={{ background: 'rgba(255,255,255,0.18)', color: '#FAF9F6', marginBottom: '10px' }}>
                  Mobile-First Web Experience · Native App Planned
                </span>
                <h2 style={{ color: '#FAF9F6' }}>Designed for Any Indian Smartphone Today</h2>
                <p style={{ color: '#E9F2ED', margin: 0 }}>
                  HIREME runs smoothly in your mobile browser on low-bandwidth connections today. Dedicated
                  Android and iOS apps are planned for future release and are not yet published on app stores.
                </p>
              </div>
              <button
                type="button"
                className="hm-btn hm-btn-secondary"
                onClick={() => navigate('become-worker')}
              >
                Get Started on Web
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
