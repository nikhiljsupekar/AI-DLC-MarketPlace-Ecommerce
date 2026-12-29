// End-to-end journeys that compare a screen of one persona's surface with what the operations return for the data another persona works with.
// Every test name starts with the QA case ids it certifies.
import { expect, test } from '@playwright/test';
import { config, settle } from '../helpers/env.mjs';
import { apis, createDraft, ensureCategory } from '../helpers/flows.mjs';
import { screen, signIn } from '../helpers/ui.mjs';

const c = config();
const found = { timeout: settle };

async function categoryNames(a) {
  await ensureCategory(a.operator);
  const listed = await a.operator.get('/v1/categories', { page_size: '100' });
  expect(listed.status).toBe(200);
  return listed.body.items.map((x) => x.name);
}

test('TC-02-35 TC-04-49 The category navigation of the storefront shows the categories that the operator maintains', async ({ page, request }) => {
  const names = await categoryNames(apis(request, c));
  await page.goto(`${c.storefront}/#/`);
  const links = screen(page, 'SCR-01').getByRole('navigation', { name: 'Categories' }).getByRole('link');
  await expect(links).toHaveCount(names.length, found);
  expect(await links.allTextContents()).toEqual(names);
});

test('TC-02-40 TC-03-65 The category choice of the listing form shows the categories that the operator maintains', async ({ page, request }) => {
  const names = await categoryNames(apis(request, c));
  await signIn(page, c.tokens.seller);
  await page.goto(`${c.console}/#/listings/new`);
  const options = screen(page, 'SCR-11').getByLabel('Category').locator('option');
  await expect(options).toHaveCount(names.length + 1, found);
  expect((await options.allTextContents()).slice(1)).toEqual(names);
});

test('TC-03-67 TC-04-72 The categories table of the operator console shows the categories that the API returns to customers and sellers', async ({ page, request }) => {
  const names = await categoryNames(apis(request, c));
  await signIn(page, c.tokens.operator);
  await page.goto(`${c.console}/#/categories`);
  const rows = screen(page, 'SCR-16').getByRole('table', { name: 'Categories' }).locator('tbody tr td:first-child');
  await expect(rows).toHaveCount(names.length, found);
  expect(await rows.allTextContents()).toEqual(names);
});

test('TC-02-61 The fees screen shows the commission rate that the operator set and the net amount the API computes', async ({ page, request }) => {
  const a = apis(request, c);
  const draft = await createDraft(a.seller, { price_minor: 10000 });
  const rates = await a.operator.get('/v1/commissions', { page_size: '1' });
  expect(rates.status).toBe(200);
  const preview = await a.seller.get('/v1/fee-previews/10000');
  if (rates.body.items.length > 0) expect(preview.body.commission_rate_percent).toBe(rates.body.items[0].rate_percent);
  await signIn(page, c.tokens.seller);
  await page.goto(`${c.console}/#/listings/${draft.listing_id}/fees`);
  const fees = screen(page, 'SCR-22').locator('[data-component="fee-preview"]');
  await expect(fees).toContainText(`Commission ${preview.body.commission_rate_percent} percent`, found);
  await expect(fees).toContainText((preview.body.net_minor / 100).toFixed(2));
});

test('TC-04-50 The registration form asks for the data that the account operation requires', async ({ page }) => {
  await page.goto(`${c.storefront}/#/sign-in`);
  const view = screen(page, 'SCR-05');
  await view.getByRole('button', { name: 'Create an account' }).click();
  await expect(view.getByLabel('Email address')).toBeVisible();
  await expect(view.getByLabel('Password')).toBeVisible();
  await expect(view.getByLabel('Name')).toBeVisible();
});
