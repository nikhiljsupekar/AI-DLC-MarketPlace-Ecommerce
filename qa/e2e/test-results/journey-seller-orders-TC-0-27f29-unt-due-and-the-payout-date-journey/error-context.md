# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: journey-seller-orders.spec.mjs >> TC-04-69 Seller opens the payout statement for a period and sees each order, the commission taken, the amount due and the payout date
- Location: tests\journey-seller-orders.spec.mjs:68:1

# Error details

```
Error: the seller has completed orders and so a statement

expect(received).toBeGreaterThan(expected)

Expected: > 0
Received:   0
```

# Test source

```ts
  1  | // End-to-end journeys of TS-04, steps 7 to 9: new orders, shipping, requests of customers and the payout statement. Every test name starts with the QA case ids it certifies.
  2  | import { expect, test } from '@playwright/test';
  3  | import { config, settle } from '../helpers/env.mjs';
  4  | import { apis, paidOrder } from '../helpers/flows.mjs';
  5  | import { screen, signIn } from '../helpers/ui.mjs';
  6  | 
  7  | const c = config();
  8  | const found = { timeout: settle };
  9  | 
  10 | async function openOrder(page, order) {
  11 |   await signIn(page, c.tokens.seller);
  12 |   await page.goto(`${c.console}/#/orders`);
  13 |   await screen(page, 'SCR-13').getByRole('button', { name: `Open ${order.order_number}` }).click();
  14 |   return screen(page, 'SCR-13').getByRole('region', { name: `Order ${order.order_number}` });
  15 | }
  16 | 
  17 | test('TC-04-61 The seller is notified of a paid order and sees it with items, quantity, price and delivery address', async ({ page, request }) => {
  18 |   const a = apis(request, c);
  19 |   const { order, listing } = await paidOrder(c, a, { quantity: 2 });
  20 |   const detail = await openOrder(page, order);
  21 |   await expect(detail).toContainText(listing.title, found);
  22 |   await expect(detail).toContainText(`Deliver to ${order.delivery_address.recipient_name}, ${order.delivery_address.line1}`);
  23 |   await expect(detail.getByRole('row').filter({ hasText: listing.title })).toContainText('2');
  24 |   await expect.poll(async () => (await a.seller.get('/v1/notifications')).body.items.length, found).toBeGreaterThan(0);
  25 | });
  26 | 
  27 | test('TC-04-62 TC-04-63 Seller marks an order shipped with carrier and tracking reference, the status becomes shipped and the customer is notified', async ({ page, request }) => {
  28 |   const a = apis(request, c);
  29 |   const { order } = await paidOrder(c, a);
  30 |   const detail = await openOrder(page, order);
  31 |   await detail.getByLabel('Carrier').fill('PostCo');
  32 |   await detail.getByLabel('Tracking reference').fill(`TRK-${order.order_number}`);
  33 |   await detail.getByRole('button', { name: 'Mark shipped' }).click();
  34 |   await expect(screen(page, 'SCR-13').locator('tbody tr').filter({ hasText: order.order_number }).locator('[data-component="status-badge"]')).toHaveText('shipped', found);
  35 |   await expect.poll(async () => (await a.customer.get(`/v1/orders/${order.order_id}`)).body.status, found).toBe('shipped');
  36 |   await expect.poll(async () => (await a.customer.get('/v1/notifications')).body.items.some((n) => n.message.includes(order.order_number) || n.event_type.includes('ship')), found).toBe(true);
  37 | });
  38 | 
  39 | test('TC-04-66 Seller accepts a return request with a reason, the decision is recorded and the customer is notified', async ({ page, request }) => {
  40 |   const a = apis(request, c);
  41 |   const { order } = await paidOrder(c, a);
  42 |   const asked = await a.customer.post('/v1/requests', { order_id: order.order_id, kind: 'return', reason: 'The item does not fit' });
  43 |   expect(asked.status).toBe(201);
  44 |   await signIn(page, c.tokens.seller);
  45 |   await page.goto(`${c.console}/#/returns`);
  46 |   await screen(page, 'SCR-14').locator('tbody tr').filter({ hasText: order.order_id }).getByRole('button', { name: 'Accept' }).click();
  47 |   const dialog = page.getByRole('dialog', { name: 'Accept this request' });
  48 |   await dialog.getByLabel('Reason').fill('The return is accepted');
  49 |   await dialog.getByRole('button', { name: 'Accept' }).click();
  50 |   await expect.poll(async () => (await a.customer.get(`/v1/requests/${asked.body.request_id}`)).body.status, found).toBe('accepted');
  51 |   await expect.poll(async () => (await a.customer.get('/v1/notifications')).body.items.length, found).toBeGreaterThan(0);
  52 | });
  53 | 
  54 | test('TC-03-66 TC-04-51 The returns screens show the requests that the API lists, with the same status, for the customer and for the seller', async ({ page, request }) => {
  55 |   const a = apis(request, c);
  56 |   const { order } = await paidOrder(c, a);
  57 |   const asked = await a.customer.post('/v1/requests', { order_id: order.order_id, kind: 'return', reason: 'The item does not fit' });
  58 |   expect(asked.status).toBe(201);
  59 |   await signIn(page, c.tokens.customer);
  60 |   await page.goto(`${c.storefront}/#/orders/${order.order_id}/return`);
  61 |   await expect(screen(page, 'SCR-08').getByRole('list', { name: 'Requests on this order' }).locator('[data-component="status-badge"]')).toHaveText(asked.body.status, found);
  62 |   const sellerPage = await page.context().newPage();
  63 |   await signIn(sellerPage, c.tokens.seller);
  64 |   await sellerPage.goto(`${c.console}/#/returns`);
  65 |   await expect(screen(sellerPage, 'SCR-14').locator('tbody tr').filter({ hasText: order.order_id }).locator('[data-component="status-badge"]')).toHaveText(asked.body.status, found);
  66 | });
  67 | 
  68 | test('TC-04-69 Seller opens the payout statement for a period and sees each order, the commission taken, the amount due and the payout date', async ({ page, request }) => {
  69 |   const a = apis(request, c);
  70 |   const statements = await a.seller.get('/v1/payout-statements', { page_size: '3' });
> 71 |   expect(statements.body.items.length, 'the seller has completed orders and so a statement').toBeGreaterThan(0);
     |                                                                                              ^ Error: the seller has completed orders and so a statement
  72 |   const statement = statements.body.items[0];
  73 |   await signIn(page, c.tokens.seller);
  74 |   await page.goto(`${c.console}/#/payouts`);
  75 |   await screen(page, 'SCR-15').getByRole('button', { name: `Open ${statement.statement_id}` }).click();
  76 |   const row = screen(page, 'SCR-15').getByRole('region', { name: `Statement ${statement.statement_id}` }).locator('tbody tr').first();
  77 |   await expect(row).toContainText(statement.entries[0].order_number, found);
  78 |   await expect(row).toContainText((statement.entries[0].commission_minor / 100).toFixed(2));
  79 |   await expect(row).toContainText(statement.entries[0].payout_date);
  80 | });
  81 | 
  82 | test('TC-04-111 A period without completed orders gives an empty statement list with no error', async ({ page }) => {
  83 |   await signIn(page, c.tokens.sellerB);
  84 |   await page.goto(`${c.console}/#/payouts`);
  85 |   await expect(screen(page, 'SCR-15').getByRole('heading', { name: 'No statements yet' })).toBeVisible(found);
  86 |   await expect(screen(page, 'SCR-15').getByRole('alert')).toHaveCount(0);
  87 | });
  88 | 
```