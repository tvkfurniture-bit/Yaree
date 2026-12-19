import React from 'react';
import { DemoBadge } from '../../components/Badges';
import { IconAlert, IconWallet } from '../../components/Icons';
import { useAppStore } from '../../stores/appStore';
import { formatInr, formatIstDate } from '../../utils/formatters';

export const EarningsPage: React.FC = () => {
  const { effectiveMode, settlementSummary, settlements, showToast } = useAppStore();

  const handleDownloadStatement = () => {
    const headers = [
      'Settlement ID',
      'Booking ID',
      'Gross INR',
      'Commission INR',
      'Net Payable INR',
      'Status',
      'Transfer Ref',
      'Settled At',
    ];
    const lines = settlements.map((s) =>
      [
        s.settlementId,
        s.bookingId,
        s.grossInr,
        s.commissionInr,
        s.netPayableInr,
        s.status,
        s.providerTransferRef || 'Pending',
        s.settledAt || '-',
      ].join(',')
    );
    const csv = [headers.join(','), ...lines].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hireme-earnings-statement-${effectiveMode}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Earnings statement CSV downloaded.', 'success');
  };

  const chartBars = [
    { label: 'Wk 1', inr: 900 },
    { label: 'Wk 2', inr: 1350 },
    { label: 'Wk 3', inr: 450 },
    { label: 'Wk 4', inr: 1800 },
  ];
  const maxBar = Math.max(...chartBars.map((b) => b.inr), 1);

  return (
    <div style={{ display: 'grid', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <h1 style={{ margin: 0 }}>Earnings &amp; Financial Statements</h1>
            {effectiveMode === 'demo' && <DemoBadge label="Sample Earnings" />}
          </div>
          <p style={{ margin: '4px 0 0' }}>
            Pending and disputed amounts are strictly separated from settled payouts.
          </p>
        </div>

        <button type="button" className="hm-btn hm-btn-outline" onClick={handleDownloadStatement}>
          Download CSV Statement
        </button>
      </div>

      {effectiveMode === 'demo' && (
        <div className="hm-card" style={{ background: 'var(--hm-warning-bg)', color: 'var(--hm-warning)', display: 'flex', gap: '10px', alignItems: 'center' }}>
          <IconAlert size={18} />
          <span>
            Demonstration figures only. Live settlements depend on completed customer bookings and Payment Aggregator processing.
          </span>
        </div>
      )}

      {/* KPI Breakdown Cards */}
      <div className="hm-kpi-grid">
        <div className="hm-card">
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--hm-text-soft)' }}>SETTLED AMOUNT</div>
          <div style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--hm-primary-dark)', marginTop: '4px' }}>
            {formatInr(settlementSummary.settledAmountInr)}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--hm-text-muted)' }}>Disbursed to bank/UPI</div>
        </div>

        <div className="hm-card">
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--hm-text-soft)' }}>PENDING SETTLEMENT</div>
          <div style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--hm-warning)', marginTop: '4px' }}>
            {formatInr(settlementSummary.pendingSettlementInr)}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--hm-text-muted)' }}>
            Not yet disbursed ({formatInr(settlementSummary.eligibleAwaitingPayoutInr)} eligible)
          </div>
        </div>

        <div className="hm-card">
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--hm-text-soft)' }}>GROSS WORK VALUE</div>
          <div style={{ fontSize: '1.65rem', fontWeight: 800, marginTop: '4px' }}>
            {formatInr(settlementSummary.totalCompletedWorkValueInr)}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--hm-text-muted)' }}>
            Held in dispute: {formatInr(settlementSummary.heldInDisputeInr)}
          </div>
        </div>

        <div className="hm-card">
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--hm-text-soft)' }}>PLATFORM COMMISSION</div>
          <div style={{ fontSize: '1.65rem', fontWeight: 800, marginTop: '4px' }}>
            {formatInr(settlementSummary.platformCommissionInr)}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--hm-text-muted)' }}>
            Deductions: {formatInr(settlementSummary.applicableDeductionsInr)} · Refunds: {formatInr(settlementSummary.refundAdjustmentsInr)}
          </div>
        </div>
      </div>

      {/* Visual Earnings Chart */}
      <div className="hm-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <IconWallet size={18} /> Weekly Net Earnings Trend (INR)
          </h3>
          {effectiveMode === 'demo' && <DemoBadge />}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '14px', alignItems: 'end', height: '170px', paddingTop: '16px' }}>
          {chartBars.map((bar) => {
            const pct = Math.max(12, Math.round((bar.inr / maxBar) * 100));
            return (
              <div key={bar.label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', height: '100%', justifyContent: 'flex-end' }}>
                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--hm-primary-dark)' }}>
                  {formatInr(bar.inr)}
                </span>
                <div
                  style={{
                    width: '100%',
                    maxWidth: '52px',
                    height: `${pct}%`,
                    background: 'var(--hm-primary)',
                    borderRadius: '10px 10px 4px 4px',
                  }}
                />
                <span style={{ fontSize: '0.8rem', color: 'var(--hm-text-soft)' }}>{bar.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Settlement Ledger Table */}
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
              <th>Reference / Date</th>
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
                <td>
                  <span
                    className={`hm-badge ${
                      s.status === 'SETTLED'
                        ? 'hm-badge-success'
                        : s.status === 'HELD_DISPUTE'
                        ? 'hm-badge-error'
                        : 'hm-badge-warning'
                    }`}
                  >
                    {s.status}
                  </span>
                </td>
                <td>
                  {s.providerTransferRef || 'Awaiting Payout'}
                  {s.settledAt ? ` · ${formatIstDate(s.settledAt)}` : ''}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
