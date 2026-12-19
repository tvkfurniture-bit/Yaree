import React from 'react';
import type { BookingStatus, VerificationTier } from '../types/domain';
import { formatBookingStatus, formatVerificationTier } from '../utils/formatters';
import { IconShieldCheck } from './Icons';

export const VerificationBadge: React.FC<{
  tier: VerificationTier;
  showExplanation?: boolean;
}> = ({ tier, showExplanation = false }) => {
  const info = formatVerificationTier(tier);
  const badgeClass =
    info.tone === 'success'
      ? 'hm-badge hm-badge-success'
      : info.tone === 'brand'
      ? 'hm-badge hm-badge-brand'
      : info.tone === 'info'
      ? 'hm-badge hm-badge-info'
      : 'hm-badge hm-badge-neutral';

  return (
    <span style={{ display: 'inline-flex', flexDirection: 'column', gap: '3px' }}>
      <span className={badgeClass} title={info.explanation}>
        <IconShieldCheck size={13} />
        {info.shortLabel}
      </span>
      {showExplanation && (
        <span style={{ fontSize: '0.76rem', color: 'var(--hm-text-soft)' }}>
          {info.explanation}
        </span>
      )}
    </span>
  );
};

export const AvailabilityBadge: React.FC<{ available: boolean }> = ({ available }) => (
  <span className={available ? 'hm-badge hm-badge-success' : 'hm-badge hm-badge-neutral'}>
    <span
      aria-hidden="true"
      style={{
        width: 7,
        height: 7,
        borderRadius: '50%',
        background: available ? 'var(--hm-success)' : 'var(--hm-text-soft)',
      }}
    />
    {available ? 'Available' : 'Unavailable'}
  </span>
);

export const DemoBadge: React.FC<{ label?: string }> = ({ label = 'Demo Sample' }) => (
  <span className="hm-badge hm-badge-warning" title="Clearly labelled demonstration data for prototype preview">
    {label}
  </span>
);

export const BookingStatusBadge: React.FC<{ status: BookingStatus }> = ({ status }) => {
  let cls = 'hm-badge hm-badge-neutral';
  if (['BOOKING_CONFIRMED', 'WORK_STARTED', 'PAYMENT_CONFIRMED'].includes(status)) {
    cls = 'hm-badge hm-badge-info';
  } else if (['CUSTOMER_CONFIRMED', 'SETTLEMENT_ELIGIBLE', 'CLOSED'].includes(status)) {
    cls = 'hm-badge hm-badge-success';
  } else if (['REQUEST_CREATED', 'ACCEPTED', 'WORK_SUBMITTED', 'DISPUTE_WINDOW'].includes(status)) {
    cls = 'hm-badge hm-badge-warning';
  } else if (['CANCELLED', 'DISPUTED'].includes(status)) {
    cls = 'hm-badge hm-badge-error';
  }
  return <span className={cls}>{formatBookingStatus(status)}</span>;
};

export const UserAvatar: React.FC<{
  name: string;
  avatarUrl?: string;
  size?: number;
}> = ({ name, avatarUrl, size = 48 }) => {
  const initials = (name || 'H')
    .replace(/\(Demo\)/gi, '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={name}
        width={size}
        height={size}
        style={{
          width: size,
          height: size,
          borderRadius: '50%',
          objectFit: 'cover',
          border: '2px solid var(--hm-border)',
          flexShrink: 0,
        }}
      />
    );
  }

  return (
    <div
      aria-label={name}
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        background: 'var(--hm-primary-soft)',
        color: 'var(--hm-primary-dark)',
        border: '1.5px solid var(--hm-border-strong)',
        display: 'grid',
        placeItems: 'center',
        fontWeight: 700,
        fontFamily: 'var(--hm-font-display)',
        fontSize: Math.max(13, Math.round(size * 0.34)),
        flexShrink: 0,
      }}
    >
      {initials || 'H'}
    </div>
  );
};
