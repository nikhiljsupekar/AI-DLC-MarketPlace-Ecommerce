// Contract replay of the listing set-up screens: details, photos and fees (SCR-11, SCR-21, SCR-22). Ids RP-<operationId>-<n>.
import { expect, test } from '@playwright/test';
import { config } from '../helpers/env.mjs';
import { fixture, serve, serveExternal } from '../helpers/replay.mjs';
import { screen, signIn, unsignedToken } from '../helpers/ui.mjs';

const c = config();
const seller = () => unsignedToken(['customer', 'seller']);
const listing = () => fixture('getListing').response.body;
const euros = (minor) => (minor / 100).toFixed(2);
const money = (minor, currency) => new Intl.NumberFormat('en', { style: 'currency', currency }).format(minor / 100);

test('RP-createListing-1 The details form saves the draft and moves on to the photos of the recorded listing', async ({ page }) => {
  const sent = fixture('createListing').request.body;
  await signIn(page, seller());
  const api = await serve(page, ['listCategories', 'createListing', { op: 'getListing', body: fixture('createListing').response.body }]);
  await page.goto(`${c.console}/#/listings/new`);
  const view = screen(page, 'SCR-11');
  await view.getByLabel('Title').fill(sent.title);
  await view.getByLabel('Description').fill(sent.description);
  await view.getByLabel('Price').fill(euros(sent.price_minor));
  await view.getByLabel('Stock').fill(String(sent.stock_quantity));
  await view.getByRole('button', { name: 'Save and continue' }).click();
  await expect(screen(page, 'SCR-21').getByRole('region', { name: 'Listing preview' })).toContainText(sent.title);
  expect(JSON.parse(api.last('createListing').body)).toEqual(sent);
});

test('RP-getListing-1 The photos screen shows the recorded listing with its title and photos', async ({ page }) => {
  const l = listing();
  await signIn(page, seller());
  await serve(page, ['getListing']);
  await page.goto(`${c.console}/#/listings/${l.listing_id}/photos`);
  const preview = screen(page, 'SCR-21').getByRole('region', { name: 'Listing preview' });
  await expect(preview).toContainText(l.title);
  await expect(preview.getByRole('listitem')).toHaveCount(l.photos.length);
  await expect(preview).toContainText(`${l.photos.length} of 8 photos`);
});

test('RP-createListingPhoto-1 The photos screen asks for the upload link, sends the picture on it and reloads the listing', async ({ page }) => {
  const link = fixture('createListingPhoto');
  const l = listing();
  await signIn(page, seller());
  await serveExternal(page, link.response.body.upload_url);
  const api = await serve(page, ['getListing', 'createListingPhoto']);
  await page.goto(`${c.console}/#/listings/${l.listing_id}/photos`);
  const view = screen(page, 'SCR-21');
  await expect(view.getByRole('region', { name: 'Listing preview' })).toBeVisible();
  await view.getByLabel('Picture').setInputFiles({ name: link.request.body.file_name, mimeType: link.request.body.content_type, buffer: Buffer.alloc(link.request.body.size_bytes, 1) });
  await view.getByLabel('Alternative text').fill(link.request.body.alt_text);
  const upload = page.waitForRequest((r) => r.method() === 'PUT' && r.url() === link.response.body.upload_url);
  await view.getByRole('button', { name: 'Upload picture' }).click();
  await upload;
  await expect.poll(() => api.count('getListing')).toBe(2);
  expect(JSON.parse(api.last('createListingPhoto').body)).toEqual(link.request.body);
});

test('RP-getFeePreview-1 The fees screen shows the recorded price, commission and net amount', async ({ page }) => {
  const fee = fixture('getFeePreview').response.body;
  await signIn(page, seller());
  await serve(page, ['getListing', 'listCommissions', 'getFeePreview']);
  await page.goto(`${c.console}/#/listings/${listing().listing_id}/fees`);
  const view = screen(page, 'SCR-22').locator('[data-component="fee-preview"]');
  await expect(view).toContainText(`Price ${money(fee.price_minor, fee.currency)}`);
  await expect(view).toContainText(`Commission ${fee.commission_rate_percent} percent: ${money(fee.commission_minor, fee.currency)}`);
  await expect(view).toContainText(`You receive ${money(fee.net_minor, fee.currency)} per sale.`);
});

test('RP-updateListing-1 The fees screen sends the new price with the listing version and reloads the listing', async ({ page }) => {
  const l = listing();
  await signIn(page, seller());
  const api = await serve(page, ['getListing', 'listCommissions', 'getFeePreview', 'updateListing']);
  await page.goto(`${c.console}/#/listings/${l.listing_id}/fees`);
  await screen(page, 'SCR-22').getByLabel('Change the price').fill('120');
  await screen(page, 'SCR-22').getByRole('button', { name: 'Update price' }).click();
  await expect.poll(() => api.count('getListing')).toBe(2);
  expect(JSON.parse(api.last('updateListing').body)).toEqual({ price_minor: 12000, listing_version: l.version });
});
