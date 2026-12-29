// Contract replay of the storefront browse screens (SCR-01 to SCR-03). Ids RP-<operationId>-<n>.
import { expect, test } from '@playwright/test';
import { config } from '../helpers/env.mjs';
import { fixture, serve } from '../helpers/replay.mjs';
import { screen } from '../helpers/ui.mjs';

const c = config();

test('RP-listCategories-1 The category screen shows the empty state for the recorded empty category list', async ({ page }) => {
  await serve(page, ['listCategories', 'listProducts']);
  await page.goto(`${c.storefront}/#/`);
  await expect(screen(page, 'SCR-01')).toBeVisible();
  await expect(screen(page, 'SCR-01').getByRole('heading', { name: 'No categories yet' })).toBeVisible();
});

test('RP-listProducts-1 The search screen lists the recorded product with its title, price and seller', async ({ page }) => {
  const product = fixture('listProducts').response.body.items[0];
  await serve(page, ['listProducts']);
  await page.goto(`${c.storefront}/#/search?q=Lamp`);
  const card = screen(page, 'SCR-02').locator('[data-component="product-card"]');
  await expect(card).toHaveCount(1);
  await expect(card).toContainText(product.title);
  await expect(card).toContainText(product.seller.display_name);
  await expect(card).toContainText('20.00');
  await expect(screen(page, 'SCR-02')).toContainText('1 products');
});

test('RP-getProduct-1 The product page shows the recorded title, description, availability and seller', async ({ page }) => {
  const product = fixture('getProduct').response.body;
  await serve(page, ['getProduct', 'getReputation']);
  await page.goto(`${c.storefront}/#/product/${product.product_id}`);
  const view = screen(page, 'SCR-03');
  await expect(view.getByRole('heading', { name: product.title })).toBeVisible();
  await expect(view).toContainText(product.description);
  await expect(view).toContainText(`${product.available_quantity} available`);
  await expect(view).toContainText(product.seller.display_name);
  await expect(view.getByRole('img', { name: product.photos[0].alt_text })).toBeVisible();
});

test('RP-getReputation-1 The product page shows the average rating and the count of the recorded reputation', async ({ page }) => {
  const product = fixture('getProduct').response.body;
  const reputation = fixture('getReputation').response.body;
  await serve(page, ['getProduct', 'getReputation']);
  await page.goto(`${c.storefront}/#/product/${product.product_id}`);
  await expect(screen(page, 'SCR-03').locator('[data-component="rating"]')).toHaveText(`${reputation.average_rating} of 5 (${reputation.rating_count})`);
});
