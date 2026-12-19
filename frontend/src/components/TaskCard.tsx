import React from 'react';
import type { TaskListing } from '../types/domain';
import { formatInr, formatIstDate } from '../utils/formatters';
import { DemoBadge } from './Badges';
import { IconCalendar, IconClock, IconMapPin, IconUsers } from './Icons';

interface TaskCardProps {
  task: TaskListing;
  categoryName: string;
  onApply?: (task: TaskListing) => void;
  actionLabel?: string;
}

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  categoryName,
  onApply,
  actionLabel = 'Apply & Quote',
}) => {
  return (
    <article
      className="hm-card hm-card-hover"
      style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          <span className="hm-badge hm-badge-brand">{categoryName}</span>
          <span className="hm-badge hm-badge-neutral">{task.taskType.replace('_', ' ')}</span>
        </div>
        {task.isDemonstrationData && <DemoBadge />}
      </div>

      <div>
        <h3 style={{ margin: '0 0 6px', fontSize: '1.05rem', lineHeight: 1.3 }}>{task.title}</h3>
        <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--hm-text-muted)' }}>
          {task.description.length > 150 ? `${task.description.slice(0, 150)}...` : task.description}
        </p>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', fontSize: '0.82rem', color: 'var(--hm-text-soft)' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
          <IconMapPin size={14} />
          {task.workMode === 'REMOTE' ? 'Remote · All India' : `${task.locality ? `${task.locality}, ` : ''}${task.city}`}
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
          <IconCalendar size={14} />
          Due {formatIstDate(task.deadlineIso)}
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
          <IconClock size={14} />
          ~{task.estimatedDurationHours} hrs
        </span>
        {task.workerCount > 1 && (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            <IconUsers size={14} />
            {task.workerCount} workers needed
          </span>
        )}
      </div>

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
            Budget · {task.applicantCount} {task.applicantCount === 1 ? 'applicant' : 'applicants'}
          </div>
          <div style={{ fontSize: '1.08rem', fontWeight: 800, color: 'var(--hm-primary-dark)' }}>
            {formatInr(task.budgetMinInr)} – {formatInr(task.budgetMaxInr)}
          </div>
        </div>

        {onApply && (
          <button
            type="button"
            className="hm-btn hm-btn-primary hm-btn-sm"
            onClick={() => onApply(task)}
          >
            {actionLabel}
          </button>
        )}
      </div>
    </article>
  );
};
