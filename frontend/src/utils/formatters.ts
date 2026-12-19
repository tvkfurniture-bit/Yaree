import type { BookingStatus, PricingModel, VerificationTier } from '../types/domain';

const inrWholeFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const inrExactFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatInr(amountInr: number): string {
  const safe = Number.isFinite(amountInr) ? amountInr : 0;
  return Number.isInteger(safe) ? inrWholeFormatter.format(safe) : inrExactFormatter.format(safe);
}

export function formatIstDateTime(isoString: string): string {
  if (!isoString) return 'Not scheduled';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return (
    new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(date) + ' IST'
  );
}

export function formatIstDate(isoString: string): string {
  if (!isoString) return 'Flexible';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatPricingModel(model: PricingModel, unit?: string): string {
  switch (model) {
    case 'FIXED':
      return 'Fixed price';
    case 'HOURLY':
      return unit ? `Per ${unit}` : 'Per hour';
    case 'DAILY':
      return 'Per day';
    case 'PER_TASK':
      return 'Per task';
    case 'PER_UNIT':
      return unit ? `Per ${unit}` : 'Per unit';
    case 'CUSTOM_QUOTE':
      return 'Custom quotation';
    case 'PACKAGE':
      return 'Package';
    default:
      return 'Standard';
  }
}

export function formatVerificationTier(tier: VerificationTier): {
  shortLabel: string;
  explanation: string;
  tone: 'neutral' | 'brand' | 'success' | 'info';
} {
  switch (tier) {
    case 'BASIC':
      return {
        shortLabel: 'Basic · OTP Verified',
        explanation: 'Email verified via server OTP. Identity documents not yet reviewed.',
        tone: 'neutral',
      };
    case 'IDENTITY':
      return {
        shortLabel: 'Identity Reviewed',
        explanation: 'Email verified and identity credential reviewed by HIREME.',
        tone: 'brand',
      };
    case 'PROFESSIONAL':
      return {
        shortLabel: 'Professional Checked',
        explanation: 'Identity and relevant professional credentials reviewed by HIREME.',
        tone: 'success',
      };
    case 'ENHANCED':
      return {
        shortLabel: 'Enhanced Screening',
        explanation: 'Identity, professional credentials, and enhanced risk screening completed.',
        tone: 'success',
      };
    case 'BUSINESS':
      return {
        shortLabel: 'Business Verified',
        explanation: 'Organization credentials reviewed by HIREME.',
        tone: 'info',
      };
    default:
      return {
        shortLabel: 'Unverified',
        explanation: 'No verification checks completed yet.',
        tone: 'neutral',
      };
  }
}

export function formatBookingStatus(status: BookingStatus): string {
  const labels: Record<BookingStatus, string> = {
    REQUEST_CREATED: 'Request Created',
    ACCEPTED: 'Accepted · Awaiting Payment',
    PAYMENT_CONFIRMED: 'Payment Confirmed',
    BOOKING_CONFIRMED: 'Confirmed',
    WORK_STARTED: 'Work In Progress',
    WORK_SUBMITTED: 'Submitted for Confirmation',
    CUSTOMER_CONFIRMED: 'Customer Confirmed',
    DISPUTE_WINDOW: 'Review Window',
    SETTLEMENT_ELIGIBLE: 'Settlement Eligible',
    CLOSED: 'Completed & Closed',
    CANCELLED: 'Cancelled',
    DISPUTED: 'Under Dispute',
  };
  return labels[status] || status;
}

export function previewCommissionBreakdown(grossInr: number, commissionPct = 10): {
  grossInr: number;
  commissionPct: number;
  commissionInr: number;
  workerNetInr: number;
} {
  const safeGrossPaise = Math.max(0, Math.round((Number.isFinite(grossInr) ? grossInr : 0) * 100));
  const commissionPaise = Math.round((safeGrossPaise * commissionPct) / 100);
  const netPaise = Math.max(0, safeGrossPaise - commissionPaise);
  return {
    grossInr: Number((safeGrossPaise / 100).toFixed(2)),
    commissionPct,
    commissionInr: Number((commissionPaise / 100).toFixed(2)),
    workerNetInr: Number((netPaise / 100).toFixed(2)),
  };
}

export function createClientId(prefix = 'ID'): string {
  const cleanPrefix = prefix.toUpperCase().replace(/[^A-Z0-9]/g, '') || 'ID';
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${cleanPrefix}_${crypto.randomUUID().replace(/-/g, '').slice(0, 14).toUpperCase()}`;
  }
  return `${cleanPrefix}_${Date.now().toString(36).toUpperCase()}_${Math.random()
    .toString(36)
    .slice(2, 8)
    .toUpperCase()}`;
}

export function slugifyText(input: string): string {
  return (
    input
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'worker'
  );
}
