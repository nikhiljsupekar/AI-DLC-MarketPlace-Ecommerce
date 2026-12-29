// Non-functional end-to-end cases that are measured through the screens: accessibility checks, responsive layout, page load time and the scope guard of the deferred support console.
// Automated accessibility checks find only some problems; the README says that a human review remains. Every test name starts with the QA case ids it certifies.
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { config, percentile, settle } from '../helpers/env.mjs';
import { apis, publishedListing } from '../helpers/flows.mjs';
import { screen, signIn } from '../helpers/ui.mjs';

const c = config();
const found = { timeout: settle };
const RULES = ['color-contrast', 'target-size'];
const SAMPLES = Number(process.env.E2E_LOAD_SAMPLES ?? 20);

async function scan(page, base, route, marker) {
  await page.goto(`${base}/#${route}`);
  await expect(screen(page, marker)).toBeVisible(found);
  const result = await new AxeBuilder({ page }).withRules(RULES).analyze();
  return result.violations.map((v) => `${route}: ${v.id} on ${v.nodes.length} element(s)`);
}

async function noOverflow(page, base, route, marker, widths) {
  const failures = [];
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`${base}/#${route}`);
    await expect(screen(page, marker)).toBeVisible(found);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (overflow > 0) failures.push(`${route} at ${width} px overflows by ${overflow} px`);
  }
  return failures;
}

const OPERATOR_SCREENS = [['/applications', 'SCR-17'], ['/removals', 'SCR-18'], ['/categories', 'SCR-16'], ['/disputes', 'SCR-19'], ['/dashboard', 'SCR-20']];
const SELLER_SCREENS = [['/register', 'SCR-10'], ['/listings', 'SCR-12'], ['/listings/new', 'SCR-11'], ['/orders', 'SCR-13'], ['/returns', 'SCR-14'], ['/payouts', 'SCR-15']];
const STOREFRONT_SCREENS = [['/', 'SCR-01'], ['/search', 'SCR-02'], ['/sign-in', 'SCR-05'], ['/cart', 'SCR-04'], ['/orders', 'SCR-07']];
const WIDTHS = [360, 768, 1920];

test('TC-02-168 The operator screens and the reason dialogs have no contrast or target-size failures and work with the keyboard alone', async ({ page }) => {
  await signIn(page, c.tokens.operator);
  const failures = [];
  for (const [route, marker] of OPERATOR_SCREENS) failures.push(...(await scan(page, c.console, route, marker)));
  await page.goto(`${c.console}/#/categories`);
  await page.getByLabel('New rate in percent').fill('11');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Change commission' })).toBeFocused();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Change the commission' });
  await expect(dialog).toBeVisible();
  failures.push(...(await new AxeBuilder({ page }).withRules(RULES).analyze()).violations.map((v) => `reason dialog: ${v.id}`));
  await page.keyboard.press('Escape');
  await expect(dialog, 'Escape closes the reason dialog').toHaveCount(0);
  expect(failures).toEqual([]);
});

test('TC-04-209 The seller screens have no contrast or target-size failures and work with the keyboard alone', async ({ page }) => {
  await signIn(page, c.tokens.seller);
  const failures = [];
  for (const [route, marker] of SELLER_SCREENS) failures.push(...(await scan(page, c.console, route, marker)));
  await page.goto(`${c.console}/#/listings/new`);
  await page.getByLabel('Title').focus();
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Description')).toBeFocused();
  expect(failures).toEqual([]);
});

test('TC-03-185 The storefront screens have no contrast or target-size failures and work with the keyboard alone', async ({ page }) => {
  await signIn(page, c.tokens.customer);
  const failures = [];
  for (const [route, marker] of STOREFRONT_SCREENS) failures.push(...(await scan(page, c.storefront, route, marker)));
  await page.goto(`${c.storefront}/#/`);
  await page.getByRole('link', { name: 'Skip to main content' }).focus();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('searchbox', { name: 'Search products' })).toBeFocused();
  await page.keyboard.type('lamp');
  await page.keyboard.press('Enter');
  await expect(screen(page, 'SCR-02')).toBeVisible(found);
  expect(failures).toEqual([]);
});

test('TC-02-169 TC-04-210 The console screens show no horizontal scrolling from 360 px to 1920 px', async ({ page }) => {
  const failures = [];
  await signIn(page, c.tokens.operator);
  for (const [route, marker] of OPERATOR_SCREENS) failures.push(...(await noOverflow(page, c.console, route, marker, WIDTHS)));
  const seller = await page.context().newPage();
  await signIn(seller, c.tokens.seller);
  for (const [route, marker] of SELLER_SCREENS) failures.push(...(await noOverflow(seller, c.console, route, marker, WIDTHS)));
  expect(failures).toEqual([]);
});

test('TC-03-186 The storefront screens show no horizontal scrolling from 360 px to 1920 px', async ({ page }) => {
  await signIn(page, c.tokens.customer);
  const failures = [];
  for (const [route, marker] of STOREFRONT_SCREENS) failures.push(...(await noOverflow(page, c.storefront, route, marker, WIDTHS)));
  expect(failures).toEqual([]);
});

async function loadTimes(page, base, route, marker) {
  const times = [];
  for (let i = 0; i < SAMPLES; i += 1) {
    const start = Date.now();
    await page.goto(`${base}/#${route}`);
    await page.reload();
    await expect(screen(page, marker)).toBeVisible(found);
    times.push(Date.now() - start);
  }
  return times;
}

test('TC-03-173 The category, search and product pages appear within 2 seconds for 95% of loads', async ({ page, request }) => {
  const listing = await publishedListing(apis(request, c), {});
  const times = [];
  for (const [route, marker] of [[`/category/${listing.category_id}`, 'SCR-01'], ['/search?q=lamp', 'SCR-02'], [`/product/${listing.listing_id}`, 'SCR-03']]) times.push(...(await loadTimes(page, c.storefront, route, marker)));
  expect(percentile(times, 95), `95th percentile of ${times.length} loads: ${times.join(', ')} ms (a single-user sample; the ramp to 500 concurrent users belongs to the load plan)`).toBeLessThanOrEqual(2000);
});

test('TC-02-159 TC-04-200 The console pages appear within 2 seconds for 95% of loads', async ({ page }) => {
  await signIn(page, c.tokens.seller);
  const times = [];
  for (const [route, marker] of [['/listings', 'SCR-12'], ['/orders', 'SCR-13']]) times.push(...(await loadTimes(page, c.console, route, marker)));
  expect(percentile(times, 95), `95th percentile of ${times.length} loads: ${times.join(', ')} ms (a single-user sample)`).toBeLessThanOrEqual(2000);
});

test('TC-02-160 The dashboard figures appear within 3 seconds for 95% of loads', async ({ page }) => {
  await signIn(page, c.tokens.operator);
  const times = await loadTimes(page, c.console, '/dashboard', 'SCR-20');
  expect(percentile(times, 95), `95th percentile of ${times.length} loads: ${times.join(', ')} ms (the 3 second target is an assumption)`).toBeLessThanOrEqual(3000);
});

test('TC-01-02 TC-01-68 No console role offers a case queue or an agent screen', async ({ page }) => {
  for (const [token, label] of [[c.tokens.seller, 'seller'], [c.tokens.operator, 'operator']]) {
    const own = await page.context().newPage();
    await signIn(own, token);
    await own.goto(`${c.console}/#/`);
    const navigation = own.getByRole('navigation', { name: 'Console' });
    await expect(navigation, `${label} console navigation`).toBeVisible(found);
    const links = await navigation.getByRole('link').allTextContents();
    expect(links.filter((text) => /case|queue|agent/i.test(text)), `${label} navigation entries about a case queue`).toEqual([]);
    await own.goto(`${c.console}/#/cases`);
    await expect(own.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  }
});
