// Contract replay of the order, return and rating screens (SCR-07, SCR-08, SCR-09). Ids RP-<operationId>-<n>.
import { expect, test } from '@playwright/test';
import { config } from '../helpers/env.mjs';
import { fixture, serve } from '../helpers/replay.mjs';
import { screen, signIn, unsignedToken } from '../helpers/ui.mjs';

const c = config();
const customer = () => unsignedToken(['customer']);

test('RP-listOrders-1 The order list shows the recorded order with its number and status', async ({ page }) => {
  const order = fixture('listOrders').response.body.items[0];
  await signIn(page, customer());
  await serve(page, ['listOrders']);
  await page.goto(`${c.storefront}/#/orders`);
  const row = screen(page, 'SCR-07').locator('[data-component="order-row"]');
  await expect(row).toHaveCount(1);
  await expect(row).toContainText(order.order_number);
  await expect(row.locator('[data-component="status-badge"]')).toHaveText(order.status);
});

test('RP-getOrder-1 The order page shows the recorded items, status and history', async ({ page }) => {
  const order = fixture('getOrder').response.body;
  await signIn(page, customer());
  await serve(page, ['getOrder']);
  await page.goto(`${c.storefront}/#/orders/${order.order_id}`);
  const view = screen(page, 'SCR-07');
  await expect(view.getByRole('heading', { name: `Order ${order.order_number}` })).toBeVisible();
  await expect(view.locator('[data-component="status-badge"]')).toHaveText(order.status);
  await expect(view.getByRole('list', { name: 'Items' })).toContainText(`${order.lines[0].quantity} x ${order.lines[0].title}`);
  await expect(view.getByRole('list', { name: 'Order history' }).getByRole('listitem')).toHaveCount(order.history.length);
});

// The return screen first lists the earlier requests of the order: here the order has none (an empty list), then the recorded create and read answer.
const returnScreen = async (page) => {
  const request = fixture('createRequest').response.body;
  await signIn(page, customer());
  const api = await serve(page, [{ op: 'listRequests', body: { items: [] } }, 'createRequest', 'getRequest']);
  await page.goto(`${c.storefront}/#/orders/${request.order_id}/return`);
  return { api, request, view: screen(page, 'SCR-08') };
};

test('RP-createRequest-1 The return screen sends the reason and confirms that the request went to the seller', async ({ page }) => {
  const { api, request, view } = await returnScreen(page);
  await view.getByLabel('Reason').fill(request.reason);
  await view.getByRole('button', { name: 'Send request' }).click();
  await expect(view.getByRole('alert').filter({ hasText: 'Your request was sent to the seller.' })).toBeVisible();
  expect(JSON.parse(api.last('createRequest').body)).toEqual({ order_id: request.order_id, kind: 'return', reason: request.reason });
});

test('RP-listRequests-1 The return screen lists the recorded requests of the order with their status', async ({ page }) => {
  const request = fixture('createRequest').response.body;
  await signIn(page, customer());
  await serve(page, [{ op: 'listRequests', body: { items: [request] } }]);
  await page.goto(`${c.storefront}/#/orders/${request.order_id}/return`);
  const list = screen(page, 'SCR-08').getByRole('list', { name: 'Requests on this order' });
  await expect(list.getByRole('listitem')).toHaveCount(1);
  await expect(list).toContainText(`${request.kind}: `);
  await expect(list.locator('[data-component="status-badge"]')).toHaveText(request.status);
});

test('RP-getRequest-1 The return screen shows the status of the request that the recorded read returns', async ({ page }) => {
  const { request, view } = await returnScreen(page);
  const read = fixture('getRequest').response.body;
  await view.getByLabel('Reason').fill(request.reason);
  await view.getByRole('button', { name: 'Send request' }).click();
  await expect(view.getByRole('list', { name: 'Requests on this order' }).locator('[data-component="status-badge"]')).toHaveText(read.status);
});

test('RP-createRating-1 The rating screen sends the score and confirms the recorded rating', async ({ page }) => {
  const rating = fixture('createRating');
  await signIn(page, customer());
  const api = await serve(page, ['createRating']);
  await page.goto(`${c.storefront}/#/orders/${rating.request.body.order_id}/rate`);
  const view = screen(page, 'SCR-09');
  await view.getByLabel('Rating').selectOption(String(rating.request.body.score));
  await view.getByRole('button', { name: 'Send rating' }).click();
  await expect(view.getByRole('alert').filter({ hasText: 'Thank you for rating this purchase.' })).toBeVisible();
  expect(JSON.parse(api.last('createRating').body)).toEqual({ order_id: rating.request.body.order_id, score: rating.request.body.score });
});
