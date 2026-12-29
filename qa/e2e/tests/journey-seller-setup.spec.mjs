// End-to-end journeys of TS-04, steps 1 to 3: register as a seller, create a listing, add photos, see the fees. Every test name starts with the QA case ids it certifies.
import { expect, test } from '@playwright/test';
import { uniq } from '../helpers/api.mjs';
import { config, settle } from '../helpers/env.mjs';
import { apis, createDraft, ensureCategory, pendingApplication } from '../helpers/flows.mjs';
import { screen, signIn } from '../helpers/ui.mjs';

const c = config();
const found = { timeout: settle };

test('TC-04-52 Seller submits name, contact and payout details and agrees to the terms and the application is recorded as pending with the expected approval time', async ({ page }) => {
  await signIn(page, c.tokens.applicant);
  await page.goto(`${c.console}/#/register`);
  const view = screen(page, 'SCR-10');
  await view.getByLabel('Seller name').fill(uniq('Shop'));
  await view.getByLabel('Contact email').fill(`${uniq('seller').replace(/\s/g, '-')}@example.test`);
  await view.getByLabel('Account holder').fill('Synthetic Holder');
  await view.getByLabel('Payout reference').fill('SYNTH-REF-1');
  await view.getByLabel('I accept the seller terms').check();
  await view.getByRole('button', { name: 'Send application' }).click();
  const status = view.getByRole('region', { name: 'Your application' });
  await expect(status.locator('[data-component="status-badge"]')).toHaveText('pending', found);
  await expect(status).toContainText(/within \d+ days/);
});

test('TC-04-89 The pending page says the application is pending and shows the expected approval time held in the setting', async ({ page, request }) => {
  const a = apis(request, c);
  const application = await pendingApplication(a.applicantB);
  await signIn(page, c.tokens.applicantB);
  await page.addInitScript((id) => sessionStorage.setItem('marketplace.applicationId', id), application.application_id);
  await page.goto(`${c.console}/#/register`);
  const status = screen(page, 'SCR-10').getByRole('region', { name: 'Your application' });
  await expect(status.locator('[data-component="status-badge"]')).toHaveText('pending', found);
  await expect(status).toContainText(`within ${application.expected_decision_days} days`);
});

test('TC-04-54 TC-04-84 Seller saves the required listing fields as a draft and sees which fields are still missing before publication', async ({ page, request }) => {
  const a = apis(request, c);
  const category = await ensureCategory(a.operator);
  const title = uniq('Draft lamp');
  await signIn(page, c.tokens.seller);
  await page.goto(`${c.console}/#/listings/new`);
  const view = screen(page, 'SCR-11');
  await view.getByLabel('Title').fill(title);
  await view.getByLabel('Description').fill('A synthetic lamp for the end-to-end journey');
  await view.getByLabel('Category').selectOption(category);
  await view.getByLabel('Price').fill('25');
  await view.getByLabel('Stock').fill('3');
  await view.getByRole('button', { name: 'Save and continue' }).click();
  await expect(screen(page, 'SCR-21')).toBeVisible(found);
  await page.goto(`${c.console}/#/listings`);
  const row = screen(page, 'SCR-12').locator('tbody tr').filter({ hasText: title });
  await expect(row.locator('[data-component="status-badge"]')).toHaveText('draft');
  await expect(row).toContainText('photos');
});

test('TC-04-81 Seller uploads a picture of an accepted type and size and it is attached and shown in the listing preview', async ({ page, request }) => {
  const a = apis(request, c);
  const draft = await createDraft(a.seller, { category_id: await ensureCategory(a.operator) });
  await signIn(page, c.tokens.seller);
  await page.goto(`${c.console}/#/listings/${draft.listing_id}/photos`);
  const view = screen(page, 'SCR-21');
  await view.getByLabel('Picture').setInputFiles({ name: 'lamp.png', mimeType: 'image/png', buffer: Buffer.alloc(1000, 1) });
  await view.getByLabel('Alternative text').fill('A synthetic lamp');
  await view.getByRole('button', { name: 'Upload picture' }).click();
  const preview = view.getByRole('region', { name: 'Listing preview' });
  await expect(preview.getByRole('img', { name: 'A synthetic lamp' })).toBeVisible(found);
  await expect(preview).toContainText('1 of 8 photos');
});

test('TC-04-83 Seller sees the commission rate and the net amount received per sale in the price section', async ({ page, request }) => {
  const a = apis(request, c);
  const draft = await createDraft(a.seller, { price_minor: 10000 });
  const preview = await a.seller.get('/v1/fee-previews/10000');
  expect(preview.status).toBe(200);
  await signIn(page, c.tokens.seller);
  await page.goto(`${c.console}/#/listings/${draft.listing_id}/fees`);
  const fees = screen(page, 'SCR-22').locator('[data-component="fee-preview"]');
  await expect(fees).toContainText(`Commission ${preview.body.commission_rate_percent} percent`, found);
  await expect(fees).toContainText(`You receive`);
  await expect(fees.locator('[data-component="price-display"]')).toContainText((preview.body.net_minor / 100).toFixed(2));
});

test('TC-04-92 The listing form asks for the extra fields of the chosen category and for no other category', async ({ page, request }) => {
  const a = apis(request, c);
  const categories = (await a.seller.get('/v1/categories', { page_size: '100' })).body.items;
  const withField = categories.find((cat) => cat.extra_fields.length > 0);
  const without = categories.find((cat) => cat.extra_fields.length === 0) ?? { category_id: await ensureCategory(a.operator, true) };
  expect(withField, 'a category that declares an extra field exists (the API cannot store one yet, gap G-15)').toBeTruthy();
  await signIn(page, c.tokens.seller);
  await page.goto(`${c.console}/#/listings/new`);
  const view = screen(page, 'SCR-11');
  await view.getByLabel('Category').selectOption(withField.category_id);
  await expect(view.getByLabel(withField.extra_fields[0].label)).toBeVisible(found);
  await view.getByLabel('Category').selectOption(without.category_id);
  await expect(view.getByLabel(withField.extra_fields[0].label)).toHaveCount(0);
});
