import React, { useState } from 'react';
import { BookingStatusBadge, DemoBadge } from '../../components/Badges';
import { IconCalendar, IconClose, IconMapPin, IconShieldCheck, IconVideo } from '../../components/Icons';
import { useAppStore } from '../../stores/appStore';
import type { BookingRecord } from '../../types/domain';
import { formatInr, formatIstDateTime } from '../../utils/formatters';

export const BookingsPage: React.FC<{ roleView: 'WORKER' | 'CUSTOMER' }> = ({ roleView }) => {
  const {
    effectiveMode,
    bookings,
    transitionBookingStatus,
    openDispute,
    showToast,
  } = useAppStore();

  const [disputeTarget, setDisputeTarget] = useState<BookingRecord | null>(null);
  const [reasonCode, setReasonCode] = useState('QUALITY');
  const [disputeDesc, setDisputeDesc] = useState('');

  const handleOpenDispute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!disputeTarget || disputeDesc.trim().length < 10) return;
    await openDispute(disputeTarget.bookingId, reasonCode, disputeDesc.trim());
    setDisputeTarget(null);
    setDisputeDesc('');
  };

  return (
    <div style={{ display: 'grid', gap: '18px' }}>
      <div>
        <h1 style={{ margin: 0 }}>
          {roleView === 'WORKER' ? 'Worker Bookings' : 'Customer Bookings'}
        </h1>
        <p style={{ margin: 0 }}>
          Track agreed scope versions, delivery schedules, safety check-ins, and completion confirmations.
        </p>
      </div>

      {bookings.length === 0 ? (
        <div className="hm-card-sand" style={{ padding: '32px', textAlign: 'center' }}>
          <h3>No bookings yet</h3>
          <p style={{ margin: 0 }}>Bookings created from services or accepted quotations appear here.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '14px' }}>
          {bookings.map((bk) => (
            <article key={bk.bookingId} className="hm-card" style={{ display: 'grid', gap: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', flexWrap: 'wrap' }}>
                <div>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap', marginBottom: '4px' }}>
                    <span className="hm-badge hm-badge-neutral">{bk.bookingId}</span>
                    <BookingStatusBadge status={bk.status} />
                    <span className="hm-badge hm-badge-brand">Scope v{bk.scopeVersion}</span>
                    {bk.isDemonstrationData && <DemoBadge />}
                  </div>
                  <h3 style={{ margin: '4px 0 0' }}>{bk.title}</h3>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--hm-primary-dark)' }}>
                    {formatInr(roleView === 'WORKER' ? bk.workerNetInr : bk.agreedAmountInr)}
                  </div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--hm-text-soft)' }}>
                    {roleView === 'WORKER'
                      ? `Net after ${bk.commissionPct}% commission`
                      : `Payment: ${bk.paymentState}`}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', fontSize: '0.86rem', color: 'var(--hm-text-muted)' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <IconCalendar size={14} /> {formatIstDateTime(bk.scheduledStartIso)}
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <IconMapPin size={14} /> {bk.locationSummary} ({bk.workMode})
                </span>
                {bk.meetingUrl && (
                  <a
                    href={bk.meetingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hm-badge hm-badge-info"
                  >
                    <IconVideo size={13} /> Join Google Meet
                  </a>
                )}
              </div>

              {bk.workMode === 'PHYSICAL' && (bk.physicalCheckInAt || bk.physicalCheckOutAt) && (
                <div className="hm-card-sand" style={{ padding: '8px 12px', fontSize: '0.8rem' }}>
                  Safety Log — Check-in: {bk.physicalCheckInAt ? formatIstDateTime(bk.physicalCheckInAt) : 'Pending'} · Check-out:{' '}
                  {bk.physicalCheckOutAt ? formatIstDateTime(bk.physicalCheckOutAt) : 'Pending'}
                </div>
              )}

              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', paddingTop: '8px', borderTop: '1px solid var(--hm-border)' }}>
                {roleView === 'WORKER' && bk.status === 'REQUEST_CREATED' && (
                  <>
                    <button
                      type="button"
                      className="hm-btn hm-btn-primary hm-btn-sm"
                      onClick={() => void transitionBookingStatus(bk.bookingId, 'ACCEPTED')}
                    >
                      Accept Booking
                    </button>
                    <button
                      type="button"
                      className="hm-btn hm-btn-outline hm-btn-sm"
                      onClick={() => void transitionBookingStatus(bk.bookingId, 'CANCELLED')}
                    >
                      Decline
                    </button>
                  </>
                )}

                {roleView === 'WORKER' && bk.status === 'BOOKING_CONFIRMED' && (
                  <button
                    type="button"
                    className="hm-btn hm-btn-primary hm-btn-sm"
                    onClick={() => void transitionBookingStatus(bk.bookingId, 'WORK_STARTED')}
                  >
                    Start Work
                  </button>
                )}

                {roleView === 'WORKER' && bk.status === 'WORK_STARTED' && (
                  <button
                    type="button"
                    className="hm-btn hm-btn-primary hm-btn-sm"
                    onClick={() => void transitionBookingStatus(bk.bookingId, 'WORK_SUBMITTED')}
                  >
                    Submit Completed Work
                  </button>
                )}

                {roleView === 'CUSTOMER' && bk.status === 'ACCEPTED' && (
                  <button
                    type="button"
                    className="hm-btn hm-btn-primary hm-btn-sm"
                    onClick={() =>
                      showToast(
                        effectiveMode === 'demo'
                          ? 'Demo mode: live Payment Aggregator checkout is intentionally disabled.'
                          : 'Initiate checkout via api.v1.payments.createOrder.',
                        'info'
                      )
                    }
                  >
                    Proceed to Payment
                  </button>
                )}

                {roleView === 'CUSTOMER' && bk.status === 'WORK_SUBMITTED' && (
                  <button
                    type="button"
                    className="hm-btn hm-btn-primary hm-btn-sm"
                    onClick={() => void transitionBookingStatus(bk.bookingId, 'CUSTOMER_CONFIRMED')}
                  >
                    Confirm Completion
                  </button>
                )}

                {['REQUEST_CREATED', 'ACCEPTED'].includes(bk.status) && (
                  <button
                    type="button"
                    className="hm-btn hm-btn-outline hm-btn-sm"
                    onClick={() => void transitionBookingStatus(bk.bookingId, 'CANCELLED')}
                  >
                    Cancel Booking
                  </button>
                )}

                {['BOOKING_CONFIRMED', 'WORK_STARTED', 'WORK_SUBMITTED', 'SETTLEMENT_ELIGIBLE'].includes(bk.status) && (
                  <button
                    type="button"
                    className="hm-btn hm-btn-danger hm-btn-sm"
                    onClick={() => setDisputeTarget(bk)}
                  >
                    <IconShieldCheck size={14} /> Open Dispute
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {disputeTarget && (
        <div className="hm-modal-backdrop" role="dialog" aria-modal="true" onClick={() => setDisputeTarget(null)}>
          <div className="hm-modal" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ margin: 0 }}>Open Dispute ({disputeTarget.bookingId})</h3>
              <button type="button" className="hm-icon-btn" onClick={() => setDisputeTarget(null)} aria-label="Close">
                <IconClose size={18} />
              </button>
            </div>
            <form onSubmit={handleOpenDispute}>
              <div className="hm-field">
                <label htmlFor="dsp-reason">Reason</label>
                <select id="dsp-reason" className="hm-select" value={reasonCode} onChange={(e) => setReasonCode(e.target.value)}>
                  <option value="QUALITY">Service Quality Issue</option>
                  <option value="INCOMPLETE_WORK">Incomplete Work</option>
                  <option value="SCOPE">Scope Disagreement</option>
                  <option value="NO_SHOW">No-Show</option>
                  <option value="PAYMENT">Payment Issue</option>
                </select>
              </div>
              <div className="hm-field">
                <label htmlFor="dsp-desc">Description (min 10 chars)</label>
                <textarea id="dsp-desc" className="hm-textarea" value={disputeDesc} onChange={(e) => setDisputeDesc(e.target.value)} required />
              </div>
              <button type="submit" className="hm-btn hm-btn-danger" style={{ width: '100%' }}>
                Submit Dispute &amp; Hold Settlement
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
