// Probes that write data, for STAGING only (production is never used for orders or listings). Every probe here declares synthetic-cleanup: it removes or reverses what it creates,
// so that nothing is left behind. They use the dedicated synthetic accounts of the staging secret and the payment double of staging (provider in test mode).
import { createHmac, randomUUID } from 'node:crypto';
import { expect } from '@playwright/test';
import { credentials, settings, tokenFor } from './credentials.mjs';

const ADDRESS = { recipient_name: 'Synthetic Probe', line1: '1 Test Street', city: 'Testville', postal_code: '1000 AA', country: 'NL' };

async function client(page, role) {
  const token = await tokenFor(role);
  const base = settings().api;
  const call = async (method, path, { body, query } = {}) => {
    const res = await page.request.fetch(`${base}${path}`, { method, headers: { authorization: `Bearer ${token}`, 'idempotency-key': randomUUID() }, data: body, params: query });
    return { status: res.status(), body: await res.json().catch(() => undefined) };
  };
  return call;
}

async function untilTrue(check, message) {
  await expect.poll(check, { message, timeout: 60_000, intervals: [1000] }).toBe(true);
}

// TC-03-172: the synthetic customer adds the synthetic product, checks out, pays through the payment double and cancels; the order is confirmed, then cancelled, and the stock is restored.
// synthetic-cleanup: the cancellation is the cleanup; the probe fails if the stock is not restored.
export async function probeOrderAndCancel(page) {
  const customer = await client(page, 'customer');
  const seller = await client(page, 'seller');
  const keyword = settings().keyword;
  const found = await customer('GET', '/v1/products', { query: { q: keyword, page_size: '1' } });
  expect(found.status).toBe(200);
  const product = found.body.items[0];
  const before = (await seller('GET', `/v1/stocks/${product.product_id}`)).body.available_quantity;
  const cart = (await customer('POST', '/v1/carts', { body: {} })).body;
  for (const line of cart.groups.flatMap((g) => g.lines)) await customer('DELETE', `/v1/carts/${cart.cart_id}/items/${line.item_id}`);
  const added = await customer('POST', `/v1/carts/${cart.cart_id}/items`, { body: { listing_id: product.product_id, quantity: 1 } });
  expect(added.status).toBe(201);
  const started = await customer('POST', '/v1/orders', { body: { cart_id: cart.cart_id, delivery_address: ADDRESS, expected_total_minor: added.body.total_minor, return_url: `${settings().storefront}/#/checkout/return` } });
  expect(started.status).toBe(202);
  const raw = JSON.stringify({ event_id: `evt-${randomUUID()}`, payment_id: started.body.payment_id, outcome: 'confirmed', provider_reference: `probe-${started.body.payment_id}`, occurred_at: new Date().toISOString() });
  const signing = (await credentials()).payment_signing_secret;
  const signature = createHmac('sha256', signing).update(raw).digest('hex');
  const confirmed = await page.request.post(`${settings().api}/v1/payments/confirmations`, { headers: { 'x-payment-signature': signature, 'content-type': 'application/json' }, data: raw });
  expect(confirmed.status()).toBe(200);
  let orderId;
  await untilTrue(async () => { orderId = (await customer('GET', `/v1/payments/${started.body.payment_id}`)).body.order_id; return Boolean(orderId); }, 'the order exists once the payment is confirmed');
  const asked = await customer('POST', '/v1/requests', { body: { order_id: orderId, kind: 'cancellation', reason: 'Synthetic probe cleanup' } });
  expect(asked.status).toBe(201);
  const decided = await seller('POST', `/v1/requests/${asked.body.request_id}/decisions`, { body: { decision: 'accepted', reason: 'Synthetic probe cleanup' } });
  expect(decided.status).toBe(201);
  await untilTrue(async () => (await customer('GET', `/v1/orders/${orderId}`)).body.status === 'cancelled', 'the order is cancelled');
  await untilTrue(async () => (await seller('GET', `/v1/stocks/${product.product_id}`)).body.available_quantity === before, 'the stock is restored');
}

// TC-04-199: the synthetic seller creates a draft, publishes it, finds it in search and unpublishes it; synthetic-cleanup: the synthetic operator removes the listing at the end.
export async function probePublishAndRemove(page) {
  const seller = await client(page, 'seller');
  const operator = await client(page, 'operator');
  const categories = await seller('GET', '/v1/categories', { query: { page_size: '1' } });
  const title = `Synthetic probe ${Date.now().toString(36)}`;
  const draft = await seller('POST', '/v1/listings', { body: { title, description: 'Created and removed by the synthetic probe', price_minor: 1000, stock_quantity: 1, category_id: categories.body.items[0].category_id } });
  expect(draft.status).toBe(201);
  const id = draft.body.listing_id;
  try {
    expect((await seller('POST', `/v1/listings/${id}/photos`, { body: { file_name: 'probe.png', content_type: 'image/png', size_bytes: 1000, alt_text: 'Synthetic probe' } })).status).toBe(201);
    expect((await seller('PUT', `/v1/listings/${id}/publication`, { body: { listing_version: draft.body.version } })).status).toBe(200);
    await untilTrue(async () => (await seller('GET', '/v1/products', { query: { q: title } })).body.items.some((p) => p.product_id === id), 'the published listing is found in search');
    expect((await seller('DELETE', `/v1/listings/${id}/publication`)).status).toBe(204);
  } finally {
    await operator('POST', `/v1/listings/${id}/removals`, { body: { reason: 'Synthetic probe cleanup' } });
  }
}

// TC-03-189: a deliberately failing order probe (more than 2% of attempts) must raise the alert to the SRE within 5 minutes. The failing attempts are refused by the API and create no order;
// the SRE's alert hook (ALERT_CHECK_URL, a read-only status of the alert) tells whether and when the responder was alerted.
export async function probeOrderAlertPath(page) {
  const customer = await client(page, 'customer');
  const started = Date.now();
  const refused = [];
  for (let attempt = 0; attempt < 10; attempt += 1) refused.push((await customer('POST', '/v1/orders', { body: { cart_id: randomUUID(), delivery_address: ADDRESS, expected_total_minor: 1, return_url: `${settings().storefront}/#/checkout/return` } })).status);
  expect(refused.filter((status) => status < 400), 'the failing attempts must all be refused').toEqual([]);
  const hook = process.env.ALERT_CHECK_URL;
  expect(hook, 'ALERT_CHECK_URL: the read-only alert status that the SRE provides').toBeTruthy();
  await untilTrue(async () => (await (await page.request.get(hook)).json()).alerted === true, 'the responder is alerted');
  expect((Date.now() - started) / 60_000, 'minutes until the responder was alerted').toBeLessThanOrEqual(5);
}
