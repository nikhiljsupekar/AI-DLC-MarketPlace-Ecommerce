// End-to-end journeys of TS-03, steps 4 to 6: cart, account and checkout. Every test name starts with the QA case ids it certifies.
import { expect, test } from '@playwright/test';
import { uniq } from '../helpers/api.mjs';
import { config, settle } from '../helpers/env.mjs';
import { ADDRESS, addToCart, apis, confirmPayment, emptyCart, publishedListing } from '../helpers/flows.mjs';
import { screen, signIn } from '../helpers/ui.mjs';

const c = config();
const found = { timeout: settle };

test('TC-03-50 Customer adds a product to the cart and sees it grouped by seller; a quantity above the stock names the maximum', async ({ page, request }) => {
  const a = apis(request, c);
  const listing = await publishedListing(a, { title: uniq('Cart lamp'), stock: 3 });
  await signIn(page, c.tokens.customer);
  await emptyCart(a.customer);
  await page.goto(`${c.storefront}/#/product/${listing.listing_id}`);
  await screen(page, 'SCR-03').getByRole('button', { name: 'Add to cart' }).click();
  await expect(screen(page, 'SCR-03').getByRole('alert').filter({ hasText: 'Added to your cart.' })).toBeVisible(found);
  await page.goto(`${c.storefront}/#/cart`);
  const section = screen(page, 'SCR-04').getByRole('region', { name: /^Items from / });
  await expect(section).toHaveCount(1);
  await expect(section.locator('[data-component="cart-line-item"]')).toContainText(listing.title);
  await expect(screen(page, 'SCR-04').locator('[data-component="order-summary"]')).toContainText('25.00');
  await section.getByLabel('Quantity').fill('99');
  await expect(screen(page, 'SCR-04').getByRole('alert')).toContainText('3');
});

test('TC-03-53 Customer registers with an email and password, confirms the email and signs in', async ({ page }) => {
  const email = `${uniq('customer').replace(/\s/g, '-')}@example.test`;
  const code = process.env.E2E_CONFIRMATION_CODE;
  expect(code, 'E2E_CONFIRMATION_CODE: the code that the delivery double of the environment sent to the synthetic address').toBeTruthy();
  await page.goto(`${c.storefront}/#/sign-in`);
  const view = screen(page, 'SCR-05');
  await view.getByRole('button', { name: 'Create an account' }).click();
  await view.getByLabel('Email address').fill(email);
  await view.getByLabel('Password').fill(process.env.E2E_NEW_PASSWORD ?? '');
  await view.getByLabel('Name').fill('Synthetic Customer');
  await view.getByRole('button', { name: 'Create account' }).click();
  await view.getByLabel('Confirmation code').fill(code);
  await view.getByRole('button', { name: 'Confirm and sign in' }).click();
  await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible(found);
});

test('TC-03-55 TC-03-56 Customer pays at checkout and sees the confirmation with the order number; the payment is taken once and the stock is reduced', async ({ page, request }) => {
  const a = apis(request, c);
  const listing = await publishedListing(a, { title: uniq('Pay lamp'), stock: 3 });
  await addToCart(a.customer, listing.listing_id, 2);
  await signIn(page, c.tokens.customer);
  await page.goto(`${c.storefront}/#/checkout`);
  const view = screen(page, 'SCR-06');
  await view.getByLabel('Recipient name').fill(ADDRESS.recipient_name);
  await view.getByLabel('Address line 1').fill(ADDRESS.line1);
  await view.getByLabel('City').fill(ADDRESS.city);
  await view.getByLabel('Postal code').fill(ADDRESS.postal_code);
  await view.getByLabel('Country code').fill(ADDRESS.country);
  const started = page.waitForResponse((r) => r.url().endsWith('/v1/orders') && r.request().method() === 'POST');
  await view.getByRole('button', { name: 'Pay now' }).click();
  const { payment_id: paymentId } = await (await started).json();
  await confirmPayment(c, a.anonymous, paymentId, a.customer);
  await page.goto(`${c.storefront}/#/checkout/return`);
  await expect(screen(page, 'SCR-06').getByRole('alert')).toContainText(/Your order number is ORD-/, found);
  const payment = await a.customer.get(`/v1/payments/${paymentId}`);
  expect(payment.body.status).toBe('confirmed');
  await expect.poll(async () => (await a.seller.get(`/v1/stocks/${listing.listing_id}`)).body.available_quantity, found).toBe(1);
});

test('TC-03-82 An expired token sends the customer to sign in and the cart is intact after signing in again', async ({ page, request }) => {
  const a = apis(request, c);
  const listing = await publishedListing(a, { title: uniq('Cart keep lamp') });
  await addToCart(a.customer, listing.listing_id, 2);
  await signIn(page, c.tokens.expired);
  await page.goto(`${c.storefront}/#/cart`);
  await expect(screen(page, 'SCR-05'), 'the expired token sends the customer to the sign-in screen').toBeVisible();
  await page.evaluate((token) => sessionStorage.setItem('marketplace.token', token), c.tokens.customer);
  await page.goto(`${c.storefront}/#/cart`);
  await expect(screen(page, 'SCR-04').locator('[data-component="cart-line-item"]')).toContainText(listing.title, found);
});

test('TC-03-90 Checkout shows a waiting state until the payment is confirmed and then the confirmation with the order number', async ({ page, request }) => {
  const a = apis(request, c);
  const listing = await publishedListing(a, { title: uniq('Wait lamp') });
  await addToCart(a.customer, listing.listing_id, 1);
  await signIn(page, c.tokens.customer);
  await page.goto(`${c.storefront}/#/checkout`);
  for (const [label, value] of [['Recipient name', ADDRESS.recipient_name], ['Address line 1', ADDRESS.line1], ['City', ADDRESS.city], ['Postal code', ADDRESS.postal_code], ['Country code', ADDRESS.country]]) await screen(page, 'SCR-06').getByLabel(label).fill(value);
  const started = page.waitForResponse((r) => r.url().endsWith('/v1/orders') && r.request().method() === 'POST');
  await screen(page, 'SCR-06').getByRole('button', { name: 'Pay now' }).click();
  const { payment_id: paymentId } = await (await started).json();
  await page.goto(`${c.storefront}/#/checkout/return`);
  await expect(screen(page, 'SCR-06').getByRole('alert')).toContainText('waiting for the payment provider');
  await confirmPayment(c, a.anonymous, paymentId, a.customer);
  await screen(page, 'SCR-06').getByRole('button', { name: 'Check again' }).click();
  await expect(screen(page, 'SCR-06').getByRole('alert')).toContainText(/Your order number is ORD-/, found);
});
