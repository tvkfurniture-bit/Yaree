import React, { useMemo, useState } from 'react';
import { IconMapPin, IconSearch } from '../../components/Icons';
import { ServiceCard } from '../../components/ServiceCard';
import {
  filterServices,
  getCategoryName,
  getChildCategories,
  getParentCategories,
} from '../../services/marketplaceService';
import { useAppStore } from '../../stores/appStore';
import type { WorkMode } from '../../types/domain';

export const ExploreServicesPage: React.FC = () => {
  const {
    categories,
    services,
    searchFilters,
    setSearchFilters,
    openServiceModal,
    openBookingModal,
    setTaskPostModalOpen,
    navigate,
  } = useAppStore();

  const [maxPriceInr, setMaxPriceInr] = useState<string>('');

  const parentCategories = useMemo(() => getParentCategories(categories), [categories]);
  const childCategories = useMemo(() => getChildCategories(categories), [categories]);

  const filtered = useMemo(
    () =>
      filterServices(services, categories, {
        keyword: searchFilters.keyword,
        city: searchFilters.city,
        categoryId: searchFilters.categoryId,
        serviceMode: searchFilters.workMode || undefined,
        maxPriceInr: maxPriceInr ? Number(maxPriceInr) : undefined,
      }),
    [services, categories, searchFilters, maxPriceInr]
  );

  return (
    <section className="hm-section">
      <div className="hm-container">
        <div className="hm-section-head">
          <div>
            <h1>Explore Services</h1>
            <p style={{ margin: 0 }}>
              Book packaged physical or remote digital services with clear INR pricing.
            </p>
          </div>
          <button
            type="button"
            className="hm-btn hm-btn-outline"
            onClick={() => setTaskPostModalOpen(true)}
          >
            Need Something Custom? Post a Task
          </button>
        </div>

        {/* Dynamic Category Chips */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '18px' }}>
          <button
            type="button"
            className={`hm-btn hm-btn-sm ${!searchFilters.categoryId ? 'hm-btn-primary' : 'hm-btn-outline'}`}
            onClick={() => setSearchFilters({ categoryId: '' })}
          >
            All Categories
          </button>
          {parentCategories.map((cat) => (
            <button
              key={cat.categoryId}
              type="button"
              className={`hm-btn hm-btn-sm ${searchFilters.categoryId === cat.categoryId ? 'hm-btn-primary' : 'hm-btn-outline'}`}
              onClick={() => setSearchFilters({ categoryId: cat.categoryId })}
            >
              {cat.name}
            </button>
          ))}
          {childCategories.map((sub) => (
            <button
              key={sub.categoryId}
              type="button"
              className={`hm-btn hm-btn-sm ${searchFilters.categoryId === sub.categoryId ? 'hm-btn-primary' : 'hm-btn-secondary'}`}
              onClick={() => setSearchFilters({ categoryId: sub.categoryId })}
            >
              {sub.name}
            </button>
          ))}
        </div>

        {/* Filter Bar */}
        <div className="hm-card" style={{ marginBottom: '24px', padding: '16px' }}>
          <div className="hm-grid-4">
            <div className="hm-field" style={{ marginBottom: 0 }}>
              <label htmlFor="srv-kw"><IconSearch size={13} /> Keyword</label>
              <input
                id="srv-kw"
                className="hm-input"
                type="text"
                placeholder="Spreadsheet, plumbing, design..."
                value={searchFilters.keyword}
                onChange={(e) => setSearchFilters({ keyword: e.target.value })}
              />
            </div>

            <div className="hm-field" style={{ marginBottom: 0 }}>
              <label htmlFor="srv-city"><IconMapPin size={13} /> City</label>
              <input
                id="srv-city"
                className="hm-input"
                type="text"
                placeholder="Kolkata, Pune, or blank"
                value={searchFilters.city}
                onChange={(e) => setSearchFilters({ city: e.target.value })}
              />
            </div>

            <div className="hm-field" style={{ marginBottom: 0 }}>
              <label htmlFor="srv-mode">Mode</label>
              <select
                id="srv-mode"
                className="hm-select"
                value={searchFilters.workMode}
                onChange={(e) => setSearchFilters({ workMode: e.target.value as '' | WorkMode })}
              >
                <option value="">All Modes</option>
                <option value="REMOTE">Remote / Digital</option>
                <option value="PHYSICAL">Local Physical</option>
              </select>
            </div>

            <div className="hm-field" style={{ marginBottom: 0 }}>
              <label htmlFor="srv-max">Max Price (INR)</label>
              <input
                id="srv-max"
                className="hm-input"
                type="number"
                min={0}
                placeholder="e.g., 1500"
                value={maxPriceInr}
                onChange={(e) => setMaxPriceInr(e.target.value)}
              />
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="hm-card-sand" style={{ textAlign: 'center', padding: '40px 20px' }}>
            <h3>No matching services found</h3>
            <p>Try clearing filters or post a custom task so available workers can quote you.</p>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="hm-btn hm-btn-outline"
                onClick={() => {
                  setSearchFilters({ keyword: '', city: '', categoryId: '', workMode: '' });
                  setMaxPriceInr('');
                }}
              >
                Reset Filters
              </button>
              <button
                type="button"
                className="hm-btn hm-btn-primary"
                onClick={() => setTaskPostModalOpen(true)}
              >
                Post a Task
              </button>
            </div>
          </div>
        ) : (
          <div className="hm-grid-3">
            {filtered.map((srv) => (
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
        )}
      </div>
    </section>
  );
};
