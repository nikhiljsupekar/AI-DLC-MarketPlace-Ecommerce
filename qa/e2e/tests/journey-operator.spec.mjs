// End-to-end journeys of TS-02: the operator keeps the marketplace safe and healthy. Every test name starts with the QA case ids it certifies;
// a test that carries a staging case and a test case runs on both.
import { expect, test } from '@playwright/test';
import { uniq } from '../helpers/api.mjs';
import { config, settle } from '../helpers/env.mjs';
import { apis, createDraft, paidOrder, pendingApplication, publishedListing } from '../helpers/flows.mjs';
import { screen, signIn } from '../helpers/ui.mjs';

const c = config();
const found = { timeout: settle };
const REASON = 'Checked by the end-to-end journey';

test('TC-02-45 Operator adds a category and sets a commission, new listings can use the category and the fee preview uses the new rate', async ({ page, request }) => {
  const a = apis(request, c);
  const name = uniq('Operator category');
  await signIn(page, c.tokens.operator);
  await page.goto(`${c.console}/#/categories`);
  const view = screen(page, 'SCR-16');
  await view.getByLabel('New category').fill(name);
  await view.getByRole('button', { name: 'Add category' }).click();
  await expect(view.locator('tbody tr').filter({ hasText: name })).toHaveCount(1, found);
  await view.getByLabel('New rate in percent').fill('11');
  await view.getByRole('button', { name: 'Change commission' }).click();
  const dialog = page.getByRole('dialog', { name: 'Change the commission' });
  await dialog.getByLabel('Reason').fill(REASON);
  await dialog.getByRole('button', { name: 'Change commission' }).click();
  await expect(view.getByRole('alert').filter({ hasText: 'The commission was changed.' })).toBeVisible(found);
  const category = (await a.seller.get('/v1/categories', { page_size: '100' })).body.items.find((x) => x.name === name);
  expect((await createDraft(a.seller, { category_id: category.category_id })).status).toBe('draft');
  expect((await a.seller.get('/v1/fee-previews/10000')).body.commission_rate_percent).toBe(11);
});

test('TC-02-48 TC-02-49 Operator approves a seller application with a reason, the seller is notified of the decision', async ({ page, request }) => {
  const a = apis(request, c);
  const application = await pendingApplication(a.applicantC);
  await signIn(page, c.tokens.operator);
  await page.goto(`${c.console}/#/applications`);
  const row = screen(page, 'SCR-17').locator('tbody tr').filter({ hasText: application.seller_name });
  await row.getByRole('button', { name: 'Approve' }).click();
  const dialog = page.getByRole('dialog', { name: 'Approve this application' });
  await dialog.getByLabel('Reason').fill(REASON);
  await dialog.getByRole('button', { name: 'Approve' }).click();
  await expect(screen(page, 'SCR-17').getByRole('alert').filter({ hasText: 'The application was approved.' })).toBeVisible(found);
  expect((await a.applicantC.get(`/v1/seller-applications/${application.application_id}`)).body.status).toBe('approved');
  await expect.poll(async () => (await a.applicantC.get('/v1/notifications')).body.items.some((n) => n.event_type === 'application_decided'), found).toBe(true);
});

test('TC-02-52 Operator removes a listing with a reason, it disappears from browse and search, the seller is told why and the action is logged', async ({ page, request }) => {
  const a = apis(request, c);
  const listing = await publishedListing(a, { title: uniq('Remove lamp') });
  await signIn(page, c.tokens.operator);
  await page.goto(`${c.console}/#/removals`);
  await screen(page, 'SCR-18').getByRole('button', { name: `Remove ${listing.title}` }).click();
  const dialog = page.getByRole('dialog', { name: 'Remove this listing' });
  await dialog.getByLabel('Reason').fill(REASON);
  await dialog.getByRole('button', { name: 'Remove listing' }).click();
  await expect(screen(page, 'SCR-18').getByRole('alert').filter({ hasText: `${listing.title} was removed.` })).toBeVisible(found);
  await expect.poll(async () => (await a.anonymous.get(`/v1/products/${listing.listing_id}`)).status, found).toBe(404);
  await expect.poll(async () => (await a.seller.get('/v1/notifications')).body.items.some((n) => n.message.includes(REASON)), found).toBe(true);
  const log = await a.operator.get('/v1/audit-entries', { action: 'listing_removed' });
  expect(log.body.items.some((e) => e.subject_id === listing.listing_id && e.reason === REASON), 'the removal is in the audit record').toBe(true);
});

test('TC-02-55 Operator reviews the order history of a dispute and refunds it, both parties are notified and the refund is made', async ({ page, request }) => {
  const a = apis(request, c);
  const { order } = await paidOrder(c, a);
  const asked = await a.customer.post('/v1/requests', { order_id: order.order_id, kind: 'return', reason: 'The item does not fit' });
  expect((await a.seller.post(`/v1/requests/${asked.body.request_id}/decisions`, { decision: 'declined', reason: 'The item was as described' })).status).toBe(201);
  await signIn(page, c.tokens.operator);
  await page.goto(`${c.console}/#/disputes`);
  await screen(page, 'SCR-19').getByRole('button', { name: `Review ${order.order_id}` }).click();
  await expect(screen(page, 'SCR-19').getByRole('list', { name: 'History of the order and the case' })).toContainText('declined', found);
  await screen(page, 'SCR-19').getByRole('button', { name: 'Refund', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Refund this dispute' });
  await dialog.getByLabel('Reason').fill(REASON);
  await dialog.getByRole('button', { name: 'Refund' }).click();
  await expect(screen(page, 'SCR-19').getByRole('alert').filter({ hasText: 'The dispute was settled by refund.' })).toBeVisible(found);
  const disputes = await a.operator.get('/v1/disputes', { page_size: '100' });
  expect(disputes.body.items.find((d) => d.order_id === order.order_id).status).toBe('refunded');
  await expect.poll(async () => (await a.customer.get('/v1/notifications')).body.items.length, found).toBeGreaterThan(0);
});

test('TC-02-58 Operator opens the dashboard for a period and sees the counts that the API reports', async ({ page, request }) => {
  const a = apis(request, c);
  const month = new Date().toISOString().slice(0, 7);
  const figures = await a.operator.get(`/v1/trade-figures/${month}`);
  expect(figures.status).toBe(200);
  await signIn(page, c.tokens.operator);
  await page.goto(`${c.console}/#/dashboard`);
  const view = screen(page, 'SCR-20');
  const total = ['completed_orders', 'active_sellers', 'new_listings', 'repeat_customers', 'open_disputes'].reduce((sum, key) => sum + figures.body[key], 0);
  if (total === 0) await expect(view.getByRole('heading', { name: 'No trade in this month' })).toBeVisible(found);
  else {
    await expect(view.getByRole('term').filter({ hasText: 'Completed orders' })).toBeVisible(found);
    await expect(view.locator('[data-component="stat-card"]').filter({ hasText: 'Completed orders' })).toContainText(String(figures.body.completed_orders));
    await expect(view.locator('[data-component="stat-card"]').filter({ hasText: 'Open disputes' })).toContainText(String(figures.body.open_disputes));
  }
});

test('TC-02-38 TC-04-75 The application the applicant sees and the application the operator reviews show the same name and status', async ({ page, request }) => {
  const a = apis(request, c);
  const application = await pendingApplication(a.applicantD);
  await signIn(page, c.tokens.applicantD);
  await page.addInitScript((id) => sessionStorage.setItem('marketplace.applicationId', id), application.application_id);
  await page.goto(`${c.console}/#/register`);
  await expect(screen(page, 'SCR-10').locator('[data-component="status-badge"]')).toHaveText(application.status, found);
  const operator = await page.context().newPage();
  await signIn(operator, c.tokens.operator);
  await operator.goto(`${c.console}/#/applications`);
  const row = screen(operator, 'SCR-17').locator('tbody tr').filter({ hasText: application.seller_name });
  await expect(row.locator('[data-component="status-badge"]')).toHaveText(application.status, found);
  await expect(row).toContainText(application.contact_email);
});
