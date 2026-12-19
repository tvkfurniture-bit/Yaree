import assert from 'node:assert/strict';
import test from 'node:test';
import { createDemoDataset } from '../../frontend/src/api/demoAdapter';
import {
  filterServices,
  filterTasks,
  filterWorkers,
  getChildCategories,
  getLocalizedStrings,
  getParentCategories,
  matchTasksForWorker,
} from '../../frontend/src/services/marketplaceService';
import {
  formatInr,
  formatPricingModel,
  formatVerificationTier,
  previewCommissionBreakdown,
  slugifyText,
} from '../../frontend/src/utils/formatters';

test('Frontend Demo Adapter: initializes complete mock marketplace dataset', () => {
  const data = createDemoDataset();

  assert.ok(Array.isArray(data.categories), 'categories must be an array');
  assert.ok(data.categories.length >= 10, 'must have at least 10 categories');

  assert.ok(Array.isArray(data.workers), 'workers must be an array');
  assert.ok(data.workers.length >= 4, 'must have sample workers');

  assert.ok(Array.isArray(data.services), 'services must be an array');
  assert.ok(data.services.length >= 4, 'must have sample services');

  assert.ok(Array.isArray(data.tasks), 'tasks must be an array');
  assert.ok(data.tasks.length >= 3, 'must have sample tasks');

  // Verify all demo items are explicitly flagged as demonstration data
  data.workers.forEach((w) => {
    assert.equal(w.isDemonstrationData, true, `Worker ${w.displayName} must be flagged as demo`);
  });
  data.services.forEach((s) => {
    assert.equal(s.isDemonstrationData, true, `Service ${s.title} must be flagged as demo`);
  });
  data.tasks.forEach((t) => {
    assert.equal(t.isDemonstrationData, true, `Task ${t.title} must be flagged as demo`);
  });
});

test('Frontend Marketplace Service: category taxonomy hierarchy', () => {
  const { categories } = createDemoDataset();

  const parents = getParentCategories(categories);
  const children = getChildCategories(categories);

  assert.equal(parents.length, 3, 'Must have exactly 3 top-level parent categories');
  assert.ok(children.length >= 7, 'Must have child subcategories');

  // Check parent categories have no parentId
  parents.forEach((p) => {
    assert.equal(p.parentId, '', 'Parent category must have empty parentId');
  });

  // Check child categories have a valid parentId
  children.forEach((c) => {
    assert.ok(c.parentId.length > 0, 'Child category must point to a parentId');
  });
});

test('Frontend Marketplace Service: filter services by keyword, mode, and max price', () => {
  const { categories, services } = createDemoDataset();

  // Test keyword search
  const sheetsResults = filterServices(services, categories, { keyword: 'spreadsheet' });
  assert.ok(sheetsResults.length >= 1, 'Should find spreadsheet services');
  assert.ok(sheetsResults[0].title.toLowerCase().includes('spreadsheet'));

  // Test mode filter (REMOTE)
  const remoteOnly = filterServices(services, categories, { serviceMode: 'REMOTE' });
  remoteOnly.forEach((s) => {
    assert.ok(s.serviceMode === 'REMOTE' || s.serviceMode === 'BOTH');
  });

  // Test max price filter
  const cheapOnly = filterServices(services, categories, { maxPriceInr: 500 });
  cheapOnly.forEach((s) => {
    assert.ok(s.priceInr <= 500, `Service price ${s.priceInr} should be <= 500`);
  });
});

test('Frontend Marketplace Service: filter open tasks by workMode and city', () => {
  const { categories, tasks } = createDemoDataset();

  const kolkataTasks = filterTasks(tasks, categories, { city: 'Kolkata', workMode: 'PHYSICAL' });
  kolkataTasks.forEach((t) => {
    assert.equal(t.workMode, 'PHYSICAL');
    assert.equal(t.city, 'Kolkata');
  });

  const remoteTasks = filterTasks(tasks, categories, { workMode: 'REMOTE' });
  remoteTasks.forEach((t) => {
    assert.equal(t.workMode, 'REMOTE');
  });
});

test('Frontend Marketplace Service: matches task opportunities to worker skills and mode', () => {
  const { tasks, workers, availability } = createDemoDataset();
  const priya = workers.find((w) => w.slug.includes('priya'));
  assert.ok(priya, 'Priya Sengupta demo profile must exist');

  const matched = matchTasksForWorker(tasks, priya, availability);
  assert.ok(matched.length >= 1, 'Should find matching tasks for Priya');

  // Her highest match should be the spreadsheet task
  assert.ok(
    matched[0].title.toLowerCase().includes('spreadsheet'),
    'Top matched task for Priya should be spreadsheet-related'
  );
});

test('Frontend Formatters: Indian Rupee (INR) and commission math', () => {
  // Test INR formatting (en-IN comma separation)
  assert.equal(formatInr(1000), '₹1,000');
  assert.equal(formatInr(100000), '₹1,00,000'); // 1 Lakh
  assert.equal(formatInr(500.5), '₹500.50');

  // Test 10% commission calculation breakdown
  const calc1000 = previewCommissionBreakdown(1000, 10);
  assert.equal(calc1000.grossInr, 1000);
  assert.equal(calc1000.commissionPct, 10);
  assert.equal(calc1000.commissionInr, 100);
  assert.equal(calc1000.workerNetInr, 900);

  const calc349 = previewCommissionBreakdown(349, 10);
  assert.equal(calc349.grossInr, 349);
  assert.equal(calc349.commissionInr, 34.9);
  assert.equal(calc349.workerNetInr, 314.1);
});

test('Frontend Formatters: Pricing model display text', () => {
  assert.equal(formatPricingModel('FIXED'), 'Fixed price');
  assert.equal(formatPricingModel('HOURLY', 'hour'), 'Per hour');
  assert.equal(formatPricingModel('CUSTOM_QUOTE'), 'Custom quotation');
  assert.equal(formatPricingModel('PACKAGE'), 'Package');
});

test('Frontend Formatters: Granular verification tier explanation', () => {
  const basic = formatVerificationTier('BASIC');
  assert.equal(basic.shortLabel, 'Basic · OTP Verified');

  const identity = formatVerificationTier('IDENTITY');
  assert.equal(identity.shortLabel, 'Identity Reviewed');

  const professional = formatVerificationTier('PROFESSIONAL');
  assert.equal(professional.shortLabel, 'Professional Checked');
});

test('Frontend Formatters: slugifyText creates clean SEO URL slugs', () => {
  assert.equal(slugifyText('Priya Sengupta (Kolkata)'), 'priya-sengupta-kolkata');
  assert.equal(slugifyText('Data Entry & Excel Support!'), 'data-entry-excel-support');
  assert.equal(slugifyText(''), 'worker');
});

test('Frontend Localization: provides strings for EN, HI, and BN', () => {
  const en = getLocalizedStrings('en-IN');
  const hi = getLocalizedStrings('hi-IN');
  const bn = getLocalizedStrings('bn-IN');

  assert.equal(en.heroHeadline, 'Turn Your Time Into Opportunity.');
  assert.ok(hi.heroHeadline.includes('अवसर'));
  assert.ok(bn.heroHeadline.includes('সুযোগ'));
});
