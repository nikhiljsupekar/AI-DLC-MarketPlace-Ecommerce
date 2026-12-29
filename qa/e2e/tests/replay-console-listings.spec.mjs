// Contract replay of the seller console: registration and the listings screen (SCR-10, SCR-12). Ids RP-<operationId>-<n>.
import { expect, test } from '@playwright/test';
import { config } from '../helpers/env.mjs';
import { fixture, serve } from '../helpers/replay.mjs';
import { screen, signIn, unsignedToken } from '../helpers/ui.mjs';

const c = config();
const seller = () => unsignedToken(['customer', 'seller']);
const published = () => fixture('publishListing').response.body;

test('RP-createSellerApplication-1 The registration form sends the application and shows it as pending with the expected time', async ({ page }) => {
  const sent = fixture('createSellerApplication').request.body;
  await signIn(page, unsignedToken(['customer']));
  const api = await serve(page, ['createSellerApplication', 'getSellerApplication']);
  await page.goto(`${c.console}/#/register`);
  const view = screen(page, 'SCR-10');
  await view.getByLabel('Seller name').fill(sent.seller_name);
  await view.getByLabel('Contact email').fill(sent.contact_email);
  await view.getByLabel('Account holder').fill(sent.payout_account_holder);
  await view.getByLabel('Payout reference').fill(sent.payout_reference);
  await view.getByLabel('I accept the seller terms').check();
  await view.getByRole('button', { name: 'Send application' }).click();
  await expect(view.getByRole('region', { name: 'Your application' })).toContainText('within 3 days');
  expect(JSON.parse(api.last('createSellerApplication').body)).toMatchObject({ seller_name: sent.seller_name, accepted_seller_terms: true });
});

test('RP-getSellerApplication-1 The registration screen shows the status and the expected time of the recorded application', async ({ page }) => {
  const application = fixture('getSellerApplication').response.body;
  await signIn(page, unsignedToken(['customer']));
  await page.addInitScript((id) => sessionStorage.setItem('marketplace.applicationId', id), application.application_id);
  await serve(page, ['getSellerApplication']);
  await page.goto(`${c.console}/#/register`);
  const status = screen(page, 'SCR-10').getByRole('region', { name: 'Your application' });
  await expect(status.locator('[data-component="status-badge"]')).toHaveText(application.status);
  await expect(status).toContainText(`within ${application.expected_decision_days} days`);
});

test('RP-listListings-1 The listings screen shows the recorded draft with its status and the fields still missing', async ({ page }) => {
  const draft = fixture('listListings').response.body.items[0];
  await signIn(page, seller());
  await serve(page, ['listListings']);
  await page.goto(`${c.console}/#/listings`);
  const row = screen(page, 'SCR-12').locator('tbody tr');
  await expect(row).toHaveCount(1);
  await expect(row).toContainText(draft.title);
  await expect(row.locator('[data-component="status-badge"]')).toHaveText(draft.status);
  await expect(row).toContainText(draft.missing_fields.join(', '));
});

test('RP-getStock-1 The listings screen shows the recorded stock, reserved and available units', async ({ page }) => {
  const stock = fixture('getStock').response.body;
  await signIn(page, seller());
  await serve(page, ['listListings', 'getStock']);
  await page.goto(`${c.console}/#/listings`);
  await screen(page, 'SCR-12').getByRole('button', { name: 'Stock' }).click();
  await expect(screen(page, 'SCR-12')).toContainText(`${stock.stock_quantity} in stock, ${stock.reserved_quantity} reserved, ${stock.available_quantity} available`);
});

test('RP-updateStock-1 The listings screen sends the new stock and reloads the list after the recorded answer', async ({ page }) => {
  await signIn(page, seller());
  const api = await serve(page, ['listListings', 'getStock', 'updateStock']);
  await page.goto(`${c.console}/#/listings`);
  await screen(page, 'SCR-12').getByRole('button', { name: 'Stock' }).click();
  await screen(page, 'SCR-12').getByLabel('New stock').fill('9');
  await screen(page, 'SCR-12').getByRole('button', { name: 'Update stock' }).click();
  await expect(screen(page, 'SCR-12').getByLabel('New stock')).toHaveCount(0);
  expect(JSON.parse(api.last('updateStock').body)).toEqual({ stock_quantity: 9 });
  expect(api.count('listListings')).toBe(2);
});

test('RP-publishListing-1 The listings screen publishes a complete draft with its version and reloads the list', async ({ page }) => {
  const complete = { ...published(), status: 'draft', missing_fields: [] };
  await signIn(page, seller());
  const api = await serve(page, [{ op: 'listListings', body: { items: [complete] } }, 'publishListing']);
  await page.goto(`${c.console}/#/listings`);
  await screen(page, 'SCR-12').getByRole('button', { name: 'Publish' }).click();
  await expect.poll(() => api.count('listListings')).toBe(2);
  expect(JSON.parse(api.last('publishListing').body)).toEqual({ listing_version: complete.version });
});

test('RP-unpublishListing-1 The listings screen asks for confirmation and then unpublishes the listing', async ({ page }) => {
  await signIn(page, seller());
  const api = await serve(page, [{ op: 'listListings', body: { items: [published()] } }, 'unpublishListing']);
  await page.goto(`${c.console}/#/listings`);
  await screen(page, 'SCR-12').getByRole('button', { name: 'Unpublish' }).click();
  const dialog = page.getByRole('dialog', { name: 'Unpublish this listing' });
  await expect(dialog).toContainText('Past orders stay as they are.');
  await dialog.getByRole('button', { name: 'Unpublish' }).click();
  await expect(dialog).toHaveCount(0);
  expect(api.last('unpublishListing').method).toBe('DELETE');
  expect(api.count('listListings')).toBe(2);
});
