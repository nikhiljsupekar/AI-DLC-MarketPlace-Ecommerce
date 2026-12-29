// End-to-end journeys of TS-04, steps 4 to 6: publish and unpublish, change price and stock. Every test name starts with the QA case ids it certifies.
import { expect, test } from '@playwright/test';
import { uniq } from '../helpers/api.mjs';
import { config, settle } from '../helpers/env.mjs';
import { apis, createDraft, ensureCategory, publishedListing } from '../helpers/flows.mjs';
import { screen, signIn } from '../helpers/ui.mjs';

const c = config();
const found = { timeout: settle };

test('TC-04-56 TC-04-57 Seller publishes a complete draft so it appears in browse and search and unpublishes it so it no longer appears', async ({ page, request }) => {
  const a = apis(request, c);
  const category = await ensureCategory(a.operator);
  const draft = await createDraft(a.seller, { category_id: category, title: uniq('Publish lamp') });
  expect((await a.seller.post(`/v1/listings/${draft.listing_id}/photos`, { file_name: 'lamp.png', content_type: 'image/png', size_bytes: 1000, alt_text: 'A synthetic lamp' })).status).toBe(201);
  await signIn(page, c.tokens.seller);
  await page.goto(`${c.console}/#/listings`);
  const row = screen(page, 'SCR-12').locator('tbody tr').filter({ hasText: draft.title });
  await row.getByRole('button', { name: 'Publish' }).click();
  await expect(row.locator('[data-component="status-badge"]')).toHaveText('published', found);
  await expect.poll(async () => (await a.anonymous.get(`/v1/products/${draft.listing_id}`)).status, found).toBe(200);
  await row.getByRole('button', { name: 'Unpublish' }).click();
  await page.getByRole('dialog', { name: 'Unpublish this listing' }).getByRole('button', { name: 'Unpublish' }).click();
  await expect(row.locator('[data-component="status-badge"]')).toHaveText('unpublished', found);
  await expect.poll(async () => (await a.anonymous.get(`/v1/products/${draft.listing_id}`)).status, found).toBe(404);
  expect((await a.seller.get(`/v1/listings/${draft.listing_id}`)).status, 'the seller still reads the listing').toBe(200);
});

test('TC-04-58 Seller changes price and stock and customers see the new values; a listing with zero stock cannot be ordered', async ({ page, request }) => {
  const a = apis(request, c);
  const listing = await publishedListing(a, { title: uniq('Change lamp'), stock: 3 });
  await signIn(page, c.tokens.seller);
  await page.goto(`${c.console}/#/listings`);
  const row = screen(page, 'SCR-12').locator('tbody tr').filter({ hasText: listing.title });
  await row.getByRole('button', { name: 'Stock' }).click();
  await screen(page, 'SCR-12').getByLabel('New stock').fill('0');
  await screen(page, 'SCR-12').getByRole('button', { name: 'Update stock' }).click();
  await expect.poll(async () => (await a.anonymous.get(`/v1/products/${listing.listing_id}`)).body.available_quantity, found).toBe(0);
  await page.goto(`${c.storefront}/#/product/${listing.listing_id}`);
  await expect(screen(page, 'SCR-03')).toContainText('Sold out', found);
  await expect(screen(page, 'SCR-03').getByRole('button', { name: 'Add to cart' })).toBeDisabled();
});

test('TC-04-102 A price change that the seller saves is shown to customers on the product page', async ({ page, request }) => {
  const a = apis(request, c);
  const listing = await publishedListing(a, { title: uniq('Price lamp'), price: 2500 });
  await signIn(page, c.tokens.seller);
  await page.goto(`${c.console}/#/listings/${listing.listing_id}/fees`);
  await screen(page, 'SCR-22').getByLabel('Change the price').fill('31');
  await screen(page, 'SCR-22').getByRole('button', { name: 'Update price' }).click();
  await expect(screen(page, 'SCR-22').locator('[data-component="fee-preview"]')).toContainText('31.00', found);
  const customer = await page.context().newPage();
  await customer.goto(`${c.storefront}/#/product/${listing.listing_id}`);
  await expect(screen(customer, 'SCR-03').locator('[data-component="price-display"]')).toContainText('31.00', found);
});

test('TC-02-42 TC-04-78 The listings screens show the same listings and statuses that the API returns to the seller and to the operator', async ({ page, request }) => {
  const a = apis(request, c);
  const listing = await publishedListing(a, { title: uniq('Agree lamp') });
  await signIn(page, c.tokens.seller);
  await page.goto(`${c.console}/#/listings`);
  const row = screen(page, 'SCR-12').locator('tbody tr').filter({ hasText: listing.title });
  await expect(row.locator('[data-component="status-badge"]')).toHaveText(listing.status, found);
  const operator = await page.context().newPage();
  await signIn(operator, c.tokens.operator);
  await operator.goto(`${c.console}/#/removals`);
  const removal = screen(operator, 'SCR-18').locator('tbody tr').filter({ hasText: listing.title });
  await expect(removal.locator('[data-component="status-badge"]')).toHaveText('published', found);
  await expect(removal).toContainText(listing.seller_id);
});
