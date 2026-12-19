import React, { useState } from 'react';
import { BookingStatusBadge, DemoBadge } from '../../components/Badges';
import { IconAlert, IconPlus, IconStar } from '../../components/Icons';
import { getCategoryName } from '../../services/marketplaceService';
import { useAppStore } from '../../stores/appStore';
import type { SupportedLocale } from '../../types/domain';
import { formatInr, formatIstDate, formatIstDateTime } from '../../utils/formatters';
import { FindProfessionalsPage } from '../discover/FindProfessionalsPage';

export const CustomerDashboardPage: React.FC = () => {
  const {
    effectiveMode,
    currentUser,
    tasks,
    bookings,
    setTaskPostModalOpen,
    navigate,
  } = useAppStore();

  return (
    <div style={{ display: 'grid', gap: '20px' }}>
      <div className="hm-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <h1 style={{ margin: 0, fontSize: '1.6rem' }}>
              Customer Workspace · {currentUser?.fullName || 'Guest Preview'}
            </h1>
            {effectiveMode === 'demo' && <DemoBadge />}
          </div>
          <p style={{ margin: '4px 0 0', fontSize: '0.9rem' }}>
            Post tasks, compare worker quotations, manage bookings, and confirm work completion.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button type="button" className="hm-btn hm-btn-primary" onClick={() => setTaskPostModalOpen(true)}>
            <IconPlus size={16} /> Post a Task
          </button>
          <button type="button" className="hm-btn hm-btn-outline" onClick={() => navigate('customer-discover')}>
            Discover Workers
          </button>
        </div>
      </div>

      <div className="hm-grid-3">
        <div className="hm-card">
          <div style={{ fontSize: '0.8rem', color: 'var(--hm-text-soft)', fontWeight: 700 }}>OPEN TASKS</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, marginTop: '4px' }}>
            {tasks.filter((t) => t.status === 'OPEN').length}
          </div>
          <button type="button" className="hm-btn hm-btn-outline hm-btn-sm" style={{ marginTop: '10px' }} onClick={() => navigate('customer-tasks')}>
            Manage Tasks
          </button>
        </div>

        <div className="hm-card">
          <div style={{ fontSize: '0.8rem', color: 'var(--hm-text-soft)', fontWeight: 700 }}>BOOKINGS</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, marginTop: '4px' }}>{bookings.length}</div>
          <button type="button" className="hm-btn hm-btn-outline hm-btn-sm" style={{ marginTop: '10px' }} onClick={() => navigate('customer-bookings')}>
            View Bookings
          </button>
        </div>

        <div className="hm-card">
          <div style={{ fontSize: '0.8rem', color: 'var(--hm-text-soft)', fontWeight: 700 }}>BUSINESS WORKFORCE</div>
          <p style={{ fontSize: '0.86rem', margin: '6px 0 10px' }}>
            Need recurring shifts or multi-worker team sourcing?
          </p>
          <button type="button" className="hm-btn hm-btn-outline hm-btn-sm" onClick={() => navigate('business-solutions')}>
            Business Solutions
          </button>
        </div>
      </div>

      <div className="hm-card">
        <h3>Recent Bookings</h3>
        <div style={{ display: 'grid', gap: '10px' }}>
          {bookings.slice(0, 4).map((bk) => (
            <div key={bk.bookingId} className="hm-card-sand" style={{ padding: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
              <div>
                <strong>{bk.title}</strong>
                <div style={{ fontSize: '0.82rem', color: 'var(--hm-text-muted)' }}>
                  {bk.workerName} · {formatIstDateTime(bk.scheduledStartIso)} · {formatInr(bk.agreedAmountInr)}
                </div>
              </div>
              <BookingStatusBadge status={bk.status} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const CustomerDiscoverWorkersPage: React.FC = () => <FindProfessionalsPage />;

export const CustomerMyTasksPage: React.FC = () => {
  const { tasks, categories, applications, setTaskPostModalOpen } = useAppStore();

  return (
    <div style={{ display: 'grid', gap: '18px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ margin: 0 }}>My Posted Tasks</h1>
          <p style={{ margin: 0 }}>Track open requirements and compare worker quotations.</p>
        </div>
        <button type="button" className="hm-btn hm-btn-primary" onClick={() => setTaskPostModalOpen(true)}>
          <IconPlus size={16} /> Post New Task
        </button>
      </div>

      {tasks.map((task) => {
        const taskApps = applications.filter((a) => a.taskId === task.taskId);
        return (
          <div key={task.taskId} className="hm-card" style={{ display: 'grid', gap: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <span className="hm-badge hm-badge-brand">{getCategoryName(categories, task.categoryId)}</span>
                <span className="hm-badge hm-badge-neutral">{task.status}</span>
                {task.isDemonstrationData && <DemoBadge />}
              </div>
              <strong style={{ color: 'var(--hm-primary-dark)' }}>
                {formatInr(task.budgetMinInr)} – {formatInr(task.budgetMaxInr)}
              </strong>
            </div>

            <h3 style={{ margin: 0 }}>{task.title}</h3>
            <p style={{ margin: 0, fontSize: '0.88rem' }}>{task.description}</p>
            <div style={{ fontSize: '0.82rem', color: 'var(--hm-text-soft)' }}>
              {task.workMode} · Due {formatIstDate(task.deadlineIso)} · {task.applicantCount} total applicants
            </div>

            {taskApps.length > 0 && (
              <div className="hm-card-sand" style={{ padding: '12px' }}>
                <div style={{ fontWeight: 700, fontSize: '0.84rem', marginBottom: '6px' }}>Quotations Received</div>
                {taskApps.map((app) => (
                  <div key={app.applicationId} style={{ fontSize: '0.85rem', padding: '6px 0', borderTop: '1px solid var(--hm-border)' }}>
                    <strong>{app.workerName}</strong> — {app.quotation ? formatInr(app.quotation.amountInr) : 'Quote pending'} · {app.coverNote}
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export const CustomerPaymentsPage: React.FC = () => {
  const { effectiveMode, bookings } = useAppStore();

  return (
    <div style={{ display: 'grid', gap: '18px' }}>
      <div>
        <h1 style={{ margin: 0 }}>Customer Payments</h1>
        <p style={{ margin: 0 }}>
          Marketplace payments are processed only via an authorized Payment Aggregator—never via an unregulated internal wallet.
        </p>
      </div>

      {effectiveMode === 'demo' && (
        <div
          className="hm-card"
          style={{
            background: 'var(--hm-warning-bg)',
            color: 'var(--hm-warning)',
            display: 'flex',
            gap: '10px',
            alignItems: 'center',
          }}
        >
          <IconAlert size={18} />
          <span>
            Prototype Mode: Payment statuses marked <strong>SIMULATED_DEMO</strong> represent demonstration bookings and are not real financial transactions.
          </span>
        </div>
      )}

      <div className="hm-table-wrap">
        <table className="hm-table">
          <thead>
            <tr>
              <th>Booking</th>
              <th>Worker</th>
              <th>Amount (GMV)</th>
              <th>Payment State</th>
              <th>Booking Status</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((bk) => (
              <tr key={bk.bookingId}>
                <td>{bk.bookingId}</td>
                <td>{bk.workerName || bk.workerId}</td>
                <td><strong>{formatInr(bk.agreedAmountInr)}</strong></td>
                <td><span className="hm-badge hm-badge-neutral">{bk.paymentState}</span></td>
                <td><BookingStatusBadge status={bk.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const CustomerReviewsPage: React.FC = () => {
  const { bookings, reviews, submitBookingReview } = useAppStore();
  const eligibleBookings = bookings.filter((b) =>
    ['CUSTOMER_CONFIRMED', 'SETTLEMENT_ELIGIBLE', 'CLOSED'].includes(b.status)
  );

  const [selectedBookingId, setSelectedBookingId] = useState(eligibleBookings[0]?.bookingId || '');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [authorizePortfolio, setAuthorizePortfolio] = useState(true);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBookingId || !comment.trim()) return;
    await submitBookingReview(selectedBookingId, rating, comment.trim(), authorizePortfolio);
    setComment('');
  };

  return (
    <div style={{ display: 'grid', gap: '18px' }}>
      <div>
        <h1 style={{ margin: 0 }}>Completed-Transaction Reviews</h1>
        <p style={{ margin: 0 }}>Only eligible completed bookings can generate public ratings.</p>
      </div>

      {eligibleBookings.length > 0 && (
        <form className="hm-card" onSubmit={handleSubmit}>
          <h3>Leave a Review</h3>
          <div className="hm-grid-2">
            <div className="hm-field">
              <label htmlFor="cr-bkg">Completed Booking</label>
              <select
                id="cr-bkg"
                className="hm-select"
                value={selectedBookingId}
                onChange={(e) => setSelectedBookingId(e.target.value)}
              >
                {eligibleBookings.map((b) => (
                  <option key={b.bookingId} value={b.bookingId}>
                    {b.bookingId} — {b.title}
                  </option>
                ))}
              </select>
            </div>
            <div className="hm-field">
              <label htmlFor="cr-rate">Overall Rating (1–5)</label>
              <select
                id="cr-rate"
                className="hm-select"
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>{n} Stars</option>
                ))}
              </select>
            </div>
          </div>

          <div className="hm-field">
            <label htmlFor="cr-comment">Review Comment</label>
            <textarea
              id="cr-comment"
              className="hm-textarea"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              required
            />
          </div>

          <label style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '14px', fontSize: '0.88rem' }}>
            <input
              type="checkbox"
              checked={authorizePortfolio}
              onChange={(e) => setAuthorizePortfolio(e.target.checked)}
            />
            Authorize worker to showcase linked work evidence publicly in their portfolio
          </label>

          <button type="submit" className="hm-btn hm-btn-primary">Submit Review</button>
        </form>
      )}

      <div className="hm-grid-2">
        {reviews.map((rev) => (
          <div key={rev.reviewId} className="hm-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <strong>Booking {rev.bookingId}</strong>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: 700 }}>
                <span style={{ color: '#D97706', display: 'inline-flex' }}><IconStar size={14} /></span>
                {rev.overallRating}.0
              </span>
            </div>
            <p style={{ margin: 0, fontSize: '0.88rem' }}>{rev.comment}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export const CustomerSettingsPage: React.FC = () => {
  const { locale, setLocale, currentUser, signOut } = useAppStore();
  return (
    <div style={{ display: 'grid', gap: '18px', maxWidth: '680px' }}>
      <h1 style={{ margin: 0 }}>Customer Settings</h1>
      <div className="hm-card">
        <div className="hm-field">
          <label htmlFor="cs-locale">Preferred Language</label>
          <select
            id="cs-locale"
            className="hm-select"
            value={locale}
            onChange={(e) => setLocale(e.target.value as SupportedLocale)}
          >
            <option value="en-IN">English (India)</option>
            <option value="hi-IN">हिन्दी</option>
            <option value="bn-IN">বাংলা</option>
          </select>
        </div>
        <p style={{ fontSize: '0.86rem', margin: 0 }}>
          Account Email: {currentUser?.email || 'Demo Preview'} · Dual-role access enabled.
        </p>
      </div>
      <div>
        <button type="button" className="hm-btn hm-btn-danger" onClick={() => void signOut()}>
          Sign Out
        </button>
      </div>
    </div>
  );
};
