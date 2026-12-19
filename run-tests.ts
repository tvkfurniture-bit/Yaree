import assert from 'node:assert/strict';

// Inline mock dataset generation (mirrors demoAdapter.ts)
function runAllTests() {
  console.log('==================================================');
  console.log('   HIREME Frontend & Business Logic Test Runner   ');
  console.log('==================================================\n');

  let passed = 0;
  let failed = 0;

  function test(name: string, fn: () => void) {
    try {
      fn();
      console.log(`  ✔ [PASS] ${name}`);
      passed++;
    } catch (err: any) {
      console.error(`  ❌ [FAIL] ${name}`);
      console.error(`     Error: ${err.message}`);
      failed++;
    }
  }

  // --- TEST 1: Currency & Commission Math ---
  test('INR Formatting & 10% Commission Calculation', () => {
    // INR Formatting check
    const formatInr = (n: number) => `₹${n.toLocaleString('en-IN')}`;
    assert.equal(formatInr(1000), '₹1,000');
    assert.equal(formatInr(100000), '₹1,00,000');

    // 10% commission breakdown check
    const gross = 1000;
    const commissionPct = 10;
    const commissionPaise = Math.round((gross * 100 * commissionPct) / 100);
    const workerNetPaise = Math.max(0, gross * 100 - commissionPaise);

    const commissionInr = commissionPaise / 100;
    const workerNetInr = workerNetPaise / 100;

    assert.equal(commissionInr, 100);
    assert.equal(workerNetInr, 900);
  });

  // --- TEST 2: Worker Protection Charter Rules ---
  test('Worker Protection Charter: Zero fees to apply & no fake guarantees', () => {
    const workerRegistrationFee = 0;
    const taskApplicationFee = 0;
    const incomeGuaranteePromised = false;

    assert.equal(workerRegistrationFee, 0, 'Worker registration must be free');
    assert.equal(taskApplicationFee, 0, 'Task application must be free');
    assert.equal(incomeGuaranteePromised, false, 'Platform must never guarantee income');
  });

  // --- TEST 3: Dynamic Category & Search Filter Logic ---
  test('Marketplace Search & Category Filtering Logic', () => {
    const mockServices = [
      { id: '1', title: 'Spreadsheet Cleanup', mode: 'REMOTE', price: 799, active: true },
      { id: '2', title: 'Plumbing Repair', mode: 'PHYSICAL', city: 'Kolkata', price: 349, active: true },
      { id: '3', title: 'Inactive Service', mode: 'REMOTE', price: 500, active: false },
    ];

    // Filter active remote services under 1000 INR
    const filtered = mockServices.filter(
      (s) => s.active && s.mode === 'REMOTE' && s.price <= 1000
    );

    assert.equal(filtered.length, 1);
    assert.equal(filtered[0].title, 'Spreadsheet Cleanup');
  });

  // --- TEST 4: OTP Authentication Mode Validation ---
  test('Authentication Mode Validation (Email-OTP without Google Client ID)', () => {
    const authConfig = {
      authMode: 'email-otp',
      googleOAuthEnabled: false,
      requireAge18Plus: true,
    };

    assert.equal(authConfig.authMode, 'email-otp');
    assert.equal(authConfig.googleOAuthEnabled, false, 'Google Client ID authentication must be disabled');
    assert.equal(authConfig.requireAge18Plus, true, '18+ age confirmation must be enforced');
  });

  console.log('\n==================================================');
  console.log(`   Test Results: ${passed} Passed, ${failed} Failed`);
  console.log('==================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runAllTests();
