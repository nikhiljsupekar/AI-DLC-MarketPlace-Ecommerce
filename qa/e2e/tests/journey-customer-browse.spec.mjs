// End-to-end journeys of TS-03, steps 1 to 3: browse, search, filter and sort, product page. Every test name starts with the QA case ids it certifies;
// a test that carries a staging case and a test case runs on both. The Then outcome is asserted, screens are found by their data-screen marker, nothing waits a fixed time.
import { expect, test } from '@playwright/test';
import { uniq } from '../helpers/api.mjs';
import { config, settle } from '../helpers/env.mjs';
import { apis, publishedListing } from '../helpers/flows.mjs';
import { screen } from '../helpers/ui.mjs';

const c = config();
const found = { timeout: settle };

test('TC-03-38 TC-03-39 Customer browses a category and sees its products with image, title, price and seller name, in pages', async ({ page, request }) => {
  const a = apis(request, c);
  const listing = await publishedListing(a, { title: uniq('Browse lamp') });
  await page.goto(`${c.storefront}/#/category/${listing.category_id}`);
  const card = screen(page, 'SCR-01').locator('[data-component="product-card"]').filter({ hasText: listing.title });
  await expect(card, 'the published product appears in its category').toHaveCount(1, found);
  await expect(card.getByRole('img')).toBeVisible();
  await expect(card.locator('[data-component="price-display"]')).toContainText('25.00');
  await expect(card.locator('.muted').first()).not.toBeEmpty();
  await expect(screen(page, 'SCR-01').getByRole('navigation', { name: 'Pages' })).toBeVisible();
  await expect(screen(page, 'SCR-01').getByText(/\d+ products/)).toBeVisible();
});

test('TC-03-42 TC-03-43 Customer searches by keyword and sees matching products, or a message with a way to broaden the search', async ({ page, request }) => {
  const a = apis(request, c);
  const word = uniq('keyword').replace(/\s/g, '');
  const listing = await publishedListing(a, { title: `Search lamp ${word}` });
  await page.goto(`${c.storefront}/#/`);
  await page.getByRole('searchbox', { name: 'Search products' }).fill(word);
  await page.getByRole('button', { name: 'Search' }).click();
  await expect(screen(page, 'SCR-02').locator('[data-component="product-card"]').filter({ hasText: listing.title })).toHaveCount(1, found);
  await page.getByRole('searchbox', { name: 'Search products' }).fill('zzqxnomatchzz');
  await page.getByRole('button', { name: 'Search' }).click();
  await expect(screen(page, 'SCR-02').getByRole('heading', { name: 'No products match' })).toBeVisible();
  await expect(screen(page, 'SCR-02').getByRole('link', { name: 'Browse categories' })).toBeVisible();
});

test('TC-03-44 Customer applies a price range and a sort order and the list shows only matching products in that order', async ({ page, request }) => {
  const a = apis(request, c);
  const word = uniq('range').replace(/\s/g, '');
  const cheap = await publishedListing(a, { title: `Range cheap ${word}`, price: 1000 });
  const dear = await publishedListing(a, { title: `Range dear ${word}`, price: 3000 });
  await page.goto(`${c.storefront}/#/search?q=${word}`);
  const cards = screen(page, 'SCR-02').locator('[data-component="product-card"]');
  await expect(cards).toHaveCount(2, found);
  await screen(page, 'SCR-02').getByLabel('Sort by').selectOption('price_desc');
  await screen(page, 'SCR-02').getByRole('button', { name: 'Apply' }).click();
  await expect(cards.first()).toContainText(dear.title);
  await screen(page, 'SCR-02').getByLabel('Sort by').selectOption('price_asc');
  await screen(page, 'SCR-02').getByLabel('Lowest price').fill('20');
  await screen(page, 'SCR-02').getByRole('button', { name: 'Apply' }).click();
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toContainText(dear.title);
  await expect(screen(page, 'SCR-02')).not.toContainText(cheap.title);
});

test('TC-03-47 Customer opens a product page and sees photos, description, price, availability and the seller name', async ({ page, request }) => {
  const a = apis(request, c);
  const listing = await publishedListing(a, { title: uniq('Product lamp'), stock: 4 });
  await page.goto(`${c.storefront}/#/product/${listing.listing_id}`);
  const view = screen(page, 'SCR-03');
  await expect(view.getByRole('heading', { name: listing.title }), 'the product page opens by the listing id').toBeVisible(found);
  await expect(view.getByRole('img').first()).toBeVisible();
  await expect(view).toContainText(listing.description);
  await expect(view.locator('[data-component="price-display"]')).toContainText('25.00');
  await expect(view).toContainText('4 available');
  await expect(view).toContainText(/Sold by\s+\S+/);
});

test('TC-03-48 Customer sees the average rating and the count of ratings of the seller on the product page', async ({ page, request }) => {
  const a = apis(request, c);
  const listing = await publishedListing(a, { title: uniq('Rated lamp') });
  const product = await a.anonymous.get(`/v1/products/${listing.listing_id}`);
  expect(product.status).toBe(200);
  const reputation = await a.customer.get(`/v1/reputations/${product.body.seller.seller_id}`);
  expect(reputation.status).toBe(200);
  if (reputation.body.rating_count === 0) test.info().annotations.push({ type: 'given-not-established', description: 'the seller has no rated order yet (no order can become delivered, gap G-17); the screen is compared with the API only' });
  await page.goto(`${c.storefront}/#/product/${listing.listing_id}`);
  const rating = screen(page, 'SCR-03').locator('[data-component="rating"]');
  const expected = reputation.body.rating_count === 0 ? 'No ratings yet' : `${reputation.body.average_rating} of 5 (${reputation.body.rating_count})`;
  await expect(rating).toHaveText(expected, found);
});

test('TC-03-70 A category without products shows the empty state and no error', async ({ page, request }) => {
  const a = apis(request, c);
  const created = await a.operator.post('/v1/categories', { name: uniq('Empty category') });
  expect(created.status).toBe(201);
  await page.goto(`${c.storefront}/#/category/${created.body.category_id}`);
  await expect(screen(page, 'SCR-01').getByRole('heading', { name: 'Nothing here yet' })).toBeVisible(found);
  await expect(screen(page, 'SCR-01').getByRole('alert')).toHaveCount(0);
});
