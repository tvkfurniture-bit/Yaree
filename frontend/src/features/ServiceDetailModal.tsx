import React from 'react';
import { DemoBadge, UserAvatar, VerificationBadge } from '../components/Badges';
import { IconCheck, IconClock, IconClose, IconMapPin, IconStar } from '../components/Icons';
import { getCategoryName } from '../services/marketplaceService';
import { useAppStore } from '../stores/appStore';
import { formatInr, formatPricingModel } from '../utils/formatters';

export const ServiceDetailModal: React.FC = () => {
  const {
    selectedServiceForModal,
    categories,
    openServiceModal,
    openBookingModal,
    navigate,
    setTaskPostModalOpen,
  } = useAppStore();

  const service = selectedServiceForModal;
  if (!service) return null;

  const isQuoteOnly = service.pricingModel === 'CUSTOM_QUOTE';
  const categoryName = getCategoryName(categories, service.categoryId);

  return (
    <div
      className="hm-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="service-modal-title"
      onClick={() => openServiceModal(null)}
    >
      <div className="hm-modal" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', marginBottom: '14px' }}>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <span className="hm-badge hm-badge-brand">{categoryName}</span>
            {service.isDemonstrationData && <DemoBadge />}
          </div>
          <button
            type="button"
            className="hm-icon-btn"
            aria-label="Close service details"
            onClick={() => openServiceModal(null)}
          >
            <IconClose size={18} />
          </button>
        </div>

        <h2 id="service-modal-title" style={{ marginBottom: '8px' }}>
          {service.title}
        </h2>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '16px', fontSize: '0.86rem', color: 'var(--hm-text-soft)' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            <IconMapPin size={15} />
            {service.serviceMode === 'REMOTE' ? 'Remote · Pan-India' : `${service.city} (On-site)`}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            <IconClock size={15} />
            Delivery in {service.deliveryDays} {service.deliveryDays === 1 ? 'day' : 'days'}
          </span>
        </div>

        {service.workerSummary && (
          <div
            className="hm-card-sand"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              marginBottom: '18px',
              padding: '14px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <UserAvatar name={service.workerSummary.displayName} avatarUrl={service.workerSummary.avatarUrl} size={44} />
              <div>
                <div style={{ fontWeight: 700 }}>{service.workerSummary.displayName}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginTop: '4px' }}>
                  <VerificationBadge tier={service.workerSummary.verificationTier} />
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', fontSize: '0.82rem', fontWeight: 600 }}>
                    <span style={{ color: '#D97706', display: 'inline-flex' }}><IconStar size={13} /></span>
                    {service.workerSummary.ratingAvg.toFixed(1)} ({service.workerSummary.ratingCount})
                  </span>
                </div>
              </div>
            </div>
            <button
              type="button"
              className="hm-btn hm-btn-outline hm-btn-sm"
              onClick={() => {
                const slug = service.workerSummary!.slug;
                openServiceModal(null);
                navigate('public-profile', { profileSlug: slug });
              }}
            >
              Public Page
            </button>
          </div>
        )}

        <p style={{ color: 'var(--hm-text)', marginBottom: '16px' }}>{service.description}</p>

        {service.deliverables.length > 0 && (
          <div style={{ marginBottom: '16px' }}>
            <h4>Included Deliverables</h4>
            <ul style={{ margin: '6px 0 0', paddingLeft: '18px', display: 'grid', gap: '6px' }}>
              {service.deliverables.map((item) => (
                <li key={item} style={{ fontSize: '0.9rem', color: 'var(--hm-text-muted)' }}>
                  <span style={{ color: 'var(--hm-primary)', marginRight: '6px', verticalAlign: 'middle' }}>
                    <IconCheck size={14} />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        )}

        {Object.keys(service.customAttributes).length > 0 && (
          <div style={{ marginBottom: '16px' }}>
            <h4>Service Specifications</h4>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '6px' }}>
              {Object.entries(service.customAttributes).map(([k, v]) => (
                <span key={k} className="hm-badge hm-badge-neutral">
                  {k}: {Array.isArray(v) ? v.join(', ') : String(v)}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="hm-card-sand" style={{ padding: '14px', marginBottom: '18px', fontSize: '0.84rem' }}>
          <div><strong>Cancellation:</strong> {service.cancellationPolicy}</div>
          <div style={{ marginTop: '4px' }}><strong>Revisions:</strong> {service.revisionPolicy}</div>
          {service.termsText && <div style={{ marginTop: '4px' }}><strong>Terms:</strong> {service.termsText}</div>}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap', paddingTop: '12px', borderTop: '1px solid var(--hm-border)' }}>
          <div>
            <div style={{ fontSize: '0.78rem', color: 'var(--hm-text-soft)' }}>
              {formatPricingModel(service.pricingModel, service.pricingUnit)}
            </div>
            <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--hm-primary-dark)' }}>
              {isQuoteOnly ? 'Custom Quote Required' : formatInr(service.priceInr)}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button type="button" className="hm-btn hm-btn-secondary" onClick={() => openServiceModal(null)}>
              Close
            </button>
            <button
              type="button"
              className="hm-btn hm-btn-primary"
              onClick={() => {
                openServiceModal(null);
                if (isQuoteOnly) {
                  setTaskPostModalOpen(true);
                } else {
                  openBookingModal(service);
                }
              }}
            >
              {isQuoteOnly ? 'Post Custom Request' : 'Book This Service'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
