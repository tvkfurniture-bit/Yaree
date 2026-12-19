import React, { useState } from 'react';
import { BookingStatusBadge, DemoBadge, VerificationBadge } from '../../components/Badges';
import { IconPlus } from '../../components/Icons';
import { getCategoryName, getParentCategories } from '../../services/marketplaceService';
import { useAppStore } from '../../stores/appStore';
import type { AdminRoute } from '../../types/domain';
import { formatInr, formatIstDate } from '../../utils/formatters';

export const AdminPages: React.FC<{ route: AdminRoute }> = ({ route }) => {
  const {
    effectiveMode,
    categories,
    workers,
    services,
    tasks,
    bookings,
    settlements,
    disputes,
    cityZones,
    commissionRules,
    featureFlags,
    adminUpsertCategory,
    adminToggleCityZone,
    adminToggleFeatureFlag,
    adminUpdateCommissionPct,
    showToast,
  } = useAppStore();

  // Dynamic Category Form State
  const [catName, setCatName] = useState('');
  const [catParentId, setCatParentId] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catMode, setCatMode] = useState<'REMOTE' | 'PHYSICAL' | 'BOTH'>('REMOTE');
  const [catRisk, setCatRisk] = useState<'LOW' | 'MEDIUM' | 'HIGH'>('LOW');
  const [catAttrLabel, setCatAttrLabel] = useState('');

  const parentCategories = getParentCategories(categories);

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    const permittedModes: ('REMOTE' | 'PHYSICAL')[] =
      catMode === 'BOTH' ? ['REMOTE', 'PHYSICAL'] : [catMode];
    const attrs = catAttrLabel.trim()
      ? [
          {
            attributeId: `ATTR_${Date.now()}`,
            key: catAttrLabel.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_'),
            label: catAttrLabel.trim(),
            fieldType: 'TEXT' as const,
            options: [],
            required: false,
            sortOrder: 1,
          },
        ]
      : [];

    await adminUpsertCategory({
      parentId: catParentId,
      name: catName.trim(),
      description: catDesc.trim() || `${catName.trim()} services on HIREME`,
      iconName: 'tag',
      coverImageUrl: './images/category-placeholder.svg',
      permittedModes,
      riskClassification: catRisk,
      minAge: 18,
      mandatoryCredentialTypes: catMode === 'REMOTE' ? ['EMAIL'] : ['IDENTITY'],
      allowedCities: catMode === 'REMOTE' ? ['ALL_INDIA'] : ['Kolkata'],
      searchKeywords: catName.trim().toLowerCase(),
      sortOrder: categories.length + 1,
      active: true,
      attributes: attrs,
    });
    setCatName('');
    setCatDesc('');
    setCatAttrLabel('');
  };

  const totalGmv = bookings.reduce((s, b) => s + b.agreedAmountInr, 0);
  const totalCommission = bookings.reduce((s, b) => s + b.commissionInr, 0);

  return (
    <div style={{ display: 'grid', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <h1 style={{ margin: 0 }}>Admin · {route.replace('admin-', '').toUpperCase()}</h1>
            {effectiveMode === 'demo' && <DemoBadge label="Demo Console" />}
          </div>
          <p style={{ margin: '4px 0 0', fontSize: '0.88rem' }}>
            Marketplace governance, dynamic category taxonomy, and audit-backed configuration.
          </p>
        </div>
      </div>

      {route === 'admin-overview' && (
        <>
          <div className="hm-kpi-grid">
            <div className="hm-card">
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--hm-text-soft)' }}>PUBLIC WORKERS</div>
              <div style={{ fontSize: '1.65rem', fontWeight: 800 }}>{workers.length}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--hm-text-muted)' }}>
                Available now: {workers.filter((w) => w.globalAvailable).length}
              </div>
            </div>
            <div className="hm-card">
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--hm-text-soft)' }}>SERVICES &amp; TASKS</div>
              <div style={{ fontSize: '1.65rem', fontWeight: 800 }}>{services.length} / {tasks.length}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--hm-text-muted)' }}>Active services / Open tasks</div>
            </div>
            <div className="hm-card">
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--hm-text-soft)' }}>GMV vs COMMISSION</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--hm-primary-dark)' }}>
                {formatInr(totalGmv)}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--hm-text-muted)' }}>
                Platform commission: {formatInr(totalCommission)}
              </div>
            </div>
            <div className="hm-card">
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--hm-text-soft)' }}>OPEN DISPUTES</div>
              <div style={{ fontSize: '1.65rem', fontWeight: 800 }}>{disputes.length}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--hm-text-muted)' }}>
                Median time to first earning tracked live in backend
              </div>
            </div>
          </div>

          <div className="hm-card">
            <h3>Active Geographic Operating Zones</h3>
            <div className="hm-grid-4">
              {cityZones.map((z) => (
                <div key={z.zoneId} className="hm-card-sand" style={{ padding: '12px' }}>
                  <strong>{z.cityName}</strong>
                  <div style={{ fontSize: '0.8rem', color: 'var(--hm-text-muted)' }}>Phase: {z.launchPhase}</div>
                  <div style={{ fontSize: '0.8rem', marginTop: '4px' }}>
                    Digital: {z.digitalEnabled ? 'ON' : 'OFF'} · Physical: {z.physicalEnabled ? 'ON' : 'OFF'}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {route === 'admin-categories' && (
        <>
          <form className="hm-card" onSubmit={handleCreateCategory}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <IconPlus size={18} /> Add Dynamic Category (Zero Frontend Code Change)
            </h3>
            <div className="hm-grid-3">
              <div className="hm-field">
                <label htmlFor="ac-name">Category Name</label>
                <input id="ac-name" className="hm-input" placeholder="e.g., Online Tutoring" value={catName} onChange={(e) => setCatName(e.target.value)} required />
              </div>
              <div className="hm-field">
                <label htmlFor="ac-parent">Parent Group</label>
                <select id="ac-parent" className="hm-select" value={catParentId} onChange={(e) => setCatParentId(e.target.value)}>
                  <option value="">Top-Level Parent Category</option>
                  {parentCategories.map((p) => (
                    <option key={p.categoryId} value={p.categoryId}>{p.name}</option>
                  ))}
                </select>
              </div>
              <div className="hm-field">
                <label htmlFor="ac-mode">Permitted Modes</label>
                <select id="ac-mode" className="hm-select" value={catMode} onChange={(e) => setCatMode(e.target.value as 'REMOTE' | 'PHYSICAL' | 'BOTH')}>
                  <option value="REMOTE">Remote Only</option>
                  <option value="PHYSICAL">Physical Only</option>
                  <option value="BOTH">Both Remote &amp; Physical</option>
                </select>
              </div>
            </div>

            <div className="hm-grid-3">
              <div className="hm-field">
                <label htmlFor="ac-desc">Description</label>
                <input id="ac-desc" className="hm-input" value={catDesc} onChange={(e) => setCatDesc(e.target.value)} />
              </div>
              <div className="hm-field">
                <label htmlFor="ac-risk">Risk Classification</label>
                <select id="ac-risk" className="hm-select" value={catRisk} onChange={(e) => setCatRisk(e.target.value as 'LOW' | 'MEDIUM' | 'HIGH')}>
                  <option value="LOW">LOW</option>
                  <option value="MEDIUM">MEDIUM</option>
                  <option value="HIGH">HIGH</option>
                </select>
              </div>
              <div className="hm-field">
                <label htmlFor="ac-attr">Optional Custom Attribute Label</label>
                <input id="ac-attr" className="hm-input" placeholder="e.g., Subject / Board" value={catAttrLabel} onChange={(e) => setCatAttrLabel(e.target.value)} />
              </div>
            </div>

            <button type="submit" className="hm-btn hm-btn-primary">Save Dynamic Category</button>
          </form>

          <div className="hm-table-wrap">
            <table className="hm-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Parent</th>
                  <th>Modes</th>
                  <th>Risk</th>
                  <th>Custom Attributes</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((c) => (
                  <tr key={c.categoryId}>
                    <td><strong>{c.name}</strong></td>
                    <td>{c.parentId ? getCategoryName(categories, c.parentId) : 'Root'}</td>
                    <td>{c.permittedModes.join(', ')}</td>
                    <td>{c.riskClassification}</td>
                    <td>{c.attributes.map((a) => a.label).join(', ') || 'None'}</td>
                    <td><span className={`hm-badge ${c.active ? 'hm-badge-success' : 'hm-badge-neutral'}`}>{c.active ? 'Active' : 'Inactive'}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {route === 'admin-users' && (
        <div className="hm-table-wrap">
          <table className="hm-table">
            <thead>
              <tr>
                <th>Worker / User</th>
                <th>City</th>
                <th>Verification</th>
                <th>Completed</th>
                <th>Rating</th>
              </tr>
            </thead>
            <tbody>
              {workers.map((w) => (
                <tr key={w.userId}>
                  <td><strong>{w.displayName}</strong></td>
                  <td>{w.city}</td>
                  <td><VerificationBadge tier={w.verificationTier} /></td>
                  <td>{w.completedBookingsCount}</td>
                  <td>{w.ratingAvg.toFixed(1)} ({w.ratingCount})</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {route === 'admin-services' && (
        <div className="hm-table-wrap">
          <table className="hm-table">
            <thead>
              <tr>
                <th>Service</th>
                <th>Category</th>
                <th>Mode</th>
                <th>Pricing</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {services.map((s) => (
                <tr key={s.serviceId}>
                  <td><strong>{s.title}</strong></td>
                  <td>{getCategoryName(categories, s.categoryId)}</td>
                  <td>{s.serviceMode}</td>
                  <td>{formatInr(s.priceInr)} ({s.pricingModel})</td>
                  <td><span className="hm-badge hm-badge-success">{s.moderationStatus}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {route === 'admin-tasks' && (
        <div className="hm-table-wrap">
          <table className="hm-table">
            <thead>
              <tr>
                <th>Task Title</th>
                <th>Category</th>
                <th>Mode / City</th>
                <th>Budget</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((t) => (
                <tr key={t.taskId}>
                  <td><strong>{t.title}</strong></td>
                  <td>{getCategoryName(categories, t.categoryId)}</td>
                  <td>{t.workMode} · {t.city}</td>
                  <td>{formatInr(t.budgetMinInr)} – {formatInr(t.budgetMaxInr)}</td>
                  <td><span className="hm-badge hm-badge-brand">{t.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {(route === 'admin-bookings' || route === 'admin-transactions') && (
        <div className="hm-table-wrap">
          <table className="hm-table">
            <thead>
              <tr>
                <th>Booking ID</th>
                <th>Title</th>
                <th>GMV</th>
                <th>Commission</th>
                <th>Worker Net</th>
                <th>Payment</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.bookingId}>
                  <td>{b.bookingId}</td>
                  <td>{b.title}</td>
                  <td><strong>{formatInr(b.agreedAmountInr)}</strong></td>
                  <td>{formatInr(b.commissionInr)} ({b.commissionPct}%)</td>
                  <td>{formatInr(b.workerNetInr)}</td>
                  <td><span className="hm-badge hm-badge-neutral">{b.paymentState}</span></td>
                  <td><BookingStatusBadge status={b.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {route === 'admin-settlements' && (
        <div className="hm-table-wrap">
          <table className="hm-table">
            <thead>
              <tr>
                <th>Settlement ID</th>
                <th>Booking</th>
                <th>Gross</th>
                <th>Commission</th>
                <th>Net Payable</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {settlements.map((s) => (
                <tr key={s.settlementId}>
                  <td>{s.settlementId}</td>
                  <td>{s.bookingId}</td>
                  <td>{formatInr(s.grossInr)}</td>
                  <td>{formatInr(s.commissionInr)}</td>
                  <td><strong>{formatInr(s.netPayableInr)}</strong></td>
                  <td><span className="hm-badge hm-badge-brand">{s.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {route === 'admin-verification' && (
        <div className="hm-card">
          <h3>Verification Review Queue</h3>
          <p style={{ fontSize: '0.88rem' }}>
            Private identity and credential documents are stored exclusively in Drive <code>PRIVATE/</code> and reviewed by Verification Managers.
          </p>
          <div style={{ display: 'grid', gap: '10px' }}>
            {workers.map((w) => (
              <div key={w.userId} className="hm-card-sand" style={{ padding: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                <div>
                  <strong>{w.displayName}</strong> · {w.city}
                  <div style={{ fontSize: '0.8rem', color: 'var(--hm-text-muted)' }}>
                    {w.verifiedChecks.join(' · ')}
                  </div>
                </div>
                <VerificationBadge tier={w.verificationTier} />
              </div>
            ))}
          </div>
        </div>
      )}

      {(route === 'admin-disputes' || route === 'admin-reports') && (
        <div className="hm-card">
          <h3>{route === 'admin-disputes' ? 'Active Disputes Queue' : 'Safety & Moderation Reports'}</h3>
          {disputes.map((d) => (
            <div key={d.disputeId} className="hm-card-sand" style={{ padding: '14px', marginBottom: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
                <strong>{d.disputeId} · Booking {d.bookingId} ({d.reasonCode})</strong>
                <span className="hm-badge hm-badge-warning">{d.status}</span>
              </div>
              <p style={{ margin: '6px 0', fontSize: '0.88rem' }}>{d.description}</p>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--hm-text-soft)' }}>Opened {formatIstDate(d.createdAt)}</span>
                <button
                  type="button"
                  className="hm-btn hm-btn-outline hm-btn-sm"
                  onClick={() => showToast('In live mode, support/finance resolves disputes via api.v1.disputes.adminResolve.', 'info')}
                >
                  Review Resolution Options
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {route === 'admin-configuration' && (
        <div style={{ display: 'grid', gap: '18px' }}>
          <div className="hm-card">
            <h3>Geographic Physical City Activation</h3>
            <div className="hm-grid-2">
              {cityZones
                .filter((z) => z.cityName !== 'ALL_INDIA')
                .map((z) => (
                  <div key={z.zoneId} className="hm-card-sand" style={{ padding: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <strong>{z.cityName}</strong> ({z.stateName})
                      <div style={{ fontSize: '0.8rem', color: 'var(--hm-text-muted)' }}>Phase: {z.launchPhase}</div>
                    </div>
                    <button
                      type="button"
                      className={`hm-btn hm-btn-sm ${z.physicalEnabled ? 'hm-btn-primary' : 'hm-btn-outline'}`}
                      onClick={() => void adminToggleCityZone(z.cityName, !z.physicalEnabled)}
                    >
                      Physical: {z.physicalEnabled ? 'ON' : 'OFF'}
                    </button>
                  </div>
                ))}
            </div>
          </div>

          <div className="hm-card">
            <h3>Commission Rules</h3>
            <div className="hm-grid-3">
              {commissionRules.map((rule) => (
                <div key={rule.ruleId} className="hm-card-sand" style={{ padding: '12px' }}>
                  <strong>{rule.engineType} Engine</strong>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '8px' }}>
                    <input
                      aria-label={`${rule.engineType} commission %`}
                      className="hm-input"
                      type="number"
                      min={0}
                      max={35}
                      value={rule.commissionPct}
                      onChange={(e) =>
                        void adminUpdateCommissionPct(
                          rule.engineType,
                          Math.max(0, Math.min(35, Number(e.target.value) || 0))
                        )
                      }
                    />
                    <span>%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="hm-card">
            <h3>Runtime Feature Flags</h3>
            <div className="hm-grid-2">
              {featureFlags.map((flag) => (
                <div key={flag.flagKey} className="hm-card-sand" style={{ padding: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
                  <code style={{ fontSize: '0.84rem' }}>{flag.flagKey}</code>
                  <button
                    type="button"
                    className={`hm-btn hm-btn-sm ${flag.enabled ? 'hm-btn-primary' : 'hm-btn-outline'}`}
                    onClick={() => void adminToggleFeatureFlag(flag.flagKey, !flag.enabled)}
                  >
                    {flag.enabled ? 'Enabled' : 'Disabled'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
