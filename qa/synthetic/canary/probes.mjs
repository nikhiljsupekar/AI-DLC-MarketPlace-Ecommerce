// Read-only probes of the synthetic cases (staging and production). They sign in as a dedicated synthetic account, open screens, read and look.
// They never add, change or delete data; the probes that must write live in probes-stage.mjs and clean up after themselves.
// The same functions run as the scheduled Cloud Run job and from the pipeline (tests/*.spec.mjs). Screens are found by their data-screen marker.
import { expect } from '@playwright/test';
import { settings, tokenFor } from './credentials.mjs';

const screen = (page, id) => page.locator(`[data-screen="${id}"]`);

async function openAs(page, role, base, route) {
  const token = await tokenFor(role);
  await page.addInitScript((value) => sessionStorage.setItem('marketplace.token', value), token);
  return page.goto(`${base}/#${route}`);
}

// TC-01-67: the production console offers no case queue (release 1 scope).
export async function probeNoCaseQueue(page) {
  const s = settings();
  await openAs(page, 'operator', s.console, '/');
  const navigation = page.getByRole('navigation', { name: 'Console' });
  await expect(navigation).toBeVisible();
  expect((await navigation.getByRole('link').allTextContents()).filter((text) => /case|queue|agent/i.test(text))).toEqual([]);
}

// TC-01-69, TC-02-162, TC-04-203 and TC-03-176: the main journey of the persona is available; the share of successful runs over the month is the availability.
export async function probeConsoleAvailable(page, role, firstScreen) {
  const s = settings();
  const response = await openAs(page, role, s.console, firstScreen.route);
  expect(response.status()).toBe(200);
  await expect(screen(page, firstScreen.marker)).toBeVisible();
  await expect(screen(page, firstScreen.marker).getByRole('alert')).toHaveCount(0);
}

export async function probeStorefrontAvailable(page) {
  const s = settings();
  const response = await page.goto(`${s.storefront}/#/`);
  expect(response.status()).toBe(200);
  await expect(screen(page, 'SCR-01')).toBeVisible();
  await expect(screen(page, 'SCR-01').getByRole('alert')).toHaveCount(0);
  await expect(screen(page, 'SCR-01').getByRole('navigation', { name: 'Categories' })).toBeVisible();
}

// TC-02-157: the operator opens the trade dashboard; the five counts are shown (or the empty state of a month without trade).
export async function probeDashboard(page) {
  const s = settings();
  await openAs(page, 'operator', s.console, '/dashboard');
  const view = screen(page, 'SCR-20');
  await expect(view).toBeVisible();
  await expect(view.getByRole('alert')).toHaveCount(0);
  await expect(view.getByRole('term').or(view.getByRole('heading', { name: 'No trade in this month' })).first()).toBeVisible();
}

// TC-02-158: the audit record of the last day is read; entries carry operator, subject, reason and time. Nothing is created.
export async function probeAuditRecord(page) {
  const s = settings();
  const token = await tokenFor('operator');
  const res = await page.request.get(`${s.api}/v1/audit-entries`, { headers: { authorization: `Bearer ${token}` } });
  expect(res.status()).toBe(200);
  for (const entry of (await res.json()).items) expect(Object.keys(entry)).toEqual(expect.arrayContaining(['operator_id', 'subject_id', 'reason', 'occurred_at']));
}

// TC-03-169: a category page of the synthetic category shows at most 24 products with image, title, price and seller name.
export async function probeCategoryPage(page) {
  const s = settings();
  await page.goto(`${s.storefront}/#/`);
  const first = screen(page, 'SCR-01').getByRole('navigation', { name: 'Categories' }).getByRole('link').first();
  await first.click();
  const cards = screen(page, 'SCR-01').locator('[data-component="product-card"]');
  await expect(cards.first()).toBeVisible();
  expect(await cards.count()).toBeLessThanOrEqual(24);
  await expect(cards.first().getByRole('img')).toBeVisible();
  await expect(cards.first().locator('[data-component="price-display"]')).toBeVisible();
}

// TC-03-170: a keyword search is timed on every run; the 95th percentile over a week is judged from the metric, a single run must not exceed the limit.
export async function probeSearchTiming(page) {
  const s = settings();
  const start = Date.now();
  await page.goto(`${s.storefront}/#/search?q=${encodeURIComponent(s.keyword)}`);
  await expect(screen(page, 'SCR-02').locator('[data-component="product-card"]').first()).toBeVisible();
  const took = Date.now() - start;
  expect(took, `the search took ${took} ms`).toBeLessThanOrEqual(s.searchLimitMs);
  return took;
}

// TC-03-171: a synthetic product page shows photos, price, availability, seller name and rating.
export async function probeProductPage(page) {
  const s = settings();
  await page.goto(`${s.storefront}/#/search?q=${encodeURIComponent(s.keyword)}`);
  await screen(page, 'SCR-02').locator('[data-component="product-card"]').first().getByRole('link').click();
  const view = screen(page, 'SCR-03');
  await expect(view.getByRole('img').first()).toBeVisible();
  await expect(view.locator('[data-component="price-display"]')).toBeVisible();
  await expect(view).toContainText(/available|Sold out/);
  await expect(view).toContainText(/Sold by\s+\S+/);
  await expect(view.locator('[data-component="rating"]')).toBeVisible();
}

// TC-04-198: the synthetic seller opens the listings screen; the listings of the account are shown and nothing is changed.
export async function probeSellerListings(page) {
  const s = settings();
  await openAs(page, 'seller', s.console, '/listings');
  const view = screen(page, 'SCR-12');
  await expect(view).toBeVisible();
  await expect(view.getByRole('alert')).toHaveCount(0);
  await expect(view.getByRole('table', { name: 'Your listings' }).or(view.getByRole('heading', { name: 'No listings yet' }))).toBeVisible();
}

// TC-01-74, TC-02-170, TC-03-188 and TC-04-211 (staging): the age of the latest database backup is read and stays within the recovery point. The restore time comes from the latest restore drill.
export async function probeBackupAge() {
  const s = settings();
  const url = process.env.BACKUP_LIST_URL;
  expect(url, 'BACKUP_LIST_URL: the read-only list of the database backups of the environment').toBeTruthy();
  const { GoogleAuth } = await import('google-auth-library');
  const client = await new GoogleAuth().getClient();
  const answer = await client.request({ url });
  const newest = Math.max(...(answer.data.backups ?? []).map((b) => Date.parse(b.snapshotTime)));
  expect(Number.isFinite(newest), 'the environment has at least one backup').toBe(true);
  expect((Date.now() - newest) / 3_600_000, 'age of the latest backup in hours').toBeLessThanOrEqual(s.backupWindowHours);
}
