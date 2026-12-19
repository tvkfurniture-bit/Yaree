import React, { useState } from 'react';
import { IconCalendar, IconClock, IconPlus } from '../components/Icons';
import { useAppStore } from '../stores/appStore';

function getTodayDateIso(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getTomorrowDateIso(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatDayPill(dateIso: string): { weekday: string; dayNum: string } {
  const d = new Date(`${dateIso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return { weekday: 'DAY', dayNum: '--' };
  return {
    weekday: d.toLocaleDateString('en-IN', { weekday: 'short' }).toUpperCase(),
    dayNum: String(d.getDate()).padStart(2, '0'),
  };
}

export const AvailabilityEditor: React.FC = () => {
  const {
    availability,
    availabilitySlots,
    toggleGlobalAvailability,
    updateAvailabilitySettings,
    addAvailabilitySlot,
  } = useAppStore();

  const [dateIso, setDateIso] = useState<string>(() => getTomorrowDateIso());
  const [startTime, setStartTime] = useState<string>('18:00');
  const [endTime, setEndTime] = useState<string>('21:00');
  const [recurrenceRule, setRecurrenceRule] = useState<'NONE' | 'DAILY' | 'WEEKLY'>('WEEKLY');
  const [slotStatus, setSlotStatus] = useState<'OPEN' | 'BLOCKED'>('OPEN');
  const [slotError, setSlotError] = useState<string>('');

  const handleToggleMode = (mode: 'REMOTE' | 'PHYSICAL') => {
    const has = availability.workModes.includes(mode);
    const next = has
      ? availability.workModes.filter((m) => m !== mode)
      : [...availability.workModes, mode];
    if (next.length === 0) return;
    void updateAvailabilitySettings({ workModes: next });
  };

  const handleAddSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    setSlotError('');
    try {
      await addAvailabilitySlot({
        dateIso,
        startTime,
        endTime,
        recurrenceRule,
        slotStatus,
      });
    } catch (err) {
      setSlotError(err instanceof Error ? err.message : 'Unable to add slot.');
    }
  };

  const sortedSlots = [...availabilitySlots].sort((a, b) =>
    `${a.dateIso}${a.startTime}`.localeCompare(`${b.dateIso}${b.startTime}`)
  );

  return (
    <div style={{ display: 'grid', gap: '18px' }}>
      {/* Global Availability Toggle Card */}
      <div className="hm-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
        <div>
          <h3 style={{ margin: '0 0 4px' }}>Global Availability Status</h3>
          <p style={{ margin: 0, fontSize: '0.88rem' }}>
            {availability.globalAvailable
              ? 'You are visible as available for matching tasks and direct bookings.'
              : 'Availability is OFF. Existing confirmed bookings remain active.'}
          </p>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={availability.globalAvailable}
          onClick={() => void toggleGlobalAvailability(!availability.globalAvailable)}
          className="hm-switch"
          style={{ border: 'none', background: 'transparent', padding: '4px' }}
        >
          <span className={`hm-switch-track ${availability.globalAvailable ? 'on' : ''}`}>
            <span className="hm-switch-thumb" />
          </span>
          <strong style={{ color: availability.globalAvailable ? 'var(--hm-primary-dark)' : 'var(--hm-text-soft)' }}>
            {availability.globalAvailable ? 'ON' : 'OFF'}
          </strong>
        </button>
      </div>

      {/* Work Mode & Radius Preferences */}
      <div className="hm-card">
        <h3 style={{ marginBottom: '12px' }}>Work Mode &amp; Local Zone Settings</h3>
        <div className="hm-grid-2">
          <div>
            <div style={{ fontSize: '0.84rem', fontWeight: 600, marginBottom: '8px' }}>Work Preferences</div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {(['REMOTE', 'PHYSICAL'] as const).map((mode) => {
                const active = availability.workModes.includes(mode);
                return (
                  <button
                    key={mode}
                    type="button"
                    className={`hm-btn hm-btn-sm ${active ? 'hm-btn-primary' : 'hm-btn-outline'}`}
                    onClick={() => handleToggleMode(mode)}
                  >
                    {mode === 'REMOTE' ? 'Digital / Remote' : 'On-Site / Physical'}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="hm-field" style={{ marginBottom: 0 }}>
            <label htmlFor="avl-radius">Local Service Radius (km)</label>
            <input
              id="avl-radius"
              className="hm-input"
              type="number"
              min={1}
              max={150}
              value={availability.serviceRadiusKm}
              onChange={(e) =>
                void updateAvailabilitySettings({
                  serviceRadiusKm: Math.max(1, Math.min(150, Number(e.target.value) || 10)),
                })
              }
            />
          </div>
        </div>
      </div>

      {/* Visual Schedule List + Add Slot */}
      <div className="hm-grid-2">
        <div className="hm-card">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
            <IconCalendar size={18} /> Scheduled Time Windows (IST)
          </h3>

          <div style={{ display: 'grid', gap: '10px' }}>
            {sortedSlots.map((slot) => {
              const day = formatDayPill(slot.dateIso);
              const badgeCls =
                slot.slotStatus === 'OPEN'
                  ? 'hm-badge-success'
                  : slot.slotStatus === 'BOOKED'
                  ? 'hm-badge-info'
                  : 'hm-badge-neutral';
              return (
                <div
                  key={slot.slotId}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '10px 12px',
                    borderRadius: 'var(--hm-radius-sm)',
                    border: '1px solid var(--hm-border)',
                    background: slot.slotStatus === 'BLOCKED' ? 'var(--hm-bg-secondary)' : 'var(--hm-surface)',
                  }}
                >
                  <div
                    style={{
                      minWidth: '48px',
                      textAlign: 'center',
                      padding: '4px 6px',
                      borderRadius: '10px',
                      background: 'var(--hm-bg-secondary)',
                    }}
                  >
                    <div style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--hm-text-soft)' }}>
                      {day.weekday}
                    </div>
                    <div style={{ fontSize: '1.1rem', fontWeight: 800, lineHeight: 1.1 }}>{day.dayNum}</div>
                  </div>

                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <span className={`hm-badge ${badgeCls}`}>{slot.slotStatus}</span>
                      {slot.recurrenceRule !== 'NONE' && (
                        <span className="hm-badge hm-badge-brand">{slot.recurrenceRule}</span>
                      )}
                    </div>
                    <div style={{ fontSize: '0.86rem', color: 'var(--hm-text)', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                      <IconClock size={13} />
                      {slot.slotStatus === 'BLOCKED' ? 'Unavailable all window' : `${slot.startTime} – ${slot.endTime} IST`}
                      {slot.bookingId ? ` · Booking ${slot.bookingId}` : ''}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <form className="hm-card" onSubmit={handleAddSlot}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
            <IconPlus size={18} /> Add Availability Slot
          </h3>

          <div className="hm-field">
            <label htmlFor="slot-date">Date</label>
            <input
              id="slot-date"
              className="hm-input"
              type="date"
              min={getTodayDateIso()}
              value={dateIso}
              onChange={(e) => setDateIso(e.target.value)}
              required
            />
          </div>

          <div className="hm-grid-2">
            <div className="hm-field">
              <label htmlFor="slot-start">Start Time</label>
              <input
                id="slot-start"
                className="hm-input"
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                required
              />
            </div>
            <div className="hm-field">
              <label htmlFor="slot-end">End Time</label>
              <input
                id="slot-end"
                className="hm-input"
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="hm-grid-2">
            <div className="hm-field">
              <label htmlFor="slot-rec">Recurrence</label>
              <select
                id="slot-rec"
                className="hm-select"
                value={recurrenceRule}
                onChange={(e) => setRecurrenceRule(e.target.value as 'NONE' | 'DAILY' | 'WEEKLY')}
              >
                <option value="NONE">One Date Only</option>
                <option value="DAILY">Daily</option>
                <option value="WEEKLY">Weekly</option>
              </select>
            </div>
            <div className="hm-field">
              <label htmlFor="slot-status">Slot Type</label>
              <select
                id="slot-status"
                className="hm-select"
                value={slotStatus}
                onChange={(e) => setSlotStatus(e.target.value as 'OPEN' | 'BLOCKED')}
              >
                <option value="OPEN">Available (Open)</option>
                <option value="BLOCKED">Unavailable (Blocked)</option>
              </select>
            </div>
          </div>

          {slotError && <p className="hm-error-text">{slotError}</p>}

          <button type="submit" className="hm-btn hm-btn-primary" style={{ width: '100%' }}>
            Save Time Slot
          </button>
        </form>
      </div>
    </div>
  );
};
