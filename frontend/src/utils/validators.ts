import type { CreateTaskPayload } from '../types/api';
import type { AvailabilitySlot } from '../types/domain';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const IN_PHONE_REGEX = /^(?:\+91|91|0)?([6-9]\d{9})$/;
const OTP_REGEX = /^\d{6}$/;
const DATE_ISO_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const TIME_HHMM_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;
const BLOCKED_POLICY_TERMS = ['illegal', 'escort', 'gambling', 'weapon', 'fake review'];

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function normalizeEmail(email: string): string {
  return String(email || '').trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(normalizeEmail(email));
}

export function normalizeIndianPhone(phone: string): string {
  const cleaned = String(phone || '').replace(/[\s()-]/g, '');
  const match = cleaned.match(IN_PHONE_REGEX);
  return match ? `+91${match[1]}` : '';
}

export function isValidIndianPhone(phone: string): boolean {
  return normalizeIndianPhone(phone) !== '';
}

export function isValidSixDigitOtp(code: string): boolean {
  return OTP_REGEX.test(String(code || '').trim());
}

export function containsBlockedPolicyTerm(text: string): string | null {
  const lower = String(text || '').toLowerCase();
  for (const term of BLOCKED_POLICY_TERMS) {
    if (lower.includes(term)) {
      return term;
    }
  }
  return null;
}

export function validateOnboardingInput(input: {
  fullName: string;
  city: string;
  ageConfirmed18Plus: boolean;
  dpdpConsentAccepted: boolean;
}): ValidationResult {
  const errors: Record<string, string> = {};
  if (!input.fullName || input.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name (minimum 2 characters).';
  }
  if (!input.city || input.city.trim().length < 2) {
    errors.city = 'Please enter or select your city.';
  }
  if (!input.ageConfirmed18Plus) {
    errors.ageConfirmed18Plus = 'You must confirm that you are 18 years or older.';
  }
  if (!input.dpdpConsentAccepted) {
    errors.dpdpConsentAccepted = 'Please accept the privacy notice and terms to continue.';
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateTaskPostInput(input: Partial<CreateTaskPayload>): ValidationResult {
  const errors: Record<string, string> = {};
  const title = String(input.title || '').trim();
  const description = String(input.description || '').trim();

  if (title.length < 5) {
    errors.title = 'Task title must be at least 5 characters.';
  }
  if (description.length < 20) {
    errors.description = 'Describe your requirement in at least 20 characters.';
  }
  const blocked = containsBlockedPolicyTerm(`${title} ${description}`);
  if (blocked) {
    errors.title = `Prohibited term detected ("${blocked}"). This category is not permitted on HIREME.`;
  }
  if (!input.categoryId) {
    errors.categoryId = 'Please select a category.';
  }
  if (input.workMode === 'PHYSICAL' && !String(input.city || '').trim()) {
    errors.city = 'City is required for local physical tasks.';
  }

  const minBudget = Number(input.budgetMinInr || 0);
  const maxBudget = Number(input.budgetMaxInr || 0);
  if (!Number.isFinite(maxBudget) || maxBudget <= 0) {
    errors.budgetMaxInr = 'Maximum budget must be greater than ₹0.';
  } else if (minBudget < 0 || minBudget > maxBudget) {
    errors.budgetMinInr = 'Minimum budget cannot exceed maximum budget.';
  }

  const workerCount = Number(input.workerCount || 1);
  if (!Number.isInteger(workerCount) || workerCount < 1 || workerCount > 100) {
    errors.workerCount = 'Worker count must be between 1 and 100.';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateServiceBookingInput(input: {
  quantity: number;
  workMode: 'REMOTE' | 'PHYSICAL';
  locationSummary: string;
  scheduledStartIso: string;
}): ValidationResult {
  const errors: Record<string, string> = {};
  if (!Number.isInteger(input.quantity) || input.quantity < 1 || input.quantity > 100) {
    errors.quantity = 'Quantity must be between 1 and 100.';
  }
  if (input.workMode === 'PHYSICAL' && String(input.locationSummary || '').trim().length < 3) {
    errors.locationSummary = 'Please enter a locality or landmark for physical service.';
  }
  if (!input.scheduledStartIso || Number.isNaN(Date.parse(input.scheduledStartIso))) {
    errors.scheduledStartIso = 'Please select a valid date and time.';
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

function hhmmToMinutes(hhmm: string): number {
  const match = String(hhmm || '').match(TIME_HHMM_REGEX);
  if (!match) return -1;
  return Number(match[1]) * 60 + Number(match[2]);
}

export function validateAvailabilitySlot(
  slot: { slotId?: string; dateIso: string; startTime: string; endTime: string },
  existingSlots: AvailabilitySlot[]
): ValidationResult {
  const errors: Record<string, string> = {};
  if (!DATE_ISO_REGEX.test(slot.dateIso)) {
    errors.dateIso = 'Select a valid date (YYYY-MM-DD).';
  }
  const startMins = hhmmToMinutes(slot.startTime);
  const endMins = hhmmToMinutes(slot.endTime);
  if (startMins < 0 || endMins < 0 || startMins >= endMins) {
    errors.endTime = 'End time must be later than start time.';
  } else {
    const overlap = existingSlots.find(
      (s) =>
        s.slotId !== slot.slotId &&
        s.dateIso === slot.dateIso &&
        s.slotStatus !== 'BLOCKED' &&
        startMins < hhmmToMinutes(s.endTime) &&
        hhmmToMinutes(s.startTime) < endMins
    );
    if (overlap) {
      errors.startTime = `Overlaps with existing ${overlap.startTime}–${overlap.endTime} slot.`;
    }
  }
  return { valid: Object.keys(errors).length === 0, errors };
}
