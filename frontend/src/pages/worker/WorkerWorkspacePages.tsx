import React, { useMemo, useState } from 'react';
import { DemoBadge, VerificationBadge } from '../../components/Badges';
import { IconPlus, IconStar } from '../../components/Icons';
import { TaskCard } from '../../components/TaskCard';
import { AvailabilityEditor } from '../../features/AvailabilityEditor';
import {
  getCategoryName,
  getChildCategories,
  matchTasksForWorker,
} from '../../services/marketplaceService';
import { useAppStore } from '../../stores/appStore';
import type { PricingModel, SupportedLocale, WorkMode } from '../../types/domain';
import { createClientId, formatInr, formatIstDate, formatPricingModel } from '../../utils/formatters';

export const WorkerProfileEditPage: React.FC = () => {
  const { currentUser, workers, updateWorkerProfile, navigate } = useAppStore();
  const profile = workers.find((w) => w.userId === (currentUser?.userId || 'DEMO_USR_PRIYA')) || workers[0];

  const [displayName, setDisplayName] = useState(profile?.displayName || '');
  const [headline, setHeadline] = useState(profile?.headline || '');
  const [bio, setBio] = useState(profile?.bio || '');
  const [city, setCity] = useState(profile?.city || 'Kolkata');
  const [locality, setLocality] = useState(profile?.locality || '');
  const [slug, setSlug] = useState(profile?.slug || '');
  const [isPublic, setIsPublic] = useState(profile?.isPublic ?? true);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateWorkerProfile({ displayName, headline, bio, city, locality, slug, isPublic });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ display: 'grid', gap: '18px', maxWidth: '820px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ margin: 0 }}>My Worker Profile</h1>
          <p style={{ margin: 0 }}>Sensitive identity documents are never shown on your public page.</p>
        </div>
        {profile && (
          <button
            type="button"
            className="hm-btn hm-btn-outline"
            onClick={() => navigate('public-profile', { profileSlug: profile.slug })}
          >
            Preview Public Page
          </button>
        )}
      </div>

      {profile && (
        <div className="hm-card-sand" style={{ padding: '14px' }}>
          <VerificationBadge tier={profile.verificationTier} showExplanation />
        </div>
      )}

      <form className="hm-card" onSubmit={handleSave}>
        <div className="hm-grid-2">
          <div className="hm-field">
            <label htmlFor="wp-name">Public Display Name</label>
            <input id="wp-name" className="hm-input" value={displayName} onChange={(e) => setDisplayName(e.target.value)} required />
          </div>
          <div className="hm-field">
            <label htmlFor="wp-slug">Public Profile URL Slug</label>
            <input id="wp-slug" className="hm-input" value={slug} onChange={(e) => setSlug(e.target.value)} required />
          </div>
        </div>

        <div className="hm-field">
          <label htmlFor="wp-head">Professional Headline</label>
          <input id="wp-head" className="hm-input" value={headline} onChange={(e) => setHeadline(e.target.value)} />
        </div>

        <div className="hm-field">
          <label htmlFor="wp-bio">Short Biography</label>
          <textarea id="wp-bio" className="hm-textarea" value={bio} onChange={(e) => setBio(e.target.value)} />
        </div>

        <div className="hm-grid-2">
          <div className="hm-field">
            <label htmlFor="wp-city">City</label>
            <input id="wp-city" className="hm-input" value={city} onChange={(e) => setCity(e.target.value)} required />
          </div>
          <div className="hm-field">
            <label htmlFor="wp-loc">Locality / Service Area</label>
            <input id="wp-loc" className="hm-input" value={locality} onChange={(e) => setLocality(e.target.value)} />
          </div>
        </div>

        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', fontWeight: 600 }}>
          <input type="checkbox" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} />
          Make my profile visible in HIREME public search
        </label>

        <button type="submit" className="hm-btn hm-btn-primary" disabled={saving}>
          {saving ? 'Saving...' : 'Save Profile Changes'}
        </button>
      </form>
    </div>
  );
};

export const WorkerServicesPage: React.FC = () => {
  const { currentUser, categories, services, publishWorkerService } = useAppStore();
  const workerId = currentUser?.userId || 'DEMO_USR_PRIYA';
  const myServices = services.filter((s) => s.workerId === workerId);
  const childCategories = useMemo(() => getChildCategories(categories), [categories]);

  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState(childCategories[0]?.categoryId || '');
  const [description, setDescription] = useState('');
  const [pricingModel, setPricingModel] = useState<PricingModel>('FIXED');
  const [priceInr, setPriceInr] = useState<number>(600);
  const [pricingUnit, setPricingUnit] = useState('per task');
  const [deliveryDays, setDeliveryDays] = useState<number>(2);
  const [serviceMode, setServiceMode] = useState<WorkMode>('REMOTE');
  const [city, setCity] = useState('Kolkata');

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    await publishWorkerService({
      categoryId: categoryId || childCategories[0]?.categoryId || 'CAT_DIG_DATA',
      title: title.trim(),
      description: description.trim(),
      deliverables: ['Scope agreed before start', 'Final delivery walkthrough'],
      pricingModel,
      priceInr: pricingModel === 'CUSTOM_QUOTE' ? 0 : priceInr,
      pricingUnit,
      deliveryDays,
      serviceMode,
      city,
      serviceRadiusKm: serviceMode === 'REMOTE' ? 0 : 12,
      customAttributes: {},
      cancellationPolicy: 'Standard 24-hour notice',
      revisionPolicy: 'Up to 2 revisions',
      termsText: '',
      coverImageUrl: './images/category-placeholder.svg',
    });
    setTitle('');
    setDescription('');
    setShowForm(false);
  };

  return (
    <div style={{ display: 'grid', gap: '18px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ margin: 0 }}>My Published Services</h1>
          <p style={{ margin: 0 }}>Create fixed, hourly, daily, unit, package, or custom-quote listings.</p>
        </div>
        <button type="button" className="hm-btn hm-btn-primary" onClick={() => setShowForm((v) => !v)}>
          <IconPlus size={16} /> {showForm ? 'Close Form' : 'Publish New Service'}
        </button>
      </div>

      {showForm && (
        <form className="hm-card" onSubmit={handlePublish}>
          <div className="hm-grid-2">
            <div className="hm-field">
              <label htmlFor="ws-title">Service Title</label>
              <input id="ws-title" className="hm-input" value={title} onChange={(e) => setTitle(e.target.value)} required />
            </div>
            <div className="hm-field">
              <label htmlFor="ws-cat">Category</label>
              <select id="ws-cat" className="hm-select" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                {childCategories.map((c) => (
                  <option key={c.categoryId} value={c.categoryId}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="hm-field">
            <label htmlFor="ws-desc">Description</label>
            <textarea id="ws-desc" className="hm-textarea" value={description} onChange={(e) => setDescription(e.target.value)} required />
          </div>

          <div className="hm-grid-4">
            <div className="hm-field">
              <label htmlFor="ws-model">Pricing Model</label>
              <select id="ws-model" className="hm-select" value={pricingModel} onChange={(e) => setPricingModel(e.target.value as PricingModel)}>
                <option value="FIXED">Fixed Price</option>
                <option value="HOURLY">Hourly</option>
                <option value="DAILY">Daily</option>
                <option value="PER_TASK">Per Task</option>
                <option value="PER_UNIT">Per Unit</option>
                <option value="PACKAGE">Package</option>
                <option value="CUSTOM_QUOTE">Custom Quotation</option>
              </select>
            </div>
            <div className="hm-field">
              <label htmlFor="ws-price">Price (INR)</label>
              <input
                id="ws-price"
                className="hm-input"
                type="number"
                min={0}
                disabled={pricingModel === 'CUSTOM_QUOTE'}
                value={pricingModel === 'CUSTOM_QUOTE' ? 0 : priceInr}
                onChange={(e) => setPriceInr(Number(e.target.value) || 0)}
              />
            </div>
            <div className="hm-field">
              <label htmlFor="ws-unit">Unit</label>
              <input id="ws-unit" className="hm-input" value={pricingUnit} onChange={(e) => setPricingUnit(e.target.value)} />
            </div>
            <div className="hm-field">
              <label htmlFor="ws-days">Delivery Days</label>
              <input id="ws-days" className="hm-input" type="number" min={1} value={deliveryDays} onChange={(e) => setDeliveryDays(Math.max(1, Number(e.target.value) || 1))} />
            </div>
          </div>

          <div className="hm-grid-2">
            <div className="hm-field">
              <label htmlFor="ws-mode">Mode</label>
              <select id="ws-mode" className="hm-select" value={serviceMode} onChange={(e) => setServiceMode(e.target.value as WorkMode)}>
                <option value="REMOTE">Remote / Digital</option>
                <option value="PHYSICAL">Physical / On-Site</option>
                <option value="BOTH">Both</option>
              </select>
            </div>
            <div className="hm-field">
              <label htmlFor="ws-city">City</label>
              <input id="ws-city" className="hm-input" value={city} onChange={(e) => setCity(e.target.value)} />
            </div>
          </div>

          <button type="submit" className="hm-btn hm-btn-primary">Publish Service</button>
        </form>
      )}

      <div className="hm-grid-2">
        {myServices.map((srv) => (
          <div key={srv.serviceId} className="hm-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', marginBottom: '8px' }}>
              <span className="hm-badge hm-badge-brand">{getCategoryName(categories, srv.categoryId)}</span>
              {srv.isDemonstrationData && <DemoBadge />}
            </div>
            <h3>{srv.title}</h3>
            <p style={{ fontSize: '0.88rem' }}>{srv.description}</p>
            <div style={{ fontWeight: 800, color: 'var(--hm-primary-dark)' }}>
              {srv.pricingModel === 'CUSTOM_QUOTE' ? 'Custom Quote' : formatInr(srv.priceInr)} ·{' '}
              <span style={{ fontWeight: 500, color: 'var(--hm-text-soft)' }}>
                {formatPricingModel(srv.pricingModel, srv.pricingUnit)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const WorkerAvailableTasksPage: React.FC = () => {
  const { currentUser, workers, tasks, categories, availability, navigate } = useAppStore();
  const profile = workers.find((w) => w.userId === (currentUser?.userId || 'DEMO_USR_PRIYA')) || workers[0];
  const matched = useMemo(() => matchTasksForWorker(tasks, profile, availability), [tasks, profile, availability]);

  return (
    <div style={{ display: 'grid', gap: '18px' }}>
      <div>
        <h1 style={{ margin: 0 }}>Available Tasks for You</h1>
        <p style={{ margin: 0 }}>Matched to your work modes ({availability.workModes.join(', ')}) and skills.</p>
      </div>
      <div className="hm-grid-2">
        {matched.map((t) => (
          <TaskCard
            key={t.taskId}
            task={t}
            categoryName={getCategoryName(categories, t.categoryId)}
            onApply={() => navigate('browse-tasks')}
          />
        ))}
      </div>
    </div>
  );
};

export const WorkerApplicationsPage: React.FC = () => {
  const { applications, navigate } = useAppStore();
  return (
    <div style={{ display: 'grid', gap: '18px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <h1 style={{ margin: 0 }}>My Task Applications &amp; Quotations</h1>
        <button type="button" className="hm-btn hm-btn-outline" onClick={() => navigate('browse-tasks')}>
          Browse More Tasks
        </button>
      </div>
      {applications.map((app) => (
        <div key={app.applicationId} className="hm-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
            <h3 style={{ margin: 0 }}>{app.taskTitle}</h3>
            <span className="hm-badge hm-badge-brand">{app.status}</span>
          </div>
          <p style={{ marginTop: '8px', fontSize: '0.9rem' }}>{app.coverNote}</p>
          {app.quotation && (
            <div className="hm-card-sand" style={{ padding: '10px 12px', fontSize: '0.86rem' }}>
              Quotation v{app.quotation.version}: <strong>{formatInr(app.quotation.amountInr)}</strong> · Delivery{' '}
              {app.quotation.deliveryDays} days ({app.quotation.status})
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export const WorkerAvailabilityPage: React.FC = () => (
  <div style={{ display: 'grid', gap: '16px' }}>
    <div>
      <h1 style={{ margin: 0 }}>Availability Calendar</h1>
      <p style={{ margin: 0 }}>Control global ON/OFF status and prevent double booking across dates.</p>
    </div>
    <AvailabilityEditor />
  </div>
);

export const WorkerPortfolioPage: React.FC = () => {
  const { currentUser, workers, updateWorkerProfile } = useAppStore();
  const profile = workers.find((w) => w.userId === (currentUser?.userId || 'DEMO_USR_PRIYA')) || workers[0];
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const handleAddPortfolio = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !title.trim() || !description.trim()) return;
    const nextItem = {
      itemId: createClientId('PTF'),
      title: title.trim(),
      description: description.trim(),
      mediaType: 'IMAGE' as const,
      mediaUrl: './images/category-placeholder.svg',
      customerAuthorized: true,
      verifiedWork: false,
      createdAt: new Date().toISOString(),
    };
    await updateWorkerProfile({ portfolio: [nextItem, ...profile.portfolio] });
    setTitle('');
    setDescription('');
  };

  return (
    <div style={{ display: 'grid', gap: '18px' }}>
      <div>
        <h1 style={{ margin: 0 }}>Portfolio &amp; Work Evidence</h1>
        <p style={{ margin: 0 }}>Showcase completed work with clear verified-booking vs. independent labels.</p>
      </div>

      <form className="hm-card" onSubmit={handleAddPortfolio}>
        <h3>Add Portfolio Item</h3>
        <div className="hm-field">
          <label htmlFor="ptf-title">Project Title</label>
          <input id="ptf-title" className="hm-input" value={title} onChange={(e) => setTitle(e.target.value)} required />
        </div>
        <div className="hm-field">
          <label htmlFor="ptf-desc">Outcome &amp; Work Description</label>
          <textarea id="ptf-desc" className="hm-textarea" value={description} onChange={(e) => setDescription(e.target.value)} required />
        </div>
        <button type="submit" className="hm-btn hm-btn-primary">Add to Portfolio</button>
      </form>

      <div className="hm-grid-3">
        {profile?.portfolio.map((item) => (
          <div key={item.itemId} className="hm-card">
            <span className={`hm-badge ${item.verifiedWork ? 'hm-badge-success' : 'hm-badge-neutral'}`} style={{ marginBottom: '8px' }}>
              {item.verifiedWork ? 'Platform Booking Verified' : 'Independently Added'}
            </span>
            <h3>{item.title}</h3>
            <p style={{ margin: 0, fontSize: '0.88rem' }}>{item.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export const WorkerReviewsPage: React.FC = () => {
  const { currentUser, reviews } = useAppStore();
  const myReviews = reviews.filter((r) => r.revieweeId === (currentUser?.userId || 'DEMO_USR_PRIYA'));

  return (
    <div style={{ display: 'grid', gap: '16px' }}>
      <h1 style={{ margin: 0 }}>Ratings &amp; Reviews</h1>
      {myReviews.map((rev) => (
        <div key={rev.reviewId} className="hm-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
            <strong>{rev.reviewerName || 'Customer'}</strong>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: 700 }}>
              <span style={{ color: '#D97706', display: 'inline-flex' }}><IconStar size={14} /></span>
              {rev.overallRating}.0
            </span>
          </div>
          <p style={{ margin: '0 0 6px' }}>{rev.comment}</p>
          <span style={{ fontSize: '0.78rem', color: 'var(--hm-text-soft)' }}>
            {formatIstDate(rev.createdAt)} · Linked Booking: {rev.bookingId}
          </span>
        </div>
      ))}
    </div>
  );
};

export const WorkerSettingsPage: React.FC = () => {
  const { locale, setLocale, currentUser, signOut, showToast } = useAppStore();
  return (
    <div style={{ display: 'grid', gap: '18px', maxWidth: '700px' }}>
      <h1 style={{ margin: 0 }}>Worker Account Settings</h1>
      <div className="hm-card">
        <h3>Language &amp; Regional Display</h3>
        <div className="hm-field">
          <label htmlFor="ws-locale">Preferred Language</label>
          <select
            id="ws-locale"
            className="hm-select"
            value={locale}
            onChange={(e) => setLocale(e.target.value as SupportedLocale)}
          >
            <option value="en-IN">English (India)</option>
            <option value="hi-IN">हिन्दी</option>
            <option value="bn-IN">বাংলা</option>
          </select>
        </div>
        <div style={{ fontSize: '0.86rem', color: 'var(--hm-text-muted)' }}>
          Account: {currentUser?.email || 'Demo Preview'} · Currency: INR · Timezone: Asia/Kolkata (IST)
        </div>
      </div>

      <div className="hm-card">
        <h3>DPDP Privacy &amp; Account Controls</h3>
        <p style={{ fontSize: '0.88rem' }}>
          You may request correction or deletion of your personal data once all active bookings and disputes are closed.
        </p>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="hm-btn hm-btn-outline"
            onClick={() => showToast('In live mode, deletion requests call api.v1.users.requestDeletion.', 'info')}
          >
            Request DPDP Data Deletion
          </button>
          <button type="button" className="hm-btn hm-btn-danger" onClick={() => void signOut()}>
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
};
