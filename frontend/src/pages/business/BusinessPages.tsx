import React, { useState } from 'react';
import { DemoBadge } from '../../components/Badges';
import { IconBriefcase, IconCheck, IconPlus, IconUsers } from '../../components/Icons';
import { getCategoryName } from '../../services/marketplaceService';
import { useAppStore } from '../../stores/appStore';
import { formatInr } from '../../utils/formatters';

export const BusinessSolutionsPage: React.FC = () => {
  const {
    effectiveMode,
    businessAccounts,
    businessRequirements,
    categories,
    setTaskPostModalOpen,
    navigate,
    showToast,
  } = useAppStore();

  const [orgNameInput, setOrgNameInput] = useState('');
  const [cityInput, setCityInput] = useState('Kolkata');

  const handleQuickCreateOrg = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orgNameInput.trim()) return;
    if (effectiveMode === 'live') {
      navigate('sign-in');
      return;
    }
    showToast(
      `Demo organization "${orgNameInput.trim()}" (${cityInput}) validated. Use Post a Task for multi-worker requirements.`,
      'info'
    );
    setOrgNameInput('');
  };

  return (
    <section className="hm-section">
      <div className="hm-container" style={{ display: 'grid', gap: '28px' }}>
        <div className="hm-card" style={{ padding: '28px', background: 'var(--hm-primary-soft)' }}>
          <span className="hm-badge hm-badge-info" style={{ marginBottom: '10px' }}>
            <IconBriefcase size={13} /> Engine 3 · Business Workforce Marketplace (P1)
          </span>
          <h1>Distributed Workforce Capacity for Indian Businesses</h1>
          <p style={{ maxWidth: '720px', color: 'var(--hm-text)' }}>
            Manage recurring shifts, bulk task headcount, authorized team coordinators, and
            consolidated billing statements on the same verified worker network.
          </p>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '12px' }}>
            <button
              type="button"
              className="hm-btn hm-btn-primary"
              onClick={() => setTaskPostModalOpen(true)}
            >
              <IconPlus size={16} /> Post Multi-Worker Requirement
            </button>
            <button
              type="button"
              className="hm-btn hm-btn-outline"
              onClick={() => navigate('find-professionals')}
            >
              Browse Talent Pool
            </button>
          </div>
        </div>

        {/* Core B2B Capabilities */}
        <div className="hm-grid-3">
          <div className="hm-card">
            <IconUsers size={22} />
            <h3 style={{ marginTop: '10px' }}>Multi-Member Org Access</h3>
            <p style={{ margin: 0, fontSize: '0.88rem' }}>
              Owners, managers, and coordinators access one organization workspace with individual OTP accounts—never shared passwords.
            </p>
          </div>
          <div className="hm-card">
            <IconBriefcase size={22} />
            <h3 style={{ marginTop: '10px' }}>Shifts &amp; Headcount</h3>
            <p style={{ margin: 0, fontSize: '0.88rem' }}>
              Specify worker count (1–100+), local store zones, shift windows, and recurring audit or event schedules.
            </p>
          </div>
          <div className="hm-card">
            <IconCheck size={22} />
            <h3 style={{ marginTop: '10px' }}>Attendance &amp; Statements</h3>
            <p style={{ margin: 0, fontSize: '0.88rem' }}>
              Track physical check-in/check-out records, completed deliverables, and GST-ready transaction summaries.
            </p>
          </div>
        </div>

        {/* Sample Organization Workspace & Requirements */}
        <div className="hm-grid-2">
          <div className="hm-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ margin: 0 }}>Organization Account Preview</h3>
              {effectiveMode === 'demo' && <DemoBadge />}
            </div>

            {businessAccounts.map((biz) => (
              <div key={biz.businessId} className="hm-card-sand" style={{ padding: '14px', marginBottom: '12px' }}>
                <div style={{ fontWeight: 700, fontSize: '1rem' }}>{biz.orgName}</div>
                <div style={{ fontSize: '0.82rem', color: 'var(--hm-text-muted)', marginBottom: '8px' }}>
                  {biz.city} · Plan: {biz.subscriptionPlan} · GSTIN: {biz.gstinMasked}
                </div>
                <div style={{ fontSize: '0.82rem', fontWeight: 600 }}>Authorized Team Members:</div>
                {biz.members.map((m) => (
                  <div key={m.memberId} style={{ fontSize: '0.82rem', color: 'var(--hm-text-muted)', marginTop: '4px' }}>
                    {m.name} ({m.orgRole}) — {m.status}
                  </div>
                ))}
              </div>
            ))}

            <form onSubmit={handleQuickCreateOrg} style={{ display: 'grid', gap: '10px', marginTop: '12px' }}>
              <div className="hm-grid-2">
                <input
                  className="hm-input"
                  placeholder="Organization name"
                  value={orgNameInput}
                  onChange={(e) => setOrgNameInput(e.target.value)}
                />
                <input
                  className="hm-input"
                  placeholder="City"
                  value={cityInput}
                  onChange={(e) => setCityInput(e.target.value)}
                />
              </div>
              <button type="submit" className="hm-btn hm-btn-outline hm-btn-sm">
                Register Organization Workspace
              </button>
            </form>
          </div>

          <div className="hm-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ margin: 0 }}>Active Shift Requirements</h3>
              {effectiveMode === 'demo' && <DemoBadge />}
            </div>

            {businessRequirements.map((req) => (
              <div key={req.requirementId} className="hm-card-sand" style={{ padding: '14px', marginBottom: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', marginBottom: '4px' }}>
                  <span className="hm-badge hm-badge-brand">{getCategoryName(categories, req.categoryId)}</span>
                  <span className="hm-badge hm-badge-success">{req.headcount} workers</span>
                </div>
                <div style={{ fontWeight: 700, marginTop: '6px' }}>{req.title}</div>
                <div style={{ fontSize: '0.84rem', color: 'var(--hm-text-muted)', marginTop: '4px' }}>
                  {req.city} · {req.shiftSummary}
                </div>
                <div style={{ fontWeight: 700, color: 'var(--hm-primary-dark)', marginTop: '6px' }}>
                  {formatInr(req.budgetPerWorkerInr)} / worker
                </div>
              </div>
            ))}

            <div style={{ fontSize: '0.8rem', color: 'var(--hm-text-soft)' }}>
              Proposed test B2B tiers (₹499–₹2,999/month) are subject to pilot customer validation.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
