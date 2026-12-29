# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: journey-customer-cart.spec.mjs >> TC-03-53 Customer registers with an email and password, confirms the email and signs in
- Location: tests\journey-customer-cart.spec.mjs:28:1

# Error details

```
Error: E2E_CONFIRMATION_CODE: the code that the delivery double of the environment sent to the synthetic address

expect(received).toBeTruthy()

Received: undefined
```

# Test source

```ts
  1  | // End-to-end journeys of TS-03, steps 4 to 6: cart, account and checkout. Every test name starts with the QA case ids it certifies.
  2  | import { expect, test } from '@playwright/test';
  3  | import { uniq } from '../helpers/api.mjs';
  4  | import { config, settle } from '../helpers/env.mjs';
  5  | import { ADDRESS, addToCart, apis, confirmPayment, emptyCart, publishedListing } from '../helpers/flows.mjs';
  6  | import { screen, signIn } from '../helpers/ui.mjs';
  7  | 
  8  | const c = config();
  9  | const found = { timeout: settle };
  10 | 
  11 | test('TC-03-50 Customer adds a product to the cart and sees it grouped by seller; a quantity above the stock names the maximum', async ({ page, request }) => {
  12 |   const a = apis(request, c);
  13 |   const listing = await publishedListing(a, { title: uniq('Cart lamp'), stock: 3 });
  14 |   await signIn(page, c.tokens.customer);
  15 |   await emptyCart(a.customer);
  16 |   await page.goto(`${c.storefront}/#/product/${listing.listing_id}`);
  17 |   await screen(page, 'SCR-03').getByRole('button', { name: 'Add to cart' }).click();
  18 |   await expect(screen(page, 'SCR-03').getByRole('alert').filter({ hasText: 'Added to your cart.' })).toBeVisible(found);
  19 |   await page.goto(`${c.storefront}/#/cart`);
  20 |   const section = screen(page, 'SCR-04').getByRole('region', { name: /^Items from / });
  21 |   await expect(section).toHaveCount(1);
  22 |   await expect(section.locator('[data-component="cart-line-item"]')).toContainText(listing.title);
  23 |   await expect(screen(page, 'SCR-04').locator('[data-component="order-summary"]')).toContainText('25.00');
  24 |   await section.getByLabel('Quantity').fill('99');
  25 |   await expect(screen(page, 'SCR-04').getByRole('alert')).toContainText('3');
  26 | });
  27 | 
  28 | test('TC-03-53 Customer registers with an email and password, confirms the email and signs in', async ({ page }) => {
  29 |   const email = `${uniq('customer').replace(/\s/g, '-')}@example.test`;
  30 |   const code = process.env.E2E_CONFIRMATION_CODE;
> 31 |   expect(code, 'E2E_CONFIRMATION_CODE: the code that the delivery double of the environment sent to the synthetic address').toBeTruthy();
     |                                                                                                                             ^ Error: E2E_CONFIRMATION_CODE: the code that the delivery double of the environment sent to the synthetic address
  32 |   await page.goto(`${c.storefront}/#/sign-in`);
  33 |   const view = screen(page, 'SCR-05');
  34 |   await view.getByRole('button', { name: 'Create an account' }).click();
  35 |   await view.getByLabel('Email address').fill(email);
  36 |   await view.getByLabel('Password').fill(process.env.E2E_NEW_PASSWORD ?? '');
  37 |   await view.getByLabel('Name').fill('Synthetic Customer');
  38 |   await view.getByRole('button', { name: 'Create account' }).click();
  39 |   await view.getByLabel('Confirmation code').fill(code);
  40 |   await view.getByRole('button', { name: 'Confirm and sign in' }).click();
  41 |   await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible(found);
  42 | });
  43 | 
  44 | test('TC-03-55 TC-03-56 Customer pays at checkout and sees the confirmation with the order number; the payment is taken once and the stock is reduced', async ({ page, request }) => {
  45 |   const a = apis(request, c);
  46 |   const listing = await publishedListing(a, { title: uniq('Pay lamp'), stock: 3 });
  47 |   await addToCart(a.customer, listing.listing_id, 2);
  48 |   await signIn(page, c.tokens.customer);
  49 |   await page.goto(`${c.storefront}/#/checkout`);
  50 |   const view = screen(page, 'SCR-06');
  51 |   await view.getByLabel('Recipient name').fill(ADDRESS.recipient_name);
  52 |   await view.getByLabel('Address line 1').fill(ADDRESS.line1);
  53 |   await view.getByLabel('City').fill(ADDRESS.city);
  54 |   await view.getByLabel('Postal code').fill(ADDRESS.postal_code);
  55 |   await view.getByLabel('Country code').fill(ADDRESS.country);
  56 |   const started = page.waitForResponse((r) => r.url().endsWith('/v1/orders') && r.request().method() === 'POST');
  57 |   await view.getByRole('button', { name: 'Pay now' }).click();
  58 |   const { payment_id: paymentId } = await (await started).json();
  59 |   await confirmPayment(c, a.anonymous, paymentId, a.customer);
  60 |   await page.goto(`${c.storefront}/#/checkout/return`);
  61 |   await expect(screen(page, 'SCR-06').getByRole('alert')).toContainText(/Your order number is ORD-/, found);
  62 |   const payment = await a.customer.get(`/v1/payments/${paymentId}`);
  63 |   expect(payment.body.status).toBe('confirmed');
  64 |   await expect.poll(async () => (await a.seller.get(`/v1/stocks/${listing.listing_id}`)).body.available_quantity, found).toBe(1);
  65 | });
  66 | 
  67 | test('TC-03-82 An expired token sends the customer to sign in and the cart is intact after signing in again', async ({ page, request }) => {
  68 |   const a = apis(request, c);
  69 |   const listing = await publishedListing(a, { title: uniq('Cart keep lamp') });
  70 |   await addToCart(a.customer, listing.listing_id, 2);
  71 |   await signIn(page, c.tokens.expired);
  72 |   await page.goto(`${c.storefront}/#/cart`);
  73 |   await expect(screen(page, 'SCR-05'), 'the expired token sends the customer to the sign-in screen').toBeVisible();
  74 |   await page.evaluate((token) => sessionStorage.setItem('marketplace.token', token), c.tokens.customer);
  75 |   await page.goto(`${c.storefront}/#/cart`);
  76 |   await expect(screen(page, 'SCR-04').locator('[data-component="cart-line-item"]')).toContainText(listing.title, found);
  77 | });
  78 | 
  79 | test('TC-03-90 Checkout shows a waiting state until the payment is confirmed and then the confirmation with the order number', async ({ page, request }) => {
  80 |   const a = apis(request, c);
  81 |   const listing = await publishedListing(a, { title: uniq('Wait lamp') });
  82 |   await addToCart(a.customer, listing.listing_id, 1);
  83 |   await signIn(page, c.tokens.customer);
  84 |   await page.goto(`${c.storefront}/#/checkout`);
  85 |   for (const [label, value] of [['Recipient name', ADDRESS.recipient_name], ['Address line 1', ADDRESS.line1], ['City', ADDRESS.city], ['Postal code', ADDRESS.postal_code], ['Country code', ADDRESS.country]]) await screen(page, 'SCR-06').getByLabel(label).fill(value);
  86 |   const started = page.waitForResponse((r) => r.url().endsWith('/v1/orders') && r.request().method() === 'POST');
  87 |   await screen(page, 'SCR-06').getByRole('button', { name: 'Pay now' }).click();
  88 |   const { payment_id: paymentId } = await (await started).json();
  89 |   await page.goto(`${c.storefront}/#/checkout/return`);
  90 |   await expect(screen(page, 'SCR-06').getByRole('alert')).toContainText('waiting for the payment provider');
  91 |   await confirmPayment(c, a.anonymous, paymentId, a.customer);
  92 |   await screen(page, 'SCR-06').getByRole('button', { name: 'Check again' }).click();
  93 |   await expect(screen(page, 'SCR-06').getByRole('alert')).toContainText(/Your order number is ORD-/, found);
  94 | });
  95 | 
```