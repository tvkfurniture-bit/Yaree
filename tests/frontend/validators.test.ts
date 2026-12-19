import assert from 'node:assert/strict';
import test from 'node:test';
import type { AvailabilitySlot } from '../../frontend/src/types/domain';
import {
  containsBlockedPolicyTerm,
  isValidEmail,
  isValidIndianPhone,
  isValidSixDigitOtp,
  normalizeEmail,
  normalizeIndianPhone,
  validateAvailabilitySlot,
  validateOnboardingInput,
  validateServiceBookingInput,
  validateTaskPostInput,
} from '../../frontend/src/utils/validators';

test('Email validation and normalization', () => {
  assert.equal(normalizeEmail('  Worker.Priya@Example.Com  '), 'worker.priya@example.com');
  assert.equal(isValidEmail('priya.sengupta@kolkata.edu.in'), true);
  assert.equal(isValidEmail('invalid-email'), false);
  assert.equal(isValidEmail(''), false);
});

test('Indian mobile phone normalization and validation', () => {
  assert.equal(isValidIndianPhone('9876543210'), true);
  assert.equal(normalizeIndianPhone('9876543210'), '+919876543210');
  assert.equal(normalizeIndianPhone('+91 98765-43210'), '+919876543210');
  assert.equal(isValidIndianPhone('1234567890'), false); // Must start with 6-9
  assert.equal(isValidIndianPhone(''), false);
});

test('6-digit OTP format validation', () => {
  assert.equal(isValidSixDigitOtp('123456'), true);
  assert.equal(isValidSixDigitOtp('000000'), true);
  assert.equal(isValidSixDigitOtp('12345'), false);
  assert.equal(isValidSixDigitOtp('1234567'), false);
  assert.equal(isValidSixDigitOtp('abc123'), false);
});

test('Blocked policy keyword detection (Worker Protection Charter)', () => {
  assert.equal(containsBlockedPolicyTerm('Clean house and wash car'), null);
  assert.equal(containsBlockedPolicyTerm('Need an escort for private party'), 'escort');
  assert.equal(containsBlockedPolicyTerm('Post fake reviews on map listings'), 'fake review');
  assert.equal(containsBlockedPolicyTerm('Illegal data scraping project'), 'illegal');
});

test('Onboarding 18+ and DPDP privacy validation', () => {
  const valid = validateOnboardingInput({
    fullName: 'Priya Sengupta',
    city: 'Kolkata',
    ageConfirmed18Plus: true,
    dpdpConsentAccepted: true,
  });
  assert.equal(valid.valid, true);
  assert.equal(Object.keys(valid.errors).length, 0);

  const under18 = validateOnboardingInput({
    fullName: 'Minor User',
    city: 'Kolkata',
    ageConfirmed18Plus: false,
    dpdpConsentAccepted: true,
  });
  assert.equal(under18.valid, false);
  assert.ok(under18.errors.ageConfirmed18Plus);

  const noConsent = validateOnboardingInput({
    fullName: 'Priya Sengupta',
    city: 'Kolkata',
    ageConfirmed18Plus: true,
    dpdpConsentAccepted: false,
  });
  assert.equal(noConsent.valid, false);
  assert.ok(noConsent.errors.dpdpConsentAccepted);
});

test('Task posting input validation', () => {
  const validTask = validateTaskPostInput({
    title: 'Clean business inventory spreadsheet',
    description: 'Need to deduplicate 950 supplier rows and normalize GSTINs.',
    categoryId: 'CAT_DIG_DATA',
    workMode: 'REMOTE',
    city: 'ALL_INDIA',
    budgetMinInr: 600,
    budgetMaxInr: 1200,
    workerCount: 1,
  });
  assert.equal(validTask.valid, true);

  const invalidBudget = validateTaskPostInput({
    title: 'Clean business inventory spreadsheet',
    description: 'Need to deduplicate 950 supplier rows and normalize GSTINs.',
    categoryId: 'CAT_DIG_DATA',
    workMode: 'REMOTE',
    city: 'ALL_INDIA',
    budgetMinInr: 1500,
    budgetMaxInr: 800, // min > max
    workerCount: 1,
  });
  assert.equal(invalidBudget.valid, false);
  assert.ok(invalidBudget.errors.budgetMinInr);

  const prohibitedTask = validateTaskPostInput({
    title: 'Write 50 fake reviews for shop',
    description: 'Need to boost my ratings on Google maps with fake positive reviews.',
    categoryId: 'CAT_DIG_DATA',
    workMode: 'REMOTE',
    city: 'ALL_INDIA',
    budgetMinInr: 500,
    budgetMaxInr: 1000,
    workerCount: 1,
  });
  assert.equal(prohibitedTask.valid, false);
  assert.ok(prohibitedTask.errors.title);
});

test('Service booking input validation', () => {
  const validRemote = validateServiceBookingInput({
    quantity: 1,
    workMode: 'REMOTE',
    locationSummary: 'Remote / Online',
    scheduledStartIso: '2026-12-18T10:00:00.000Z',
  });
  assert.equal(validRemote.valid, true);

  const invalidPhysical = validateServiceBookingInput({
    quantity: 1,
    workMode: 'PHYSICAL',
    locationSummary: '', // Missing required locality for physical work
    scheduledStartIso: '2026-12-18T10:00:00.000Z',
  });
  assert.equal(invalidPhysical.valid, false);
  assert.ok(invalidPhysical.errors.locationSummary);
});

test('Availability slot overlap detection', () => {
  const existing: AvailabilitySlot[] = [
    {
      slotId: 'SLT_1',
      dateIso: '2026-12-18',
      startTime: '10:00',
      endTime: '14:00',
      recurrenceRule: 'NONE',
      slotStatus: 'OPEN',
    },
  ];

  const overlapping = validateAvailabilitySlot(
    {
      dateIso: '2026-12-18',
      startTime: '12:00',
      endTime: '15:00',
    },
    existing
  );
  assert.equal(overlapping.valid, false);
  assert.ok(overlapping.errors.startTime);

  const nonOverlapping = validateAvailabilitySlot(
    {
      dateIso: '2026-12-18',
      startTime: '15:00',
      endTime: '18:00',
    },
    existing
  );
  assert.equal(nonOverlapping.valid, true);
});
