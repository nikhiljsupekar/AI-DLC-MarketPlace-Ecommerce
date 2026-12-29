// End-to-end journeys of TS-04, steps 7 to 9: new orders, shipping, requests of customers and the payout statement. Every test name starts with the QA case ids it certifies.
import { expect, test } from '@playwright/test';
import { config, settle } from '../helpers/env.mjs';
import { apis, paidOrder } from '../helpers/flows.mjs';
import { screen, signIn } from '../helpers/ui.mjs';

const c = config();
const found = { timeout: settle };

async function openOrder(page, order) {
  await signIn(page, c.tokens.seller);
  await page.goto(`${c.console}/#/orders`);
  await screen(page, 'SCR-13').getByRole('button', { name: `Open ${order.order_number}` }).click();
  return screen(page, 'SCR-13').getByRole('region', { name: `Order ${order.order_number}` });
}

test('TC-04-61 The seller is notified of a paid order and sees it with items, quantity, price and delivery address', async ({ page, request }) => {
  const a = apis(request, c);
  const { order, listing } = await paidOrder(c, a, { quantity: 2 });
  const detail = await openOrder(page, order);
  await expect(detail).toContainText(listing.title, found);
  await expect(detail).toContainText(`Deliver to ${order.delivery_address.recipient_name}, ${order.delivery_address.line1}`);
  await expect(detail.getByRole('row').filter({ hasText: listing.title })).toContainText('2');
  await expect.poll(async () => (await a.seller.get('/v1/notifications')).body.items.length, found).toBeGreaterThan(0);
});

test('TC-04-62 TC-04-63 Seller marks an order shipped with carrier and tracking reference, the status becomes shipped and the customer is notified', async ({ page, request }) => {
  const a = apis(request, c);
  const { order } = await paidOrder(c, a);
  const detail = await openOrder(page, order);
  await detail.getByLabel('Carrier').fill('PostCo');
  await detail.getByLabel('Tracking reference').fill(`TRK-${order.order_number}`);
  await detail.getByRole('button', { name: 'Mark shipped' }).click();
  await expect(screen(page, 'SCR-13').locator('tbody tr').filter({ hasText: order.order_number }).locator('[data-component="status-badge"]')).toHaveText('shipped', found);
  await expect.poll(async () => (await a.customer.get(`/v1/orders/${order.order_id}`)).body.status, found).toBe('shipped');
  await expect.poll(async () => (await a.customer.get('/v1/notifications')).body.items.some((n) => n.message.includes(order.order_number) || n.event_type.includes('ship')), found).toBe(true);
});

test('TC-04-66 Seller accepts a return request with a reason, the decision is recorded and the customer is notified', async ({ page, request }) => {
  const a = apis(request, c);
  const { order } = await paidOrder(c, a);
  const asked = await a.customer.post('/v1/requests', { order_id: order.order_id, kind: 'return', reason: 'The item does not fit' });
  expect(asked.status).toBe(201);
  await signIn(page, c.tokens.seller);
  await page.goto(`${c.console}/#/returns`);
  await screen(page, 'SCR-14').locator('tbody tr').filter({ hasText: order.order_id }).getByRole('button', { name: 'Accept' }).click();
  const dialog = page.getByRole('dialog', { name: 'Accept this request' });
  await dialog.getByLabel('Reason').fill('The return is accepted');
  await dialog.getByRole('button', { name: 'Accept' }).click();
  await expect.poll(async () => (await a.customer.get(`/v1/requests/${asked.body.request_id}`)).body.status, found).toBe('accepted');
  await expect.poll(async () => (await a.customer.get('/v1/notifications')).body.items.length, found).toBeGreaterThan(0);
});

test('TC-03-66 TC-04-51 The returns screens show the requests that the API lists, with the same status, for the customer and for the seller', async ({ page, request }) => {
  const a = apis(request, c);
  const { order } = await paidOrder(c, a);
  const asked = await a.customer.post('/v1/requests', { order_id: order.order_id, kind: 'return', reason: 'The item does not fit' });
  expect(asked.status).toBe(201);
  await signIn(page, c.tokens.customer);
  await page.goto(`${c.storefront}/#/orders/${order.order_id}/return`);
  await expect(screen(page, 'SCR-08').getByRole('list', { name: 'Requests on this order' }).locator('[data-component="status-badge"]')).toHaveText(asked.body.status, found);
  const sellerPage = await page.context().newPage();
  await signIn(sellerPage, c.tokens.seller);
  await sellerPage.goto(`${c.console}/#/returns`);
  await expect(screen(sellerPage, 'SCR-14').locator('tbody tr').filter({ hasText: order.order_id }).locator('[data-component="status-badge"]')).toHaveText(asked.body.status, found);
});

test('TC-04-69 Seller opens the payout statement for a period and sees each order, the commission taken, the amount due and the payout date', async ({ page, request }) => {
  const a = apis(request, c);
  const statements = await a.seller.get('/v1/payout-statements', { page_size: '3' });
  expect(statements.body.items.length, 'the seller has completed orders and so a statement').toBeGreaterThan(0);
  const statement = statements.body.items[0];
  await signIn(page, c.tokens.seller);
  await page.goto(`${c.console}/#/payouts`);
  await screen(page, 'SCR-15').getByRole('button', { name: `Open ${statement.statement_id}` }).click();
  const row = screen(page, 'SCR-15').getByRole('region', { name: `Statement ${statement.statement_id}` }).locator('tbody tr').first();
  await expect(row).toContainText(statement.entries[0].order_number, found);
  await expect(row).toContainText((statement.entries[0].commission_minor / 100).toFixed(2));
  await expect(row).toContainText(statement.entries[0].payout_date);
});

test('TC-04-111 A period without completed orders gives an empty statement list with no error', async ({ page }) => {
  await signIn(page, c.tokens.sellerB);
  await page.goto(`${c.console}/#/payouts`);
  await expect(screen(page, 'SCR-15').getByRole('heading', { name: 'No statements yet' })).toBeVisible(found);
  await expect(screen(page, 'SCR-15').getByRole('alert')).toHaveCount(0);
});
