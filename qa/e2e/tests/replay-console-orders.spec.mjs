// Contract replay of the seller console order, return and payout screens (SCR-13, SCR-14, SCR-15). Ids RP-<operationId>-<n>.
import { expect, test } from '@playwright/test';
import { config } from '../helpers/env.mjs';
import { fixture, serve } from '../helpers/replay.mjs';
import { screen, signIn, unsignedToken } from '../helpers/ui.mjs';

const c = config();
const seller = () => unsignedToken(['customer', 'seller']);
const money = (minor, currency) => new Intl.NumberFormat('en', { style: 'currency', currency }).format(minor / 100);

test('RP-listSellerOrders-1 The orders screen lists the recorded orders with number and status', async ({ page }) => {
  const order = fixture('listSellerOrders').response.body.items[0];
  await signIn(page, seller());
  await serve(page, ['listSellerOrders']);
  await page.goto(`${c.console}/#/orders`);
  const row = screen(page, 'SCR-13').locator('tbody tr').first();
  await expect(row).toContainText(order.order_number);
  await expect(row.locator('[data-component="status-badge"]')).toHaveText(order.status);
});

test('RP-getSellerOrder-1 The orders screen opens the recorded order with its items and delivery address', async ({ page }) => {
  const order = fixture('getSellerOrder').response.body;
  await signIn(page, seller());
  await serve(page, ['listSellerOrders', 'getSellerOrder']);
  await page.goto(`${c.console}/#/orders`);
  await screen(page, 'SCR-13').getByRole('button', { name: /^Open / }).first().click();
  const detail = screen(page, 'SCR-13').getByRole('region', { name: `Order ${order.order_number}` });
  await expect(detail).toContainText(order.lines[0].title);
  const a = order.delivery_address;
  await expect(detail).toContainText(`Deliver to ${a.recipient_name}, ${a.line1}, ${a.postal_code} ${a.city}`);
});

test('RP-createShipment-1 The orders screen sends the carrier and tracking reference and reloads the list', async ({ page }) => {
  const sent = fixture('createShipment').request.body;
  await signIn(page, seller());
  const api = await serve(page, ['listSellerOrders', 'getSellerOrder', 'createShipment']);
  await page.goto(`${c.console}/#/orders`);
  await screen(page, 'SCR-13').getByRole('button', { name: /^Open / }).first().click();
  await screen(page, 'SCR-13').getByLabel('Carrier').fill(sent.carrier);
  await screen(page, 'SCR-13').getByLabel('Tracking reference').fill(sent.tracking_reference);
  await screen(page, 'SCR-13').getByRole('button', { name: 'Mark shipped' }).click();
  await expect.poll(() => api.count('listSellerOrders')).toBe(2);
  expect(JSON.parse(api.last('createShipment').body)).toEqual(sent);
});

test('RP-createRequestDecision-1 The returns screen asks for a reason, sends the decision and reloads the list', async ({ page }) => {
  const decision = fixture('createRequestDecision').request.body;
  const pending = fixture('listRequests').response.body.items[0];
  await signIn(page, seller());
  const api = await serve(page, [{ op: 'listRequests', body: { items: [pending] } }, 'createRequestDecision']);
  await page.goto(`${c.console}/#/returns`);
  await screen(page, 'SCR-14').getByRole('button', { name: 'Decline' }).click();
  const dialog = page.getByRole('dialog', { name: 'Decline this request' });
  await dialog.getByLabel('Reason').fill(decision.reason);
  await dialog.getByRole('button', { name: 'Decline' }).click();
  await expect.poll(() => api.count('listRequests')).toBe(2);
  expect(JSON.parse(api.last('createRequestDecision').body)).toEqual(decision);
});

test('RP-listPayoutStatements-1 The payouts screen lists the recorded statements with period and total due', async ({ page }) => {
  const statement = fixture('listPayoutStatements').response.body.items[0];
  await signIn(page, seller());
  await serve(page, ['listPayoutStatements']);
  await page.goto(`${c.console}/#/payouts`);
  const row = screen(page, 'SCR-15').locator('tbody tr').first();
  await expect(row).toContainText(`${statement.period_start} to ${statement.period_end}`);
  await expect(row).toContainText(money(statement.total_due_minor, statement.currency));
});

test('RP-getPayoutStatement-1 The payouts screen shows each order, the commission taken, the amount due and the payout date', async ({ page }) => {
  const statement = fixture('getPayoutStatement').response.body;
  await signIn(page, seller());
  await serve(page, ['listPayoutStatements', 'getPayoutStatement']);
  await page.goto(`${c.console}/#/payouts`);
  await screen(page, 'SCR-15').getByRole('button', { name: /^Open / }).first().click();
  const detail = screen(page, 'SCR-15').getByRole('region', { name: `Statement ${statement.statement_id}` });
  const entry = statement.entries[0];
  const row = detail.locator('tbody tr').first();
  await expect(row).toContainText(entry.order_number);
  await expect(row).toContainText(money(entry.commission_minor, statement.currency));
  await expect(row).toContainText(money(entry.amount_due_minor, statement.currency));
  await expect(row).toContainText(entry.payout_date);
  await expect(detail).toContainText(`Total due ${money(statement.total_due_minor, statement.currency)}`);
});
