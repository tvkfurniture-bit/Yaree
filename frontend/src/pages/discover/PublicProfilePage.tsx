import React, { useEffect, useState } from 'react';
import {
  AvailabilityBadge,
  DemoBadge,
  UserAvatar,
  VerificationBadge,
} from '../../components/Badges';
import {
  IconClose,
  IconMapPin,
  IconQrCode,
  IconShare,
  IconStar,
  IconVideo,
} from '../../components/Icons';
import { ServiceCard } from '../../components/ServiceCard';
import { getCategoryName } from '../../services/marketplaceService';
import { useAppStore } from '../../stores/appStore';
import { formatIstDate } from '../../utils/formatters';

export const PublicProfilePage: React.FC = () => {
  const {
    selectedProfileSlug,
    workers,
    services,
    reviews,
    categories,
    navigate,
    openServiceModal,
    openBookingModal,
    setTaskPostModalOpen,
    showToast,
  } = useAppStore();

  const [showQrModal, setShowQrModal] = useState(false);

  const worker =
    workers.find((w) => w.slug === selectedProfileSlug) || workers[0];

  useEffect(() => {
    if (typeof document === 'undefined' || !worker) return;
    const originalTitle = document.title;
    document.title = `${worker.displayName} — ${worker.headline} | HIREME`;

    let metaDesc = document.querySelector('meta[name="description"]');
    const originalDesc = metaDesc ? metaDesc.getAttribute('content') : '';

    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.setAttribute('name', 'description');
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute('content', `${worker.displayName} (${worker.city}): ${worker.bio}`);

    return () => {
      document.title = originalTitle;
      if (metaDesc && originalDesc !== null) {
        metaDesc.setAttribute('content', originalDesc || '');
      }
    };
  }, [worker]);

  if (!worker) {
    return (
      <section className="hm-section">
        <div className="hm-container">
          <div className="hm-card-sand" style={{ textAlign: 'center', padding: '40px 20px' }}>
            <h2>Profile not found</h2>
            <button
              type="button"
              className="hm-btn hm-btn-primary"
              onClick={() => navigate('find-professionals')}
            >
              Browse Professionals
            </button>
          </div>
        </div>
      </section>
    );
  }

  const workerServices = services.filter((s) => s.workerId === worker.userId && s.active);
  const workerReviews = reviews.filter((r) => r.revieweeId === worker.userId);
  const publicUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}#/p/${worker.slug}`
      : `https://hireme.example/p/${worker.slug}`;

  const handleShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: `${worker.displayName} on HIREME`,
          text: worker.headline,
          url: publicUrl,
        });
        return;
      } catch {
        // Fallback to clipboard copy
      }
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(publicUrl);
      showToast('Public profile URL copied to clipboard.', 'success');
    }
  };

  return (
    <section className="hm-section">
      <div className="hm-container" style={{ display: 'grid', gap: '24px' }}>
        {/* Header Identity Card */}
        <div className="hm-card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '18px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
              <UserAvatar name={worker.displayName} avatarUrl={worker.avatarUrl} size={84} />
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '6px' }}>
                  <h1 style={{ margin: 0, fontSize: 'clamp(1.45rem, 2.5vw, 2rem)' }}>
                    {worker.displayName}
                  </h1>
                  <AvailabilityBadge available={worker.globalAvailable} />
                  {worker.isDemonstrationData && <DemoBadge />}
                </div>
                <p style={{ margin: '0 0 10px', fontSize: '1rem', fontWeight: 600, color: 'var(--hm-text)' }}>
                  {worker.headline}
                </p>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center', fontSize: '0.86rem' }}>
                  <span className="hm-badge hm-badge-neutral">
                    <IconMapPin size={13} />
                    {worker.city}
                    {worker.locality ? `, ${worker.locality}` : ''} · {worker.workModes.join(' & ')}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: 700 }}>
                    <span style={{ color: '#D97706', display: 'inline-flex' }}><IconStar size={14} /></span>
                    {worker.ratingAvg.toFixed(1)} ({worker.ratingCount} reviews) · {worker.completedBookingsCount} completed
                  </span>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button type="button" className="hm-btn hm-btn-outline hm-btn-sm" onClick={() => void handleShare()}>
                <IconShare size={15} /> Share Profile
              </button>
              <button type="button" className="hm-btn hm-btn-outline hm-btn-sm" onClick={() => setShowQrModal(true)}>
                <IconQrCode size={15} /> Hiring Link / QR
              </button>
              <button
                type="button"
                className="hm-btn hm-btn-primary"
                onClick={() => {
                  if (workerServices[0]) openBookingModal(workerServices[0]);
                  else setTaskPostModalOpen(true);
                }}
              >
                {workerServices[0] ? 'Book Service' : 'Request Quotation'}
              </button>
            </div>
          </div>

          {/* Granular Verification Checks */}
          <div
            className="hm-card-sand"
            style={{ marginTop: '18px', padding: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}
          >
            <VerificationBadge tier={worker.verificationTier} showExplanation />
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {worker.verifiedChecks.map((chk) => (
                <span key={chk} className="hm-badge hm-badge-brand">{chk}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Bio, Skills, Education & Experience */}
        <div className="hm-grid-2">
          <div className="hm-card">
            <h3>About</h3>
            <p style={{ color: 'var(--hm-text-muted)' }}>{worker.bio}</p>
            <div style={{ fontSize: '0.86rem', color: 'var(--hm-text-soft)' }}>
              <strong>Languages:</strong> {worker.languages.join(', ')}
            </div>
            {Object.keys(worker.socialLinks).length > 0 && (
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '12px' }}>
                {Object.entries(worker.socialLinks).map(([key, url]) => (
                  <a
                    key={key}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hm-btn hm-btn-outline hm-btn-sm"
                  >
                    {key}
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="hm-card" style={{ display: 'grid', gap: '14px' }}>
            <div>
              <h3>Skills &amp; Capabilities</h3>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {worker.skills.map((sk) => (
                  <span key={sk.skillId} className="hm-badge hm-badge-brand">
                    {sk.name} · {sk.level || 'INTERMEDIATE'} ({sk.verificationType?.replace('_', ' ') || 'SELF DECLARED'})
                  </span>
                ))}
              </div>
            </div>

            {worker.education.length > 0 && (
              <div>
                <h4>Education</h4>
                {worker.education.map((ed, i) => (
                  <div key={i} style={{ fontSize: '0.88rem', color: 'var(--hm-text-muted)' }}>
                    {ed.degree} — {ed.institution} ({ed.year})
                  </div>
                ))}
              </div>
            )}

            {worker.experience.length > 0 && (
              <div>
                <h4>Experience</h4>
                {worker.experience.map((ex, i) => (
                  <div key={i} style={{ fontSize: '0.88rem', color: 'var(--hm-text-muted)' }}>
                    {ex.role} · {ex.organization} ({ex.duration})
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Active Services */}
        <div>
          <h2>Published Services ({workerServices.length})</h2>
          <div className="hm-grid-3">
            {workerServices.map((srv) => (
              <ServiceCard
                key={srv.serviceId}
                service={srv}
                categoryName={getCategoryName(categories, srv.categoryId)}
                onViewDetails={(s) => openServiceModal(s)}
                onBookService={(s) => openBookingModal(s)}
              />
            ))}
          </div>
        </div>

        {/* Portfolio & Work Evidence */}
        <div>
          <h2>Portfolio &amp; Work Evidence</h2>
          {worker.portfolio.length === 0 ? (
            <div className="hm-card-sand">
              <p style={{ margin: 0 }}>No public portfolio items added yet.</p>
            </div>
          ) : (
            <div className="hm-grid-3">
              {worker.portfolio.map((item) => (
                <article key={item.itemId} className="hm-card">
                  <div style={{ borderRadius: '10px', overflow: 'hidden', marginBottom: '10px', height: '140px', background: 'var(--hm-bg-secondary)', display: 'grid', placeItems: 'center' }}>
                    {item.mediaType === 'VIDEO' ? (
                      <IconVideo size={32} />
                    ) : (
                      <img src={item.mediaUrl} alt={item.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '6px' }}>
                    <span className={`hm-badge ${item.verifiedWork ? 'hm-badge-success' : 'hm-badge-neutral'}`}>
                      {item.verifiedWork ? 'Platform Booking Linked' : 'Independent Work'}
                    </span>
                  </div>
                  <h4 style={{ margin: '0 0 4px' }}>{item.title}</h4>
                  <p style={{ margin: 0, fontSize: '0.86rem' }}>{item.description}</p>
                </article>
              ))}
            </div>
          )}
        </div>

        {/* Transaction-Linked Reviews */}
        <div>
          <h2>Reviews ({workerReviews.length})</h2>
          <div className="hm-grid-2">
            {workerReviews.map((rev) => (
              <article key={rev.reviewId} className="hm-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <strong>{rev.reviewerName || 'Verified Customer'}</strong>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: 700 }}>
                    <span style={{ color: '#D97706', display: 'inline-flex' }}><IconStar size={14} /></span>
                    {rev.overallRating}.0
                  </span>
                </div>
                <p style={{ margin: '0 0 6px', fontSize: '0.9rem' }}>{rev.comment}</p>
                <div style={{ fontSize: '0.76rem', color: 'var(--hm-text-soft)' }}>
                  {formatIstDate(rev.createdAt)} · Booking {rev.bookingId}
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>

      {/* Shareable Hiring Link & QR Modal */}
      {showQrModal && (
        <div className="hm-modal-backdrop" role="dialog" aria-modal="true" onClick={() => setShowQrModal(false)}>
          <div className="hm-modal" style={{ maxWidth: '420px', textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ margin: 0 }}>Shareable Hiring Link</h3>
              <button type="button" className="hm-icon-btn" onClick={() => setShowQrModal(false)} aria-label="Close">
                <IconClose size={18} />
              </button>
            </div>
            <div
              style={{
                width: 164,
                height: 164,
                margin: '0 auto 14px',
                borderRadius: '16px',
                background: 'var(--hm-bg-secondary)',
                border: '1px solid var(--hm-border)',
                display: 'grid',
                placeItems: 'center',
                color: 'var(--hm-primary-dark)',
              }}
            >
              <IconQrCode size={110} />
            </div>
            <p style={{ fontSize: '0.84rem', wordBreak: 'break-all', marginBottom: '14px' }}>{publicUrl}</p>
            <button type="button" className="hm-btn hm-btn-primary" style={{ width: '100%' }} onClick={() => void handleShare()}>
              Copy / Share Public Link
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
