import React, { useMemo, useState } from 'react';
import { DemoBadge } from '../components/Badges';
import { IconAlert, IconCalendar, IconCheck, IconClose } from '../components/Icons';
import { useAuth } from '../hooks/useAuth';
import { useAppStore } from '../stores/appStore';
import type { BookingRecord } from '../types/domain';
import { formatInr, previewCommissionBreakdown } from '../utils/formatters';
import { validateServiceBookingInput } from '../utils/validators';

function getMinScheduledDateTimeLocal(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hours = String(d.getHours()).padStart(2, '0');
  const mins = String(d.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day}T${hours}:${mins}`;
}

function getDefaultScheduledDateTimeLocal(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(11, 0, 0, 0);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hours = String(d.getHours()).padStart(2, '0');
  const mins = String(d.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day}T${hours}:${mins}`;
}

export const BookingModal: React.FC = () => {
  const {
    effectiveMode,
    bookingTargetService,
    availabilitySlots,
    commissionRules,
    openBookingModal,
    createServiceBooking,
    navigate,
  } = useAppStore();
  const { isAuthenticated } = useAuth();

  const service = bookingTargetService;
  const [quantity, setQuantity] = useState<number>(1);
  const [workMode, setWorkMode] = useState<'REMOTE' | 'PHYSICAL'>(
    service?.serviceMode === 'PHYSICAL' ? 'PHYSICAL' : 'REMOTE'
  );
  const [slotId, setSlotId] = useState<string>('');
  const [scheduledStartLocal, setScheduledStartLocal] = useState<string>(() =>
    getDefaultScheduledDateTimeLocal()
  );
  const [locationSummary, setLocationSummary] = useState<string>(service?.city || 'Kolkata');
  const [notes, setNotes] = useState<string>('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [createdBooking, setCreatedBooking] = useState<BookingRecord | null>(null);

  const openSlots = useMemo(
    () => availabilitySlots.filter((s) => s.slotStatus === 'OPEN'),
    [availabilitySlots]
  );

  if (!service) return null;

  const activeMode: 'REMOTE' | 'PHYSICAL' =
    service.serviceMode === 'BOTH' ? workMode : service.serviceMode;

  const serviceRule = commissionRules.find((r) => r.engineType === 'SERVICE' && r.active);
  const commissionPct = serviceRule ? serviceRule.commissionPct : 10;
  const breakdown = previewCommissionBreakdown(service.priceInr * quantity, commissionPct);

  const handleClose = () => {
    setCreatedBooking(null);
    setErrors({});
    openBookingModal(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (effectiveMode === 'live' && !isAuthenticated) {
      handleClose();
      navigate('sign-in');
      return;
    }

    const scheduledIso = new Date(scheduledStartLocal).toISOString();
    const validation = validateServiceBookingInput({
      quantity,
      workMode: activeMode,
      locationSummary: activeMode === 'PHYSICAL' ? locationSummary : 'Remote / Online',
      scheduledStartIso: scheduledIso,
    });
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const booking = await createServiceBooking({
        serviceId: service.serviceId,
        quantity,
        workMode: activeMode,
        slotId: slotId || undefined,
        scheduledStartIso: scheduledIso,
        locationSummary: activeMode === 'PHYSICAL' ? locationSummary : 'Remote / Online',
        notes,
      });
      setCreatedBooking(booking);
    } catch (err) {
      setErrors({
        form: err instanceof Error ? err.message : 'Unable to create booking.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="hm-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      onClick={handleClose}
    >
      <div className="hm-modal" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <h2 id="booking-modal-title" style={{ margin: 0 }}>
              {createdBooking ? 'Booking Created' : 'Confirm Booking Request'}
            </h2>
            {effectiveMode === 'demo' && <DemoBadge label="Simulated Flow" />}
          </div>
          <button type="button" className="hm-icon-btn" aria-label="Close booking dialog" onClick={handleClose}>
            <IconClose size={18} />
          </button>
        </div>

        {createdBooking ? (
          <div>
            <div
              className="hm-card-sand"
              style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', marginBottom: '16px' }}
            >
              <span className="hm-badge hm-badge-success" style={{ padding: '8px' }}>
                <IconCheck size={18} />
              </span>
              <div>
                <h3 style={{ margin: '0 0 4px' }}>Reference: {createdBooking.bookingId}</h3>
                <p style={{ margin: 0, fontSize: '0.9rem' }}>
                  {effectiveMode === 'demo'
                    ? 'This is a clearly labelled demonstration booking stored locally. No real payment or payout was triggered.'
                    : 'Your booking request is recorded. Once the worker accepts, proceed to payment through the authorized provider.'}
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button type="button" className="hm-btn hm-btn-secondary" onClick={handleClose}>
                Done
              </button>
              <button
                type="button"
                className="hm-btn hm-btn-primary"
                onClick={() => {
                  handleClose();
                  navigate('customer-bookings');
                }}
              >
                Open My Bookings
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="hm-card-sand" style={{ padding: '12px 14px', marginBottom: '16px' }}>
              <div style={{ fontWeight: 700 }}>{service.title}</div>
              <div style={{ fontSize: '0.84rem', color: 'var(--hm-text-muted)' }}>
                {service.workerSummary?.displayName || 'HIREME Worker'} · {formatInr(service.priceInr)} /{' '}
                {service.pricingUnit}
              </div>
            </div>

            {effectiveMode === 'demo' && (
              <div
                style={{
                  display: 'flex',
                  gap: '8px',
                  alignItems: 'center',
                  background: 'var(--hm-warning-bg)',
                  color: 'var(--hm-warning)',
                  padding: '10px 12px',
                  borderRadius: 'var(--hm-radius-sm)',
                  fontSize: '0.82rem',
                  marginBottom: '14px',
                }}
              >
                <IconAlert size={16} />
                <span>
                  Demo mode simulation: no real UPI/card charge or real payment settlement occurs.
                </span>
              </div>
            )}

            <div className="hm-grid-2">
              <div className="hm-field">
                <label htmlFor="bk-qty">Quantity ({service.pricingUnit})</label>
                <input
                  id="bk-qty"
                  className="hm-input"
                  type="number"
                  min={1}
                  max={100}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                />
                {errors.quantity && <span className="hm-error-text">{errors.quantity}</span>}
              </div>

              {service.serviceMode === 'BOTH' && (
                <div className="hm-field">
                  <label htmlFor="bk-mode">Service Mode</label>
                  <select
                    id="bk-mode"
                    className="hm-select"
                    value={workMode}
                    onChange={(e) => setWorkMode(e.target.value as 'REMOTE' | 'PHYSICAL')}
                  >
                    <option value="REMOTE">Remote / Online</option>
                    <option value="PHYSICAL">On-site ({service.city})</option>
                  </select>
                </div>
              )}
            </div>

            {openSlots.length > 0 && (
              <div className="hm-field">
                <label htmlFor="bk-slot">
                  <IconCalendar size={14} /> Optional Available Slot
                </label>
                <select
                  id="bk-slot"
                  className="hm-select"
                  value={slotId}
                  onChange={(e) => setSlotId(e.target.value)}
                >
                  <option value="">Custom preferred date/time below</option>
                  {openSlots.map((s) => (
                    <option key={s.slotId} value={s.slotId}>
                      {s.dateIso} · {s.startTime}–{s.endTime} IST
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="hm-field">
              <label htmlFor="bk-datetime">Preferred Date &amp; Time (IST)</label>
              <input
                id="bk-datetime"
                className="hm-input"
                type="datetime-local"
                min={getMinScheduledDateTimeLocal()}
                value={scheduledStartLocal}
                onChange={(e) => setScheduledStartLocal(e.target.value)}
              />
              {errors.scheduledStartIso && (
                <span className="hm-error-text">{errors.scheduledStartIso}</span>
              )}
            </div>

            {activeMode === 'PHYSICAL' && (
              <div className="hm-field">
                <label htmlFor="bk-location">Service Locality / Landmark ({service.city})</label>
                <input
                  id="bk-location"
                  className="hm-input"
                  type="text"
                  placeholder="e.g., Salt Lake Sector III, Kolkata"
                  value={locationSummary}
                  onChange={(e) => setLocationSummary(e.target.value)}
                />
                {errors.locationSummary && (
                  <span className="hm-error-text">{errors.locationSummary}</span>
                )}
              </div>
            )}

            <div className="hm-field">
              <label htmlFor="bk-notes">Scope Notes (Optional)</label>
              <textarea
                id="bk-notes"
                className="hm-textarea"
                placeholder="Share clear requirements so the worker can confirm scope..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <div className="hm-card-sand" style={{ padding: '12px 14px', marginBottom: '16px', fontSize: '0.86rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span>Total Customer Amount (GMV)</span>
                <strong>{formatInr(breakdown.grossInr)}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--hm-text-muted)', marginBottom: '4px' }}>
                <span>Worker Earnings ({100 - breakdown.commissionPct}%)</span>
                <span>{formatInr(breakdown.workerNetInr)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--hm-text-soft)' }}>
                <span>HIREME Platform Commission ({breakdown.commissionPct}%)</span>
                <span>{formatInr(breakdown.commissionInr)}</span>
              </div>
            </div>

            {errors.form && (
              <p className="hm-error-text" style={{ marginBottom: '10px' }}>
                {errors.form}
              </p>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button type="button" className="hm-btn hm-btn-secondary" onClick={handleClose}>
                Cancel
              </button>
              <button type="submit" className="hm-btn hm-btn-primary" disabled={submitting}>
                {submitting
                  ? 'Creating...'
                  : effectiveMode === 'live' && !isAuthenticated
                  ? 'Sign In (OTP) to Book'
                  : 'Submit Booking Request'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
