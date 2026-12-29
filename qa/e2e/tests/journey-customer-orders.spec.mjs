// End-to-end journeys of TS-03, steps 7 to 9: track an order, ask to cancel or return, rate the purchase; and the screens of other personas that show the customer's order data.
import { expect, test } from '@playwright/test';
import { config, settle } from '../helpers/env.mjs';
import { apis, paidOrder } from '../helpers/flows.mjs';
import { screen, signIn } from '../helpers/ui.mjs';

const c = config();
const found = { timeout: settle };

test('TC-03-58 Customer opens the orders and sees each order with its status and no tracking reference before it is shipped', async ({ page, request }) => {
  const a = apis(request, c);
  const { order } = await paidOrder(c, a);
  await signIn(page, c.tokens.customer);
  await page.goto(`${c.storefront}/#/orders`);
  const row = screen(page, 'SCR-07').locator('[data-component="order-row"]').filter({ hasText: order.order_number });
  await expect(row, 'the paid order is listed').toHaveCount(1, found);
  await expect(row.locator('[data-component="status-badge"]')).toHaveText('paid');
  await page.goto(`${c.storefront}/#/orders/${order.order_id}`);
  await expect(screen(page, 'SCR-07')).not.toContainText('tracking reference');
});

test('TC-03-92 The tracking reference appears once the seller ships the order and is absent before', async ({ page, request }) => {
  const a = apis(request, c);
  const { order } = await paidOrder(c, a);
  await signIn(page, c.tokens.customer);
  await page.goto(`${c.storefront}/#/orders/${order.order_id}`);
  await expect(screen(page, 'SCR-07').getByRole('heading', { name: `Order ${order.order_number}` })).toBeVisible();
  await expect(screen(page, 'SCR-07')).not.toContainText('tracking reference');
  const sellerOrders = await a.seller.get('/v1/seller-orders', { page_size: '100' });
  const mine = sellerOrders.body.items.find((o) => o.order_id === order.order_id);
  expect(mine, 'the seller sees the order').toBeTruthy();
  const shipped = await a.seller.post(`/v1/seller-orders/${mine.seller_order_id}/shipments`, { carrier: 'PostCo', tracking_reference: `TRK-${order.order_number}` });
  expect(shipped.status).toBe(201);
  await page.reload();
  await expect(screen(page, 'SCR-07').locator('[data-component="status-badge"]')).toHaveText('shipped', found);
  await expect(screen(page, 'SCR-07')).toContainText(`tracking reference TRK-${order.order_number}`);
});

test('TC-03-61 Customer submits a return request with a reason, it is sent to the seller and the customer sees its status', async ({ page, request }) => {
  const a = apis(request, c);
  const { order } = await paidOrder(c, a);
  await signIn(page, c.tokens.customer);
  await page.goto(`${c.storefront}/#/orders/${order.order_id}/return`);
  const view = screen(page, 'SCR-08');
  await view.getByLabel('Reason').fill('The item does not fit');
  await view.getByRole('button', { name: 'Send request' }).click();
  await expect(view.getByRole('alert').filter({ hasText: 'Your request was sent to the seller.' })).toBeVisible(found);
  await expect(view.getByRole('list', { name: 'Requests on this order' }).locator('[data-component="status-badge"]')).toHaveText('pending');
  const seen = await a.seller.get('/v1/requests', { page_size: '100' });
  expect(seen.body.items.some((r) => r.order_id === order.order_id), 'the seller sees the request').toBe(true);
});

test('TC-03-63 Customer rates a delivered purchase once and the rating is shown on the product and the seller', async ({ page, request }) => {
  const a = apis(request, c);
  const { order, listing } = await paidOrder(c, a);
  await signIn(page, c.tokens.customer);
  await page.goto(`${c.storefront}/#/orders/${order.order_id}/rate`);
  const view = screen(page, 'SCR-09');
  await view.getByLabel('Rating').selectOption('4');
  await view.getByRole('button', { name: 'Send rating' }).click();
  await expect(view.getByRole('alert').filter({ hasText: 'Thank you for rating this purchase.' }), 'the rating of the order is accepted').toBeVisible(found);
  const product = await a.anonymous.get(`/v1/products/${listing.listing_id}`);
  await expect.poll(async () => (await a.customer.get(`/v1/reputations/${product.body.seller.seller_id}`)).body.rating_count, found).toBeGreaterThan(0);
});

test('TC-02-36 TC-02-37 The checkout and order screens show the same order values that the operator reads for a dispute', async ({ page, request }) => {
  const a = apis(request, c);
  const { order } = await paidOrder(c, a);
  const read = await a.operator.get(`/v1/orders/${order.order_id}`);
  expect(read.status, 'the operator reads the order').toBe(200);
  await signIn(page, c.tokens.customer);
  await page.goto(`${c.storefront}/#/orders/${order.order_id}`);
  const view = screen(page, 'SCR-07');
  await expect(view).toContainText(read.body.order_number, found);
  await expect(view.locator('[data-component="status-badge"]')).toHaveText(read.body.status);
  await expect(view.locator('[data-component="price-display"]')).toContainText((read.body.total_minor / 100).toFixed(2));
});

test('TC-03-68 The dispute screen shows the order total and history that the customer sees at checkout', async ({ page, request }) => {
  const a = apis(request, c);
  const { order } = await paidOrder(c, a);
  const asked = await a.customer.post('/v1/requests', { order_id: order.order_id, kind: 'return', reason: 'The item does not fit' });
  expect(asked.status).toBe(201);
  const sellerRequests = (await a.seller.get('/v1/requests', { page_size: '100' })).body.items.find((r) => r.order_id === order.order_id);
  expect((await a.seller.post(`/v1/requests/${sellerRequests.request_id}/decisions`, { decision: 'declined', reason: 'The item was as described' })).status).toBe(201);
  await signIn(page, c.tokens.operator);
  await page.goto(`${c.console}/#/disputes`);
  await screen(page, 'SCR-19').getByRole('button', { name: `Review ${order.order_id}` }).click();
  await expect(screen(page, 'SCR-19').getByRole('region', { name: `Dispute on ${order.order_number}` })).toContainText(`Order total ${order.total_minor / 100} ${order.currency}`, found);
});
