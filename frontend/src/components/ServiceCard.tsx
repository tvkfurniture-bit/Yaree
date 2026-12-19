import React from 'react';
import type { ServiceListing } from '../types/domain';
import { formatInr, formatPricingModel } from '../utils/formatters';
import { DemoBadge, UserAvatar, VerificationBadge } from './Badges';
import { IconClock, IconMapPin, IconStar } from './Icons';

interface ServiceCardProps {
  service: ServiceListing;
  categoryName: string;
  onViewDetails: (service: ServiceListing) => void;
  onBookService: (service: ServiceListing) => void;
  onOpenWorkerProfile?: (slug: string) => void;
}

export const ServiceCard: React.FC<ServiceCardProps> = ({
  service,
  categoryName,
  onViewDetails,
  onBookService,
  onOpenWorkerProfile,
}) => {
  const isQuoteOnly = service.pricingModel === 'CUSTOM_QUOTE';

  return (
    <article
      className="hm-card hm-card-hover"
      style={{ display: 'flex', flexDirection: 'column', gap: '12px', padding: '14px' }}
    >
      <div
        style={{
          position: 'relative',
          borderRadius: 'var(--hm-radius-sm)',
          overflow: 'hidden',
          background: 'var(--hm-bg-secondary)',
          height: '154px',
        }}
      >
        <img
          src={service.coverImageUrl || './images/category-placeholder.svg'}
          alt={service.title}
          loading="lazy"
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
        <div
          style={{
            position: 'absolute',
            top: 10,
            left: 10,
            right: 10,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '6px',
          }}
        >
          <span className="hm-badge hm-badge-brand">{categoryName}</span>
          {service.isDemonstrationData && <DemoBadge />}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
        <span className="hm-badge hm-badge-neutral">
          <IconMapPin size={12} />
          {service.serviceMode === 'REMOTE' ? 'Remote · Pan-India' : `${service.city} · On-site`}
        </span>
        <span className="hm-badge hm-badge-neutral">
          <IconClock size={12} />
          {service.deliveryDays} {service.deliveryDays === 1 ? 'day' : 'days'}
        </span>
      </div>

      <h3 style={{ margin: 0, fontSize: '1.03rem', lineHeight: 1.3 }}>{service.title}</h3>

      {service.workerSummary && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
          <button
            type="button"
            onClick={() => onOpenWorkerProfile?.(service.workerSummary!.slug)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              background: 'transparent',
              border: 'none',
              padding: 0,
              cursor: onOpenWorkerProfile ? 'pointer' : 'default',
              textAlign: 'left',
            }}
          >
            <UserAvatar
              name={service.workerSummary.displayName}
              avatarUrl={service.workerSummary.avatarUrl}
              size={34}
            />
            <div>
              <div style={{ fontSize: '0.86rem', fontWeight: 600, color: 'var(--hm-text)' }}>
                {service.workerSummary.displayName}
              </div>
              <VerificationBadge tier={service.workerSummary.verificationTier} />
            </div>
          </button>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '0.86rem',
              fontWeight: 700,
              color: 'var(--hm-text)',
            }}
          >
            <span style={{ color: '#D97706', display: 'inline-flex' }}>
              <IconStar size={14} />
            </span>
            {service.workerSummary.ratingAvg.toFixed(1)}
            <span style={{ color: 'var(--hm-text-soft)', fontWeight: 400 }}>
              ({service.workerSummary.ratingCount})
            </span>
          </div>
        </div>
      )}

      <div
        style={{
          marginTop: 'auto',
          paddingTop: '12px',
          borderTop: '1px solid var(--hm-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
          flexWrap: 'wrap',
        }}
      >
        <div>
          <div style={{ fontSize: '0.74rem', color: 'var(--hm-text-soft)' }}>
            {formatPricingModel(service.pricingModel, service.pricingUnit)}
          </div>
          <div style={{ fontSize: '1.12rem', fontWeight: 800, color: 'var(--hm-primary-dark)' }}>
            {isQuoteOnly ? 'Custom Quote' : formatInr(service.priceInr)}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            type="button"
            className="hm-btn hm-btn-outline hm-btn-sm"
            onClick={() => onViewDetails(service)}
          >
            Details
          </button>
          <button
            type="button"
            className="hm-btn hm-btn-primary hm-btn-sm"
            onClick={() => onBookService(service)}
          >
            {isQuoteOnly ? 'Request Quote' : 'Book'}
          </button>
        </div>
      </div>
    </article>
  );
};
