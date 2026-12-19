import React, { useMemo, useState } from 'react';
import { IconMapPin, IconSearch } from '../../components/Icons';
import { WorkerCard } from '../../components/WorkerCard';
import { filterWorkers } from '../../services/marketplaceService';
import { useAppStore } from '../../stores/appStore';

export const FindProfessionalsPage: React.FC = () => {
  const { workers, navigate, setTaskPostModalOpen } = useAppStore();
  const [keyword, setKeyword] = useState('');
  const [city, setCity] = useState('');
  const [workMode, setWorkMode] = useState<'' | 'REMOTE' | 'PHYSICAL'>('');
  const [onlyAvailableNow, setOnlyAvailableNow] = useState(false);

  const filtered = useMemo(
    () =>
      filterWorkers(workers, {
        keyword,
        city,
        workMode: workMode || undefined,
        onlyAvailableNow,
      }),
    [workers, keyword, city, workMode, onlyAvailableNow]
  );

  return (
    <section className="hm-section">
      <div className="hm-container">
        <div className="hm-section-head">
          <div>
            <h1>Find Professionals</h1>
            <p style={{ margin: 0 }}>
              Discover 18+ eligible workers with transparent skills, ratings, and availability.
            </p>
          </div>
          <button
            type="button"
            className="hm-btn hm-btn-primary"
            onClick={() => setTaskPostModalOpen(true)}
          >
            Post a Task Requirement
          </button>
        </div>

        <div className="hm-card" style={{ marginBottom: '24px', padding: '16px' }}>
          <div className="hm-grid-4" style={{ alignItems: 'end' }}>
            <div className="hm-field" style={{ marginBottom: 0 }}>
              <label htmlFor="pro-kw"><IconSearch size={13} /> Name, Skill, or Headline</label>
              <input
                id="pro-kw"
                className="hm-input"
                type="text"
                placeholder="e.g., Sheets, Electrical, Design"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
              />
            </div>

            <div className="hm-field" style={{ marginBottom: 0 }}>
              <label htmlFor="pro-city"><IconMapPin size={13} /> City / Locality</label>
              <input
                id="pro-city"
                className="hm-input"
                type="text"
                placeholder="e.g., Kolkata, Pune"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
            </div>

            <div className="hm-field" style={{ marginBottom: 0 }}>
              <label htmlFor="pro-mode">Work Mode</label>
              <select
                id="pro-mode"
                className="hm-select"
                value={workMode}
                onChange={(e) => setWorkMode(e.target.value as '' | 'REMOTE' | 'PHYSICAL')}
              >
                <option value="">All Modes</option>
                <option value="REMOTE">Remote / Digital</option>
                <option value="PHYSICAL">On-Site / Physical</option>
              </select>
            </div>

            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                minHeight: '44px',
                fontWeight: 600,
                fontSize: '0.88rem',
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={onlyAvailableNow}
                onChange={(e) => setOnlyAvailableNow(e.target.checked)}
              />
              Available Now Only
            </label>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="hm-card-sand" style={{ textAlign: 'center', padding: '36px 20px' }}>
            <h3>No professionals match your filters</h3>
            <p>Broaden your search or post a task to notify eligible workers.</p>
            <button
              type="button"
              className="hm-btn hm-btn-outline"
              onClick={() => {
                setKeyword('');
                setCity('');
                setWorkMode('');
                setOnlyAvailableNow(false);
              }}
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="hm-grid-2">
            {filtered.map((w) => (
              <WorkerCard
                key={w.profileId}
                worker={w}
                onOpenProfile={(slug) => navigate('public-profile', { profileSlug: slug })}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
