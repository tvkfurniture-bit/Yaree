import React from 'react';
import type { WorkerProfile } from '../types/domain';
import { AvailabilityBadge, DemoBadge, UserAvatar, VerificationBadge } from './Badges';
import { IconMapPin, IconStar } from './Icons';

interface WorkerCardProps {
  worker: WorkerProfile;
  onOpenProfile: (slug: string) => void;
}

export const WorkerCard: React.FC<WorkerCardProps> = ({ worker, onOpenProfile }) => {
  return (
    <article
      className="hm-card hm-card-hover"
      style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <UserAvatar name={worker.displayName} avatarUrl={worker.avatarUrl} size={54} />
          <div>
            <h3 style={{ margin: '0 0 4px', fontSize: '1.04rem' }}>{worker.displayName}</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
              <AvailabilityBadge available={worker.globalAvailable} />
              {worker.isDemonstrationData && <DemoBadge />}
            </div>
          </div>
        </div>
      </div>

      <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--hm-text)', fontWeight: 500 }}>
        {worker.headline || 'Skilled professional on HIREME'}
      </p>

      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
        <VerificationBadge tier={worker.verificationTier} />
        <span className="hm-badge hm-badge-neutral">
          <IconMapPin size={12} />
          {worker.city}
          {worker.locality ? `, ${worker.locality}` : ''}
        </span>
      </div>

      {worker.skills.length > 0 && (
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {worker.skills.slice(0, 3).map((skill) => (
            <span key={skill.skillId} className="hm-badge hm-badge-brand">
              {skill.name}
            </span>
          ))}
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
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.84rem' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: 700 }}>
            <span style={{ color: '#D97706', display: 'inline-flex' }}>
              <IconStar size={14} />
            </span>
            {worker.ratingAvg.toFixed(1)} ({worker.ratingCount})
          </span>
          <span style={{ color: 'var(--hm-text-soft)' }}>
            · {worker.completedBookingsCount} completed
          </span>
        </div>

        <button
          type="button"
          className="hm-btn hm-btn-outline hm-btn-sm"
          onClick={() => onOpenProfile(worker.slug)}
        >
          View Profile
        </button>
      </div>
    </article>
  );
};
