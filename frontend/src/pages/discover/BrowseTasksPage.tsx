import React, { useMemo, useState } from 'react';
import { IconClose, IconMapPin, IconPlus, IconSearch } from '../../components/Icons';
import { TaskCard } from '../../components/TaskCard';
import { useAuth } from '../../hooks/useAuth';
import { filterTasks, getCategoryName, getChildCategories } from '../../services/marketplaceService';
import { useAppStore } from '../../stores/appStore';
import type { TaskListing, TaskType } from '../../types/domain';
import { formatInr } from '../../utils/formatters';

export const BrowseTasksPage: React.FC = () => {
  const {
    effectiveMode,
    categories,
    tasks,
    setTaskPostModalOpen,
    submitTaskApplication,
    navigate,
  } = useAppStore();
  const { isAuthenticated } = useAuth();

  const [keyword, setKeyword] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [city, setCity] = useState('');
  const [workMode, setWorkMode] = useState<'' | 'REMOTE' | 'PHYSICAL'>('');
  const [taskType, setTaskType] = useState<'' | TaskType>('');

  const [applyTarget, setApplyTarget] = useState<TaskListing | null>(null);
  const [coverNote, setCoverNote] = useState('');
  const [quoteAmountInr, setQuoteAmountInr] = useState<number>(850);
  const [deliveryDays, setDeliveryDays] = useState<number>(2);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const childCategories = useMemo(() => getChildCategories(categories), [categories]);

  const filtered = useMemo(
    () =>
      filterTasks(tasks, categories, {
        keyword,
        categoryId: categoryId || undefined,
        city,
        workMode: workMode || undefined,
        taskType: taskType || undefined,
      }),
    [tasks, categories, keyword, categoryId, city, workMode, taskType]
  );

  const openApplyModal = (task: TaskListing) => {
    setApplyTarget(task);
    setQuoteAmountInr(Math.round((task.budgetMinInr + task.budgetMaxInr) / 2));
    setCoverNote('');
    setFormError('');
  };

  const handleSubmitApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyTarget) return;
    if (effectiveMode === 'live' && !isAuthenticated) {
      setApplyTarget(null);
      navigate('sign-in');
      return;
    }
    if (coverNote.trim().length < 15) {
      setFormError('Please explain your relevant experience (minimum 15 characters).');
      return;
    }
    if (!Number.isFinite(quoteAmountInr) || quoteAmountInr <= 0) {
      setFormError('Please enter a valid quotation amount in INR.');
      return;
    }

    setSubmitting(true);
    setFormError('');
    try {
      await submitTaskApplication(applyTarget.taskId, coverNote.trim(), quoteAmountInr, deliveryDays);
      setApplyTarget(null);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to submit application.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="hm-section">
      <div className="hm-container">
        <div className="hm-section-head">
          <div>
            <h1>Browse Open Tasks</h1>
            <p style={{ margin: 0 }}>
              Apply to customer requirements and submit your quotation—always free for workers.
            </p>
          </div>
          <button
            type="button"
            className="hm-btn hm-btn-primary"
            onClick={() => setTaskPostModalOpen(true)}
          >
            <IconPlus size={16} /> Post a Task
          </button>
        </div>

        <div className="hm-card" style={{ marginBottom: '24px', padding: '16px' }}>
          <div className="hm-grid-4">
            <div className="hm-field" style={{ marginBottom: 0 }}>
              <label htmlFor="bt-kw"><IconSearch size={13} /> Keyword</label>
              <input
                id="bt-kw"
                className="hm-input"
                type="text"
                placeholder="Spreadsheet, cleaning, reels..."
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
              />
            </div>

            <div className="hm-field" style={{ marginBottom: 0 }}>
              <label htmlFor="bt-cat">Category</label>
              <select
                id="bt-cat"
                className="hm-select"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
              >
                <option value="">All Categories</option>
                {childCategories.map((c) => (
                  <option key={c.categoryId} value={c.categoryId}>{c.name}</option>
                ))}
              </select>
            </div>

            <div className="hm-field" style={{ marginBottom: 0 }}>
              <label htmlFor="bt-mode">Work Mode &amp; Type</label>
              <div style={{ display: 'flex', gap: '6px' }}>
                <select
                  id="bt-mode"
                  className="hm-select"
                  value={workMode}
                  onChange={(e) => setWorkMode(e.target.value as '' | 'REMOTE' | 'PHYSICAL')}
                >
                  <option value="">All Modes</option>
                  <option value="REMOTE">Remote</option>
                  <option value="PHYSICAL">Physical</option>
                </select>
                <select
                  aria-label="Task Type"
                  className="hm-select"
                  value={taskType}
                  onChange={(e) => setTaskType(e.target.value as '' | TaskType)}
                >
                  <option value="">All Types</option>
                  <option value="ONE_TIME">One-Time</option>
                  <option value="IMMEDIATE">Immediate</option>
                  <option value="SCHEDULED">Scheduled</option>
                  <option value="RECURRING">Recurring</option>
                  <option value="MULTI_WORKER">Multi-Worker</option>
                </select>
              </div>
            </div>

            <div className="hm-field" style={{ marginBottom: 0 }}>
              <label htmlFor="bt-city"><IconMapPin size={13} /> City (Physical Tasks)</label>
              <input
                id="bt-city"
                className="hm-input"
                type="text"
                placeholder="e.g., Kolkata"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="hm-card-sand" style={{ textAlign: 'center', padding: '36px 20px' }}>
            <h3>No open tasks match your filters</h3>
            <p>Reset filters or post a new task requirement.</p>
            <button
              type="button"
              className="hm-btn hm-btn-outline"
              onClick={() => {
                setKeyword('');
                setCategoryId('');
                setCity('');
                setWorkMode('');
                setTaskType('');
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="hm-grid-3">
            {filtered.map((tsk) => (
              <TaskCard
                key={tsk.taskId}
                task={tsk}
                categoryName={getCategoryName(categories, tsk.categoryId)}
                onApply={openApplyModal}
              />
            ))}
          </div>
        )}
      </div>

      {/* Application & Quotation Dialog */}
      {applyTarget && (
        <div
          className="hm-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setApplyTarget(null)}
        >
          <div className="hm-modal" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h2 style={{ margin: 0 }}>Submit Quotation</h2>
              <button type="button" className="hm-icon-btn" onClick={() => setApplyTarget(null)} aria-label="Close">
                <IconClose size={18} />
              </button>
            </div>

            <div className="hm-card-sand" style={{ padding: '12px 14px', marginBottom: '14px' }}>
              <div style={{ fontWeight: 700 }}>{applyTarget.title}</div>
              <div style={{ fontSize: '0.84rem', color: 'var(--hm-text-muted)' }}>
                Budget Range: {formatInr(applyTarget.budgetMinInr)} – {formatInr(applyTarget.budgetMaxInr)} · Zero application fee
              </div>
            </div>

            <form onSubmit={handleSubmitApplication}>
              <div className="hm-grid-2">
                <div className="hm-field">
                  <label htmlFor="qt-amt">Your Quotation (INR)</label>
                  <input
                    id="qt-amt"
                    className="hm-input"
                    type="number"
                    min={1}
                    value={quoteAmountInr}
                    onChange={(e) => setQuoteAmountInr(Number(e.target.value) || 0)}
                  />
                </div>
                <div className="hm-field">
                  <label htmlFor="qt-days">Delivery Time (Days)</label>
                  <input
                    id="qt-days"
                    className="hm-input"
                    type="number"
                    min={1}
                    max={180}
                    value={deliveryDays}
                    onChange={(e) => setDeliveryDays(Math.max(1, Number(e.target.value) || 1))}
                  />
                </div>
              </div>

              <div className="hm-field">
                <label htmlFor="qt-note">Suitability &amp; Scope Summary</label>
                <textarea
                  id="qt-note"
                  className="hm-textarea"
                  placeholder="Describe how you will complete this task and your available schedule..."
                  value={coverNote}
                  onChange={(e) => setCoverNote(e.target.value)}
                />
              </div>

              {formError && <p className="hm-error-text">{formError}</p>}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button type="button" className="hm-btn hm-btn-secondary" onClick={() => setApplyTarget(null)}>
                  Cancel
                </button>
                <button type="submit" className="hm-btn hm-btn-primary" disabled={submitting}>
                  {submitting ? 'Submitting...' : 'Send Quotation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
