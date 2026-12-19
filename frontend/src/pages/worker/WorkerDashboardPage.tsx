import React, { useMemo } from 'react';
import { BookingStatusBadge, DemoBadge, VerificationBadge } from '../../components/Badges';
import {
  IconBriefcase,
  IconCalendar,
  IconQrCode,
  IconShare,
  IconStar,
  IconWallet,
} from '../../components/Icons';
import { getCategoryName, matchTasksForWorker } from '../../services/marketplaceService';
import { useAppStore } from '../../stores/appStore';
import { formatInr, formatIstDateTime } from '../../utils/formatters';

export const WorkerDashboardPage: React.FC = () => {
  const {
    effectiveMode,
    currentUser,
    workers,
    tasks,
    applications,
    bookings,
    reviews,
    categories,
    availability,
    availabilitySlots,
    settlementSummary,
    toggleGlobalAvailability,
    navigate,
    showToast,
  } = useAppStore();

  const myProfile =
    workers.find((w) => w.userId === (currentUser?.userId || 'DEMO_USR_PRIYA')) || workers[0];

  const matchingTasks = useMemo(
    () => matchTasksForWorker(tasks, myProfile, availability).slice(0, 3),
    [tasks, myProfile, availability]
  );

  const myBookings = bookings.filter((b) => b.workerId === myProfile?.userId);
  const myReviews = reviews.filter((r) => r.revieweeId === myProfile?.userId);
  const upcomingSlots = availabilitySlots.filter((s) => s.slotStatus !== 'BLOCKED').slice(0, 4);

  const publicUrl =
    typeof window !== 'undefined' && myProfile
      ? `${window.location.origin}${window.location.pathname}#/p/${myProfile.slug}`
      : '';

  const copyHiringLink = async () => {
    if (publicUrl && navigator.clipboard) {
      await navigator.clipboard.writeText(publicUrl);
      showToast('Public hiring link copied.', 'success');
    }
  };

  return (
    <div style={{ display: 'grid', gap: '20px' }}>
      {/* Welcome + Availability ON/OFF Header */}
      <div className="hm-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '4px' }}>
            <h1 style={{ margin: 0, fontSize: '1.6rem' }}>
              Namaste, {myProfile?.displayName || currentUser?.fullName || 'Worker'}
            </h1>
            {effectiveMode === 'demo' && <DemoBadge />}
          </div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
            {myProfile && <VerificationBadge tier={myProfile.verificationTier} />}
            <span style={{ fontSize: '0.86rem', color: 'var(--hm-text-soft)' }}>
              {myProfile?.city} · {availability.workModes.join(' & ')}
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
          <button
            type="button"
            role="switch"
            aria-checked={availability.globalAvailable}
            onClick={() => void toggleGlobalAvailability(!availability.globalAvailable)}
            className="hm-switch"
            style={{
              border: '1px solid var(--hm-border)',
              borderRadius: 'var(--hm-radius-pill)',
              padding: '6px 14px',
              background: 'var(--hm-bg)',
            }}
          >
            <span className={`hm-switch-track ${availability.globalAvailable ? 'on' : ''}`}>
              <span className="hm-switch-thumb" />
            </span>
            <span style={{ fontWeight: 700, fontSize: '0.88rem' }}>
              Availability: {availability.globalAvailable ? 'ON' : 'OFF'}
            </span>
          </button>
        </div>
      </div>

      {/* Hiring Link + Profile Completeness + Earnings Summary */}
      <div className="hm-grid-3">
        <div
          className="hm-card"
          style={{
            background: 'var(--hm-primary-dark)',
            color: '#FAF9F6',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          <div>
            <div style={{ fontSize: '0.78rem', opacity: 0.82, fontWeight: 600 }}>PUBLIC HIRING LINK</div>
            <h3 style={{ color: '#FAF9F6', margin: '4px 0 6px' }}>Share Your Digital Identity</h3>
            <p style={{ color: '#DCECE3', fontSize: '0.84rem', margin: 0 }}>
              Customers can book your services directly from your shareable HIREME profile.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="hm-btn hm-btn-sm"
              style={{ background: 'var(--hm-accent-lime)', color: 'var(--hm-text)' }}
              onClick={() => void copyHiringLink()}
            >
              <IconShare size={14} /> Copy Link
            </button>
            <button
              type="button"
              className="hm-btn hm-btn-sm"
              style={{ background: 'rgba(255,255,255,0.16)', color: '#FAF9F6' }}
              onClick={() => myProfile && navigate('public-profile', { profileSlug: myProfile.slug })}
            >
              <IconQrCode size={14} /> View Public Page
            </button>
          </div>
        </div>

        <div className="hm-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '10px' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--hm-text-soft)' }}>
                PROFILE COMPLETION
              </span>
              <strong>{myProfile?.profileCompletenessPct || 0}%</strong>
            </div>
            <div className="hm-progress-track" style={{ margin: '10px 0' }}>
              <div
                className="hm-progress-fill"
                style={{ width: `${myProfile?.profileCompletenessPct || 0}%` }}
              />
            </div>
            <p style={{ margin: 0, fontSize: '0.84rem' }}>
              Complete bio, skills, and portfolio items to improve matching visibility.
            </p>
          </div>
          <button
            type="button"
            className="hm-btn hm-btn-outline hm-btn-sm"
            onClick={() => navigate('worker-profile')}
          >
            Edit Profile
          </button>
        </div>

        <div className="hm-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '10px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', fontWeight: 700, color: 'var(--hm-text-soft)' }}>
              <IconWallet size={15} /> EARNINGS SUMMARY
            </div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--hm-primary-dark)', marginTop: '6px' }}>
              {formatInr(settlementSummary.settledAmountInr)}
            </div>
            <div style={{ fontSize: '0.82rem', color: 'var(--hm-text-muted)' }}>
              Settled · Pending settlement: <strong>{formatInr(settlementSummary.pendingSettlementInr)}</strong>
            </div>
          </div>
          <button
            type="button"
            className="hm-btn hm-btn-outline hm-btn-sm"
            onClick={() => navigate('worker-earnings')}
          >
            Earnings &amp; Statements
          </button>
        </div>
      </div>

      {/* Today's Schedule & Matching Opportunities */}
      <div className="hm-grid-2">
        <div className="hm-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <IconCalendar size={18} /> Upcoming Schedule
            </h3>
            <button
              type="button"
              className="hm-btn hm-btn-outline hm-btn-sm"
              onClick={() => navigate('worker-availability')}
            >
              Manage Slots
            </button>
          </div>
          <div style={{ display: 'grid', gap: '8px' }}>
            {upcomingSlots.map((slot) => (
              <div
                key={slot.slotId}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '10px 12px',
                  borderRadius: 'var(--hm-radius-sm)',
                  background: 'var(--hm-bg)',
                  border: '1px solid var(--hm-border)',
                  fontSize: '0.86rem',
                }}
              >
                <span>
                  <strong>{slot.dateIso}</strong> · {slot.startTime}–{slot.endTime} IST
                </span>
                <span className={`hm-badge ${slot.slotStatus === 'BOOKED' ? 'hm-badge-info' : 'hm-badge-success'}`}>
                  {slot.slotStatus}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="hm-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <IconBriefcase size={18} /> Matching Opportunities
            </h3>
            <button
              type="button"
              className="hm-btn hm-btn-outline hm-btn-sm"
              onClick={() => navigate('worker-tasks')}
            >
              All Tasks
            </button>
          </div>
          <div style={{ display: 'grid', gap: '10px' }}>
            {matchingTasks.map((t) => (
              <div
                key={t.taskId}
                style={{
                  padding: '10px 12px',
                  borderRadius: 'var(--hm-radius-sm)',
                  border: '1px solid var(--hm-border)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '10px',
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{t.title}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--hm-text-soft)' }}>
                    {getCategoryName(categories, t.categoryId)} · {formatInr(t.budgetMinInr)}–{formatInr(t.budgetMaxInr)}
                  </div>
                </div>
                <button
                  type="button"
                  className="hm-btn hm-btn-primary hm-btn-sm"
                  onClick={() => navigate('browse-tasks')}
                >
                  Quote
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Active Applications & Upcoming Bookings */}
      <div className="hm-grid-2">
        <div className="hm-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <h3 style={{ margin: 0 }}>Active Applications ({applications.length})</h3>
            <button
              type="button"
              className="hm-btn hm-btn-outline hm-btn-sm"
              onClick={() => navigate('worker-applications')}
            >
              View All
            </button>
          </div>
          {applications.length === 0 ? (
            <p style={{ margin: 0, fontSize: '0.88rem' }}>No active applications yet.</p>
          ) : (
            <div style={{ display: 'grid', gap: '10px' }}>
              {applications.slice(0, 3).map((app) => (
                <div key={app.applicationId} className="hm-card-sand" style={{ padding: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                    <strong style={{ fontSize: '0.9rem' }}>{app.taskTitle}</strong>
                    <span className="hm-badge hm-badge-brand">{app.status}</span>
                  </div>
                  {app.quotation && (
                    <div style={{ fontSize: '0.82rem', color: 'var(--hm-text-muted)', marginTop: '4px' }}>
                      Quoted {formatInr(app.quotation.amountInr)} · {app.quotation.deliveryDays} days
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="hm-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <h3 style={{ margin: 0 }}>Upcoming Bookings ({myBookings.length})</h3>
            <button
              type="button"
              className="hm-btn hm-btn-outline hm-btn-sm"
              onClick={() => navigate('worker-bookings')}
            >
              Manage
            </button>
          </div>
          {myBookings.length === 0 ? (
            <p style={{ margin: 0, fontSize: '0.88rem' }}>No bookings assigned yet.</p>
          ) : (
            <div style={{ display: 'grid', gap: '10px' }}>
              {myBookings.slice(0, 3).map((bk) => (
                <div key={bk.bookingId} className="hm-card-sand" style={{ padding: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
                    <strong style={{ fontSize: '0.9rem' }}>{bk.title}</strong>
                    <BookingStatusBadge status={bk.status} />
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--hm-text-muted)', marginTop: '4px' }}>
                    {formatIstDateTime(bk.scheduledStartIso)} · Net {formatInr(bk.workerNetInr)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Portfolio Preview & Recent Reviews */}
      <div className="hm-grid-2">
        <div className="hm-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <h3 style={{ margin: 0 }}>Portfolio Preview</h3>
            <button
              type="button"
              className="hm-btn hm-btn-outline hm-btn-sm"
              onClick={() => navigate('worker-portfolio')}
            >
              Manage Portfolio
            </button>
          </div>
          {myProfile?.portfolio.length ? (
            <div style={{ display: 'grid', gap: '8px' }}>
              {myProfile.portfolio.map((item) => (
                <div key={item.itemId} className="hm-card-sand" style={{ padding: '12px' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{item.title}</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--hm-text-muted)' }}>{item.description}</div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ margin: 0, fontSize: '0.88rem' }}>Add photos or project notes to showcase completed work.</p>
          )}
        </div>

        <div className="hm-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <h3 style={{ margin: 0 }}>Recent Reviews</h3>
            <button
              type="button"
              className="hm-btn hm-btn-outline hm-btn-sm"
              onClick={() => navigate('worker-reviews')}
            >
              All Reviews
            </button>
          </div>
          {myReviews.length === 0 ? (
            <p style={{ margin: 0, fontSize: '0.88rem' }}>Reviews from completed bookings will appear here.</p>
          ) : (
            <div style={{ display: 'grid', gap: '8px' }}>
              {myReviews.slice(0, 2).map((rev) => (
                <div key={rev.reviewId} className="hm-card-sand" style={{ padding: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <strong>{rev.reviewerName || 'Customer'}</strong>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: 700 }}>
                      <span style={{ color: '#D97706', display: 'inline-flex' }}><IconStar size={14} /></span>
                      {rev.overallRating}.0
                    </span>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.85rem' }}>{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
