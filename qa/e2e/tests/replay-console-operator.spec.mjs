// Contract replay of the operator console screens (SCR-16 to SCR-20). Ids RP-<operationId>-<n>.
import { expect, test } from '@playwright/test';
import { config } from '../helpers/env.mjs';
import { fixture, serve } from '../helpers/replay.mjs';
import { screen, signIn, unsignedToken } from '../helpers/ui.mjs';

const c = config();
const operator = () => unsignedToken(['operator']);

test('RP-listSellerApplications-1 The applications screen lists the recorded applications with seller, contact and status', async ({ page }) => {
  const application = fixture('listSellerApplications').response.body.items[0];
  await signIn(page, operator());
  await serve(page, ['listSellerApplications']);
  await page.goto(`${c.console}/#/applications`);
  const row = screen(page, 'SCR-17').locator('tbody tr').first();
  await expect(row).toContainText(application.seller_name);
  await expect(row).toContainText(application.contact_email);
  await expect(row.locator('[data-component="status-badge"]')).toHaveText(application.status);
});

test('RP-createSellerApplicationDecision-1 The applications screen needs a reason, sends the decision and shows who decided', async ({ page }) => {
  const decision = fixture('createSellerApplicationDecision').request.body;
  const pending = fixture('listSellerApplications').response.body.items[0];
  await signIn(page, operator());
  const api = await serve(page, [{ op: 'listSellerApplications', body: { items: [pending] } }, 'createSellerApplicationDecision']);
  await page.goto(`${c.console}/#/applications`);
  await screen(page, 'SCR-17').getByRole('button', { name: 'Approve' }).click();
  const dialog = page.getByRole('dialog', { name: 'Approve this application' });
  await expect(dialog.getByRole('button', { name: 'Approve' })).toBeDisabled();
  await dialog.getByLabel('Reason').fill(decision.reason);
  await dialog.getByRole('button', { name: 'Approve' }).click();
  await expect(screen(page, 'SCR-17').getByRole('alert').filter({ hasText: 'The application was approved.' })).toContainText('00000000-0000-4000-8000-00000000000a');
  expect(JSON.parse(api.last('createSellerApplicationDecision').body)).toEqual(decision);
});

test('RP-createCategory-1 The categories screen sends the new name and reloads the categories', async ({ page }) => {
  const sent = fixture('createCategory').request.body;
  await signIn(page, operator());
  const api = await serve(page, ['listCategories', 'listCommissions', 'createCategory']);
  await page.goto(`${c.console}/#/categories`);
  await screen(page, 'SCR-16').getByLabel('New category').fill(sent.name);
  await screen(page, 'SCR-16').getByRole('button', { name: 'Add category' }).click();
  await expect.poll(() => api.count('listCategories')).toBe(2);
  expect(JSON.parse(api.last('createCategory').body)).toEqual(sent);
});

test('RP-listCommissions-1 The categories screen shows that no commission has been set for the recorded empty list', async ({ page }) => {
  await signIn(page, operator());
  await serve(page, ['listCategories', 'listCommissions']);
  await page.goto(`${c.console}/#/categories`);
  await expect(screen(page, 'SCR-16').getByRole('region', { name: 'Commission' })).toContainText('No commission has been set yet.');
  await expect(screen(page, 'SCR-16').getByRole('heading', { name: 'No changes yet' })).toBeVisible();
});

test('RP-createCommission-1 The categories screen needs a reason, sends the rate and confirms the change', async ({ page }) => {
  const sent = fixture('createCommission').request.body;
  await signIn(page, operator());
  const api = await serve(page, ['listCategories', 'listCommissions', 'createCommission']);
  await page.goto(`${c.console}/#/categories`);
  await screen(page, 'SCR-16').getByLabel('New rate in percent').fill(String(sent.rate_percent));
  await screen(page, 'SCR-16').getByRole('button', { name: 'Change commission' }).click();
  const dialog = page.getByRole('dialog', { name: 'Change the commission' });
  await dialog.getByLabel('Reason').fill(sent.reason);
  await dialog.getByRole('button', { name: 'Change commission' }).click();
  await expect(screen(page, 'SCR-16').getByRole('alert').filter({ hasText: 'The commission was changed.' })).toBeVisible();
  expect(JSON.parse(api.last('createCommission').body)).toEqual(sent);
});

test('RP-createListingRemoval-1 The removal screen needs a reason, sends it and confirms the removal', async ({ page }) => {
  const sent = fixture('createListingRemoval').request.body;
  const listing = fixture('publishListing').response.body;
  await signIn(page, operator());
  const api = await serve(page, [{ op: 'listListings', body: { items: [listing] } }, 'createListingRemoval']);
  await page.goto(`${c.console}/#/removals`);
  await screen(page, 'SCR-18').getByRole('button', { name: `Remove ${listing.title}` }).click();
  const dialog = page.getByRole('dialog', { name: 'Remove this listing' });
  await dialog.getByLabel('Reason').fill(sent.reason);
  await dialog.getByRole('button', { name: 'Remove listing' }).click();
  await expect(screen(page, 'SCR-18').getByRole('alert').filter({ hasText: `${listing.title} was removed.` })).toBeVisible();
  expect(JSON.parse(api.last('createListingRemoval').body)).toEqual(sent);
});

test('RP-listDisputes-1 The disputes screen lists the recorded open disputes by order', async ({ page }) => {
  const dispute = fixture('listDisputes').response.body.items[0];
  await signIn(page, operator());
  await serve(page, ['listDisputes']);
  await page.goto(`${c.console}/#/disputes`);
  const row = screen(page, 'SCR-19').locator('tbody tr').first();
  await expect(row).toContainText(dispute.order_id);
  await expect(row.locator('[data-component="status-badge"]')).toHaveText(dispute.status);
});

test('RP-getDispute-1 The disputes screen shows the recorded history of the order and the case before the decision', async ({ page }) => {
  const dispute = fixture('getDispute').response.body;
  const order = fixture('getOrder').response.body;
  await signIn(page, operator());
  await serve(page, ['listDisputes', 'getDispute', 'getOrder']);
  await page.goto(`${c.console}/#/disputes`);
  await screen(page, 'SCR-19').getByRole('button', { name: /^Review / }).first().click();
  const detail = screen(page, 'SCR-19').getByRole('region', { name: `Dispute on ${order.order_number}` });
  await expect(detail.getByRole('list', { name: 'History of the order and the case' }).getByRole('listitem')).toHaveCount(dispute.history.length);
  await expect(detail.getByRole('button', { name: 'Refund' })).toBeVisible();
});

test('RP-createDisputeDecision-1 The disputes screen needs a reason, sends the refund decision and confirms it', async ({ page }) => {
  const sent = fixture('createDisputeDecision').request.body;
  await signIn(page, operator());
  const api = await serve(page, ['listDisputes', 'getDispute', 'getOrder', 'createDisputeDecision']);
  await page.goto(`${c.console}/#/disputes`);
  await screen(page, 'SCR-19').getByRole('button', { name: /^Review / }).first().click();
  await screen(page, 'SCR-19').getByRole('button', { name: 'Refund', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Refund this dispute' });
  await dialog.getByLabel('Reason').fill(sent.reason);
  await dialog.getByRole('button', { name: 'Refund' }).click();
  await expect(screen(page, 'SCR-19').getByRole('alert').filter({ hasText: 'The dispute was settled by refund.' })).toBeVisible();
  expect(JSON.parse(api.last('createDisputeDecision').body)).toEqual(sent);
});

test('RP-getTradeFigures-1 The dashboard shows the empty state for the recorded month without trade', async ({ page }) => {
  await signIn(page, operator());
  await serve(page, ['getTradeFigures']);
  await page.goto(`${c.console}/#/dashboard`);
  await expect(screen(page, 'SCR-20').getByRole('heading', { name: 'No trade in this month' })).toBeVisible();
});
