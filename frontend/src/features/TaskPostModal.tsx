import React, { useMemo, useState } from 'react';
import { DemoBadge } from '../components/Badges';
import { IconClose } from '../components/Icons';
import { useAuth } from '../hooks/useAuth';
import { getChildCategories } from '../services/marketplaceService';
import { useAppStore } from '../stores/appStore';
import type { TaskType, VerificationTier } from '../types/domain';
import { formatInr } from '../utils/formatters';
import { containsBlockedPolicyTerm, validateTaskPostInput } from '../utils/validators';

export const TaskPostModal: React.FC = () => {
  const {
    effectiveMode,
    isTaskPostModalOpen,
    setTaskPostModalOpen,
    categories,
    cityZones,
    createCustomerTask,
    navigate,
  } = useAppStore();
  const { isAuthenticated } = useAuth();

  const childCategories = useMemo(() => getChildCategories(categories), [categories]);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [categoryId, setCategoryId] = useState<string>(childCategories[0]?.categoryId || '');
  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [workMode, setWorkMode] = useState<'REMOTE' | 'PHYSICAL'>('REMOTE');
  const [taskType, setTaskType] = useState<TaskType>('ONE_TIME');
  const [city, setCity] = useState<string>('Kolkata');
  const [locality, setLocality] = useState<string>('');
  const [budgetMinInr, setBudgetMinInr] = useState<number>(600);
  const [budgetMaxInr, setBudgetMaxInr] = useState<number>(1200);
  const [workerCount, setWorkerCount] = useState<number>(1);
  const [estimatedDurationHours, setEstimatedDurationHours] = useState<number>(4);
  const [startDateLocal, setStartDateLocal] = useState<string>('2026-12-18');
  const [deadlineLocal, setDeadlineLocal] = useState<string>('2026-12-22');
  const [requiredTier, setRequiredTier] = useState<VerificationTier>('BASIC');
  const [attachmentNames, setAttachmentNames] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState<boolean>(false);

  if (!isTaskPostModalOpen) return null;

  const activeCategory = categories.find((c) => c.categoryId === (categoryId || childCategories[0]?.categoryId));
  const physicalZones = cityZones.filter((z) => z.physicalEnabled);

  const handleClose = () => {
    setErrors({});
    setStep(1);
    setTaskPostModalOpen(false);
  };

  const handleNextStep = () => {
    const stepErrors: Record<string, string> = {};
    if (step === 1) {
      if (title.trim().length < 5) stepErrors.title = 'Task title must be at least 5 characters.';
      if (description.trim().length < 20) {
        stepErrors.description = 'Please describe the work in at least 20 characters.';
      }
      const blocked = containsBlockedPolicyTerm(`${title} ${description}`);
      if (blocked) {
        stepErrors.title = `Prohibited keyword ("${blocked}") is not allowed on HIREME.`;
      }
      if (!activeCategory) stepErrors.categoryId = 'Select a category.';
    }
    if (step === 2) {
      if (workMode === 'PHYSICAL' && !city.trim()) {
        stepErrors.city = 'City is required for physical tasks.';
      }
      if (budgetMaxInr <= 0 || budgetMinInr > budgetMaxInr) {
        stepErrors.budgetMaxInr = 'Ensure minimum budget does not exceed maximum budget.';
      }
    }
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return;
    }
    setErrors({});
    setStep(step === 1 ? 2 : 3);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (effectiveMode === 'live' && !isAuthenticated) {
      handleClose();
      navigate('sign-in');
      return;
    }

    const payload = {
      title: title.trim(),
      description: description.trim(),
      categoryId: activeCategory?.categoryId || '',
      workMode,
      city: workMode === 'REMOTE' ? 'ALL_INDIA' : city.trim(),
      locality: locality.trim(),
      taskType,
      startDateIso: new Date(startDateLocal).toISOString(),
      deadlineIso: new Date(deadlineLocal).toISOString(),
      estimatedDurationHours,
      budgetMinInr,
      budgetMaxInr,
      workerCount,
      requiredVerificationTier: requiredTier,
      attachmentNames,
    };

    const validation = validateTaskPostInput(payload);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setSubmitting(true);
    try {
      await createCustomerTask(payload);
      setTitle('');
      setDescription('');
      setAttachmentNames([]);
      handleClose();
      navigate('browse-tasks');
    } catch (err) {
      setErrors({
        form: err instanceof Error ? err.message : 'Unable to post task.',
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
      aria-labelledby="task-modal-title"
      onClick={handleClose}
    >
      <div className="hm-modal" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
            <h2 id="task-modal-title" style={{ margin: 0 }}>Post a Task</h2>
            {effectiveMode === 'demo' && <DemoBadge label="Demo Task" />}
          </div>
          <button type="button" className="hm-icon-btn" aria-label="Close task form" onClick={handleClose}>
            <IconClose size={18} />
          </button>
        </div>

        {/* Progressive Step Bar */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', marginBottom: '18px' }}>
          {[
            { num: 1, label: '1. Scope' },
            { num: 2, label: '2. Budget & Schedule' },
            { num: 3, label: '3. Review' },
          ].map((s) => (
            <div
              key={s.num}
              style={{
                padding: '8px 10px',
                borderRadius: 'var(--hm-radius-sm)',
                background: step === s.num ? 'var(--hm-primary-soft)' : 'var(--hm-bg-secondary)',
                color: step === s.num ? 'var(--hm-primary-dark)' : 'var(--hm-text-soft)',
                fontWeight: step === s.num ? 700 : 500,
                fontSize: '0.8rem',
                textAlign: 'center',
              }}
            >
              {s.label}
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          {step === 1 && (
            <>
              <div className="hm-field">
                <label htmlFor="tsk-cat">Category (Dynamic)</label>
                <select
                  id="tsk-cat"
                  className="hm-select"
                  value={activeCategory?.categoryId || ''}
                  onChange={(e) => {
                    const nextCat = categories.find((c) => c.categoryId === e.target.value);
                    setCategoryId(e.target.value);
                    if (nextCat && !nextCat.permittedModes.includes(workMode)) {
                      setWorkMode(nextCat.permittedModes[0] || 'REMOTE');
                    }
                  }}
                >
                  {childCategories.map((c) => (
                    <option key={c.categoryId} value={c.categoryId}>
                      {c.name} ({c.permittedModes.join(' / ')})
                    </option>
                  ))}
                </select>
                {errors.categoryId && <span className="hm-error-text">{errors.categoryId}</span>}
              </div>

              <div className="hm-field">
                <label htmlFor="tsk-title">Task Title</label>
                <input
                  id="tsk-title"
                  className="hm-input"
                  type="text"
                  placeholder="e.g., Clean and organize a spreadsheet containing business records"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
                {errors.title && <span className="hm-error-text">{errors.title}</span>}
              </div>

              <div className="hm-field">
                <label htmlFor="tsk-desc">Requirement Details</label>
                <textarea
                  id="tsk-desc"
                  className="hm-textarea"
                  placeholder="Include scope, deliverables, tools, or site details..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
                {errors.description && <span className="hm-error-text">{errors.description}</span>}
              </div>

              <div className="hm-grid-2">
                <div className="hm-field">
                  <label htmlFor="tsk-mode">Work Mode</label>
                  <select
                    id="tsk-mode"
                    className="hm-select"
                    value={workMode}
                    onChange={(e) => setWorkMode(e.target.value as 'REMOTE' | 'PHYSICAL')}
                  >
                    {(activeCategory?.permittedModes || ['REMOTE', 'PHYSICAL']).map((m) => (
                      <option key={m} value={m}>
                        {m === 'REMOTE' ? 'Remote / Digital (All India)' : 'Local Physical'}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="hm-field">
                  <label htmlFor="tsk-type">Task Type</label>
                  <select
                    id="tsk-type"
                    className="hm-select"
                    value={taskType}
                    onChange={(e) => setTaskType(e.target.value as TaskType)}
                  >
                    <option value="ONE_TIME">One-Time</option>
                    <option value="IMMEDIATE">Immediate</option>
                    <option value="SCHEDULED">Scheduled</option>
                    <option value="RECURRING">Recurring</option>
                    <option value="MULTI_WORKER">Multi-Worker</option>
                  </select>
                </div>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              {workMode === 'PHYSICAL' && (
                <div className="hm-grid-2">
                  <div className="hm-field">
                    <label htmlFor="tsk-city">City (Active Physical Zones)</label>
                    <select
                      id="tsk-city"
                      className="hm-select"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                    >
                      {physicalZones.map((z) => (
                        <option key={z.zoneId} value={z.cityName}>
                          {z.cityName} ({z.launchPhase})
                        </option>
                      ))}
                    </select>
                    {errors.city && <span className="hm-error-text">{errors.city}</span>}
                  </div>
                  <div className="hm-field">
                    <label htmlFor="tsk-loc">Locality / Area</label>
                    <input
                      id="tsk-loc"
                      className="hm-input"
                      type="text"
                      placeholder="e.g., Salt Lake, Gariahat"
                      value={locality}
                      onChange={(e) => setLocality(e.target.value)}
                    />
                  </div>
                </div>
              )}

              <div className="hm-grid-2">
                <div className="hm-field">
                  <label htmlFor="tsk-min">Min Budget (INR)</label>
                  <input
                    id="tsk-min"
                    className="hm-input"
                    type="number"
                    min={0}
                    value={budgetMinInr}
                    onChange={(e) => setBudgetMinInr(Number(e.target.value) || 0)}
                  />
                </div>
                <div className="hm-field">
                  <label htmlFor="tsk-max">Max Budget (INR)</label>
                  <input
                    id="tsk-max"
                    className="hm-input"
                    type="number"
                    min={1}
                    value={budgetMaxInr}
                    onChange={(e) => setBudgetMaxInr(Number(e.target.value) || 0)}
                  />
                  {errors.budgetMaxInr && <span className="hm-error-text">{errors.budgetMaxInr}</span>}
                </div>
              </div>

              <div className="hm-grid-2">
                <div className="hm-field">
                  <label htmlFor="tsk-workers">Workers Needed</label>
                  <input
                    id="tsk-workers"
                    className="hm-input"
                    type="number"
                    min={1}
                    max={100}
                    value={workerCount}
                    onChange={(e) => setWorkerCount(Math.max(1, Number(e.target.value) || 1))}
                  />
                </div>
                <div className="hm-field">
                  <label htmlFor="tsk-hours">Estimated Hours</label>
                  <input
                    id="tsk-hours"
                    className="hm-input"
                    type="number"
                    min={1}
                    value={estimatedDurationHours}
                    onChange={(e) => setEstimatedDurationHours(Math.max(1, Number(e.target.value) || 1))}
                  />
                </div>
              </div>

              <div className="hm-grid-2">
                <div className="hm-field">
                  <label htmlFor="tsk-start">Start Date</label>
                  <input
                    id="tsk-start"
                    className="hm-input"
                    type="date"
                    value={startDateLocal}
                    onChange={(e) => setStartDateLocal(e.target.value)}
                  />
                </div>
                <div className="hm-field">
                  <label htmlFor="tsk-end">Target Deadline</label>
                  <input
                    id="tsk-end"
                    className="hm-input"
                    type="date"
                    value={deadlineLocal}
                    onChange={(e) => setDeadlineLocal(e.target.value)}
                  />
                </div>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div className="hm-field">
                <label htmlFor="tsk-tier">Minimum Verification Level</label>
                <select
                  id="tsk-tier"
                  className="hm-select"
                  value={requiredTier}
                  onChange={(e) => setRequiredTier(e.target.value as VerificationTier)}
                >
                  <option value="BASIC">Basic (Email OTP Verified)</option>
                  <option value="IDENTITY">Identity Checked</option>
                  <option value="PROFESSIONAL">Professional Credential Checked</option>
                </select>
              </div>

              <div className="hm-field">
                <label htmlFor="tsk-files">Optional Reference Attachment</label>
                <input
                  id="tsk-files"
                  className="hm-input"
                  type="file"
                  multiple
                  onChange={(e) => {
                    const files = Array.from(e.target.files || []).map((f) => f.name);
                    setAttachmentNames(files);
                  }}
                />
                {attachmentNames.length > 0 && (
                  <span style={{ fontSize: '0.8rem', color: 'var(--hm-text-soft)' }}>
                    Attached: {attachmentNames.join(', ')}
                  </span>
                )}
              </div>

              <div className="hm-card-sand" style={{ padding: '14px', marginBottom: '14px', fontSize: '0.88rem' }}>
                <div style={{ fontWeight: 700, marginBottom: '4px' }}>{title}</div>
                <div>Category: {activeCategory?.name} · {workMode} · {taskType}</div>
                <div>
                  Budget: {formatInr(budgetMinInr)} – {formatInr(budgetMaxInr)} · {workerCount}{' '}
                  {workerCount === 1 ? 'worker' : 'workers'}
                </div>
              </div>
            </>
          )}

          {errors.form && <p className="hm-error-text">{errors.form}</p>}

          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '10px', marginTop: '14px' }}>
            <button
              type="button"
              className="hm-btn hm-btn-secondary"
              onClick={step === 1 ? handleClose : () => setStep(step === 3 ? 2 : 1)}
            >
              {step === 1 ? 'Cancel' : 'Back'}
            </button>

            {step < 3 ? (
              <button type="button" className="hm-btn hm-btn-primary" onClick={handleNextStep}>
                Continue
              </button>
            ) : (
              <button type="submit" className="hm-btn hm-btn-primary" disabled={submitting}>
                {submitting ? 'Publishing...' : 'Publish Task'}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
