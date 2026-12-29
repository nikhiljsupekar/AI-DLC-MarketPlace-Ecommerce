// Contract replay of the product page add-to-cart and the cart screen (SCR-03, SCR-04). Ids RP-<operationId>-<n>.
import { expect, test } from '@playwright/test';
import { config } from '../helpers/env.mjs';
import { fixture, serve } from '../helpers/replay.mjs';
import { screen, signIn, unsignedToken } from '../helpers/ui.mjs';

const c = config();
const customer = () => unsignedToken(['customer']);
// The recorded cart that holds one line of two lamps (the response to adding an item).
const cartWithLine = () => fixture('createCartItem').response.body;

test('RP-createCart-1 The cart screen shows the empty state for the recorded new cart', async ({ page }) => {
  await signIn(page, customer());
  await serve(page, ['createCart']);
  await page.goto(`${c.storefront}/#/cart`);
  await expect(screen(page, 'SCR-04').getByRole('heading', { name: 'Your cart is empty' })).toBeVisible();
});

test('RP-getCart-1 The cart screen shows the recorded cart that is read after a change', async ({ page }) => {
  await signIn(page, customer());
  const api = await serve(page, [{ op: 'createCart', body: cartWithLine() }, 'getCart', 'deleteCartItem']);
  await page.goto(`${c.storefront}/#/cart`);
  await expect(screen(page, 'SCR-04').getByRole('button', { name: 'Remove' })).toBeVisible();
  await screen(page, 'SCR-04').getByRole('button', { name: 'Remove' }).click();
  await expect(screen(page, 'SCR-04').getByRole('heading', { name: 'Your cart is empty' })).toBeVisible();
  expect(api.count('getCart')).toBe(1);
});

test('RP-createCartItem-1 The product page confirms that the recorded cart line was added', async ({ page }) => {
  const product = fixture('getProduct').response.body;
  await signIn(page, customer());
  const api = await serve(page, ['getProduct', 'getReputation', 'createCart', 'createCartItem']);
  await page.goto(`${c.storefront}/#/product/${product.product_id}`);
  await screen(page, 'SCR-03').getByRole('button', { name: 'Add to cart' }).click();
  await expect(screen(page, 'SCR-03').getByRole('alert').filter({ hasText: 'Added to your cart.' })).toBeVisible();
  expect(JSON.parse(api.last('createCartItem').body)).toEqual({ listing_id: product.product_id, quantity: 1 });
});

test('RP-updateCartItem-1 The cart screen shows the quantity and the total of the recorded updated cart', async ({ page }) => {
  const updated = fixture('updateCartItem').response.body;
  await signIn(page, customer());
  await serve(page, [{ op: 'createCart', body: cartWithLine() }, { op: 'getCart', body: updated }, 'updateCartItem']);
  await page.goto(`${c.storefront}/#/cart`);
  const line = screen(page, 'SCR-04').locator('[data-component="cart-line-item"]');
  await line.getByLabel('Quantity').fill('3');
  await expect(line.getByLabel('Quantity')).toHaveValue(String(updated.groups[0].lines[0].quantity));
  await expect(screen(page, 'SCR-04').locator('[data-component="order-summary"]')).toContainText('75.00');
});

test('RP-deleteCartItem-1 The cart screen removes the line after the recorded empty answer', async ({ page }) => {
  await signIn(page, customer());
  const api = await serve(page, [{ op: 'createCart', body: cartWithLine() }, 'getCart', 'deleteCartItem']);
  await page.goto(`${c.storefront}/#/cart`);
  await expect(screen(page, 'SCR-04').locator('[data-component="cart-line-item"]')).toHaveCount(1);
  await screen(page, 'SCR-04').getByRole('button', { name: 'Remove' }).click();
  await expect(screen(page, 'SCR-04').locator('[data-component="cart-line-item"]')).toHaveCount(0);
  expect(api.last('deleteCartItem').method).toBe('DELETE');
});
