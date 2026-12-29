# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: synthetic-stage.spec.mjs >> TC-04-199 Probe publishes and unpublishes a synthetic listing in staging
- Location: tests\synthetic-stage.spec.mjs:14:1

# Error details

```
Error: the published listing is found in search

the published listing is found in search

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: false

Call Log:
- Timeout 60000ms exceeded while waiting on the predicate
```

# Test source

```ts
  1  | // Probes that write data, for STAGING only (production is never used for orders or listings). Every probe here declares synthetic-cleanup: it removes or reverses what it creates,
  2  | // so that nothing is left behind. They use the dedicated synthetic accounts of the staging secret and the payment double of staging (provider in test mode).
  3  | import { createHmac, randomUUID } from 'node:crypto';
  4  | import { expect } from '@playwright/test';
  5  | import { credentials, settings, tokenFor } from './credentials.mjs';
  6  | 
  7  | const ADDRESS = { recipient_name: 'Synthetic Probe', line1: '1 Test Street', city: 'Testville', postal_code: '1000 AA', country: 'NL' };
  8  | 
  9  | async function client(page, role) {
  10 |   const token = await tokenFor(role);
  11 |   const base = settings().api;
  12 |   const call = async (method, path, { body, query } = {}) => {
  13 |     const res = await page.request.fetch(`${base}${path}`, { method, headers: { authorization: `Bearer ${token}`, 'idempotency-key': randomUUID() }, data: body, params: query });
  14 |     return { status: res.status(), body: await res.json().catch(() => undefined) };
  15 |   };
  16 |   return call;
  17 | }
  18 | 
  19 | async function untilTrue(check, message) {
> 20 |   await expect.poll(check, { message, timeout: 60_000, intervals: [1000] }).toBe(true);
     |                                                                             ^ Error: the published listing is found in search
  21 | }
  22 | 
  23 | // TC-03-172: the synthetic customer adds the synthetic product, checks out, pays through the payment double and cancels; the order is confirmed, then cancelled, and the stock is restored.
  24 | // synthetic-cleanup: the cancellation is the cleanup; the probe fails if the stock is not restored.
  25 | export async function probeOrderAndCancel(page) {
  26 |   const customer = await client(page, 'customer');
  27 |   const seller = await client(page, 'seller');
  28 |   const keyword = settings().keyword;
  29 |   const found = await customer('GET', '/v1/products', { query: { q: keyword, page_size: '1' } });
  30 |   expect(found.status).toBe(200);
  31 |   const product = found.body.items[0];
  32 |   const before = (await seller('GET', `/v1/stocks/${product.product_id}`)).body.available_quantity;
  33 |   const cart = (await customer('POST', '/v1/carts', { body: {} })).body;
  34 |   for (const line of cart.groups.flatMap((g) => g.lines)) await customer('DELETE', `/v1/carts/${cart.cart_id}/items/${line.item_id}`);
  35 |   const added = await customer('POST', `/v1/carts/${cart.cart_id}/items`, { body: { listing_id: product.product_id, quantity: 1 } });
  36 |   expect(added.status).toBe(201);
  37 |   const started = await customer('POST', '/v1/orders', { body: { cart_id: cart.cart_id, delivery_address: ADDRESS, expected_total_minor: added.body.total_minor, return_url: `${settings().storefront}/#/checkout/return` } });
  38 |   expect(started.status).toBe(202);
  39 |   const raw = JSON.stringify({ event_id: `evt-${randomUUID()}`, payment_id: started.body.payment_id, outcome: 'confirmed', provider_reference: `probe-${started.body.payment_id}`, occurred_at: new Date().toISOString() });
  40 |   const signing = (await credentials()).payment_signing_secret;
  41 |   const signature = createHmac('sha256', signing).update(raw).digest('hex');
  42 |   const confirmed = await page.request.post(`${settings().api}/v1/payments/confirmations`, { headers: { 'x-payment-signature': signature, 'content-type': 'application/json' }, data: raw });
  43 |   expect(confirmed.status()).toBe(200);
  44 |   let orderId;
  45 |   await untilTrue(async () => { orderId = (await customer('GET', `/v1/payments/${started.body.payment_id}`)).body.order_id; return Boolean(orderId); }, 'the order exists once the payment is confirmed');
  46 |   const asked = await customer('POST', '/v1/requests', { body: { order_id: orderId, kind: 'cancellation', reason: 'Synthetic probe cleanup' } });
  47 |   expect(asked.status).toBe(201);
  48 |   const decided = await seller('POST', `/v1/requests/${asked.body.request_id}/decisions`, { body: { decision: 'accepted', reason: 'Synthetic probe cleanup' } });
  49 |   expect(decided.status).toBe(201);
  50 |   await untilTrue(async () => (await customer('GET', `/v1/orders/${orderId}`)).body.status === 'cancelled', 'the order is cancelled');
  51 |   await untilTrue(async () => (await seller('GET', `/v1/stocks/${product.product_id}`)).body.available_quantity === before, 'the stock is restored');
  52 | }
  53 | 
  54 | // TC-04-199: the synthetic seller creates a draft, publishes it, finds it in search and unpublishes it; synthetic-cleanup: the synthetic operator removes the listing at the end.
  55 | export async function probePublishAndRemove(page) {
  56 |   const seller = await client(page, 'seller');
  57 |   const operator = await client(page, 'operator');
  58 |   const categories = await seller('GET', '/v1/categories', { query: { page_size: '1' } });
  59 |   const title = `Synthetic probe ${Date.now().toString(36)}`;
  60 |   const draft = await seller('POST', '/v1/listings', { body: { title, description: 'Created and removed by the synthetic probe', price_minor: 1000, stock_quantity: 1, category_id: categories.body.items[0].category_id } });
  61 |   expect(draft.status).toBe(201);
  62 |   const id = draft.body.listing_id;
  63 |   try {
  64 |     expect((await seller('POST', `/v1/listings/${id}/photos`, { body: { file_name: 'probe.png', content_type: 'image/png', size_bytes: 1000, alt_text: 'Synthetic probe' } })).status).toBe(201);
  65 |     expect((await seller('PUT', `/v1/listings/${id}/publication`, { body: { listing_version: draft.body.version } })).status).toBe(200);
  66 |     await untilTrue(async () => (await seller('GET', '/v1/products', { query: { q: title } })).body.items.some((p) => p.product_id === id), 'the published listing is found in search');
  67 |     expect((await seller('DELETE', `/v1/listings/${id}/publication`)).status).toBe(204);
  68 |   } finally {
  69 |     await operator('POST', `/v1/listings/${id}/removals`, { body: { reason: 'Synthetic probe cleanup' } });
  70 |   }
  71 | }
  72 | 
  73 | // TC-03-189: a deliberately failing order probe (more than 2% of attempts) must raise the alert to the SRE within 5 minutes. The failing attempts are refused by the API and create no order;
  74 | // the SRE's alert hook (ALERT_CHECK_URL, a read-only status of the alert) tells whether and when the responder was alerted.
  75 | export async function probeOrderAlertPath(page) {
  76 |   const customer = await client(page, 'customer');
  77 |   const started = Date.now();
  78 |   const refused = [];
  79 |   for (let attempt = 0; attempt < 10; attempt += 1) refused.push((await customer('POST', '/v1/orders', { body: { cart_id: randomUUID(), delivery_address: ADDRESS, expected_total_minor: 1, return_url: `${settings().storefront}/#/checkout/return` } })).status);
  80 |   expect(refused.filter((status) => status < 400), 'the failing attempts must all be refused').toEqual([]);
  81 |   const hook = process.env.ALERT_CHECK_URL;
  82 |   expect(hook, 'ALERT_CHECK_URL: the read-only alert status that the SRE provides').toBeTruthy();
  83 |   await untilTrue(async () => (await (await page.request.get(hook)).json()).alerted === true, 'the responder is alerted');
  84 |   expect((Date.now() - started) / 60_000, 'minutes until the responder was alerted').toBeLessThanOrEqual(5);
  85 | }
  86 | 
```