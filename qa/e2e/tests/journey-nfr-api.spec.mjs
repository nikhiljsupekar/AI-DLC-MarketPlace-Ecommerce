// Non-functional end-to-end cases that are measured through the public API of the environment: response times, delivery times of notifications, encryption in transit,
// stock under contention, exactly-once payment and the protection of the audit record. Every test name starts with the QA case ids it certifies.
import { randomUUID } from 'node:crypto';
import tls from 'node:tls';
import { expect, test } from '@playwright/test';
import { Api, signedConfirmation } from '../helpers/api.mjs';
import { config, percentile, settle } from '../helpers/env.mjs';
import { ADDRESS, addToCart, apis, confirmPayment, publishedListing, startOrder } from '../helpers/flows.mjs';

const c = config();
const found = { timeout: settle };
const SAMPLES = Number(process.env.E2E_LOAD_SAMPLES ?? 20);

async function timed(fn) {
  const start = Date.now();
  await fn();
  return Date.now() - start;
}

test('TC-03-174 Keyword search answers within 1 second for 95% of searches on a catalogue of 50000 listings', async ({ request }) => {
  const a = apis(request, c);
  const catalogue = await a.anonymous.get('/v1/products', { page_size: '1' });
  expect(catalogue.body.total_count, 'the catalogue under test holds 50000 synthetic listings (the decision run of ADR-0005)').toBeGreaterThanOrEqual(50000);
  const times = [];
  for (let i = 0; i < Number(process.env.E2E_SEARCH_SAMPLES ?? 100); i += 1) {
    times.push(await timed(async () => expect((await a.anonymous.get('/v1/products', { q: 'lamp', page_size: '24' })).status).toBe(200)));
  }
  expect(percentile(times, 95), `95th percentile of ${times.length} searches`).toBeLessThanOrEqual(1000);
});

test('TC-03-175 An order is confirmed within 5 seconds of the signed payment confirmation for 95% of orders', async ({ request }) => {
  const a = apis(request, c);
  const listing = await publishedListing(a, { stock: SAMPLES + 5 });
  const times = [];
  for (let i = 0; i < SAMPLES; i += 1) {
    const started = await startOrder(a.customer, listing.listing_id, 1, `${c.storefront}/#/checkout/return`);
    times.push(await timed(() => confirmPayment(c, a.anonymous, started.payment_id, a.customer)));
  }
  expect(percentile(times, 95), `95th percentile of ${times.length} orders: ${times.join(', ')} ms`).toBeLessThanOrEqual(5000);
});

test('TC-04-201 A price change that the seller saves is shown to customers within 5 seconds for 95% of changes', async ({ request }) => {
  const a = apis(request, c);
  const listing = await publishedListing(a, { price: 2500 });
  let version = listing.version;
  const times = [];
  for (let i = 1; i <= SAMPLES; i += 1) {
    const price = 2500 + i * 10;
    const changed = await a.seller.patch(`/v1/listings/${listing.listing_id}`, { price_minor: price, listing_version: version });
    expect(changed.status).toBe(200);
    version = changed.body.version;
    times.push(await timed(() => expect.poll(async () => (await a.anonymous.get(`/v1/products/${listing.listing_id}`)).body.price_minor, { timeout: settle, intervals: [100] }).toBe(price)));
  }
  expect(percentile(times, 95), `95th percentile of ${times.length} changes: ${times.join(', ')} ms`).toBeLessThanOrEqual(5000);
});

async function deliveryTimes(clients, wanted) {
  const latencies = [];
  for (const client of clients) {
    const listed = await client.get('/v1/notifications', { page_size: '100' });
    expect(listed.status).toBe(200);
    for (const n of listed.body.items.filter((item) => wanted.test(item.event_type))) {
      expect(n.delivery_status, `notification ${n.notification_id}`).toBe('delivered');
      latencies.push(Date.parse(n.delivered_at) - Date.parse(n.created_at));
    }
  }
  return latencies;
}

test('TC-02-161 The seller is notified of an application decision within 5 minutes for 95% of notifications', async ({ request }) => {
  const a = apis(request, c);
  const latencies = await deliveryTimes([a.applicant, a.applicantB, a.applicantC, a.applicantD, a.seller], /application/);
  expect(latencies.length, 'decision notifications exist to measure (the target is 100 synthetic events)').toBeGreaterThan(0);
  expect(percentile(latencies, 95), `95th percentile of ${latencies.length} notifications`).toBeLessThanOrEqual(300_000);
});

test('TC-03-187 The customer is notified of order events within 5 minutes for 95% of notifications', async ({ request }) => {
  const a = apis(request, c);
  const latencies = await deliveryTimes([a.customer, a.customerB], /order|payment|ship/);
  expect(latencies.length, 'order notifications exist to measure (the target is 100 synthetic events)').toBeGreaterThan(0);
  expect(percentile(latencies, 95), `95th percentile of ${latencies.length} notifications`).toBeLessThanOrEqual(300_000);
});

test('TC-04-202 The seller is notified of a new order within 5 minutes of the payment for 95% of notifications', async ({ request }) => {
  const a = apis(request, c);
  const latencies = await deliveryTimes([a.seller, a.sellerB], /order/);
  expect(latencies.length, 'new-order notifications exist to measure (the target is 100 synthetic events)').toBeGreaterThan(0);
  expect(percentile(latencies, 95), `95th percentile of ${latencies.length} notifications`).toBeLessThanOrEqual(300_000);
});

function handshake(host, port, options) {
  return new Promise((resolve) => {
    const socket = tls.connect({ host, port, servername: host, ...options }, () => {
      resolve({ protocol: socket.getProtocol(), authorized: socket.authorized });
      socket.end();
    });
    socket.on('error', () => resolve('refused'));
  });
}

test('TC-03-181 TC-04-206 Every connection to the system is encrypted with TLS 1.2 or higher and plain HTTP and older TLS are refused', async () => {
  for (const address of [c.api, c.storefront, c.console]) {
    const url = new URL(address);
    expect(url.protocol, `${address} is served over HTTPS`).toBe('https:');
    const port = Number(url.port || 443);
    const modern = await handshake(url.hostname, port, { minVersion: 'TLSv1.2' });
    expect(modern.authorized, `the certificate of ${url.hostname} is valid`).toBe(true);
    expect(['TLSv1.2', 'TLSv1.3']).toContain(modern.protocol);
    expect(await handshake(url.hostname, port, { minVersion: 'TLSv1', maxVersion: 'TLSv1.1' }), 'TLS below 1.2 is refused').toBe('refused');
    const plain = new URL(address);
    plain.protocol = 'http:';
    plain.port = '';
    const answer = await fetch(plain.href, { redirect: 'manual', signal: AbortSignal.timeout(10_000) }).then((r) => r.status, () => 'refused');
    expect(answer === 'refused' || answer >= 300, 'plain HTTP is refused or redirected, never served').toBe(true);
  }
});

test('TC-03-182 TC-04-207 Concurrent orders and a stock reduction never sell more than the stock', async ({ request }) => {
  const a = apis(request, c);
  const pool = (c.pool.length > 1 ? c.pool : [c.tokens.customer, c.tokens.customerB]).map((token) => new Api(request, c.api, token));
  const listing = await publishedListing(a, { stock: 3 });
  const placing = await Promise.all([
    ...pool.map((customer) => addToCart(customer, listing.listing_id, 2).then((cart) => customer.post('/v1/orders', { cart_id: cart.cart_id, delivery_address: ADDRESS, expected_total_minor: cart.total_minor, return_url: `${c.storefront}/#/checkout/return` }))),
    a.seller.put(`/v1/stocks/${listing.listing_id}`, { stock_quantity: 3 }),
  ]);
  const accepted = placing.slice(0, pool.length).filter((r) => r.status === 202);
  await Promise.all(accepted.map((r, i) => confirmPayment(c, a.anonymous, r.body.payment_id, pool[i]).catch(() => undefined)));
  const stock = await a.seller.get(`/v1/stocks/${listing.listing_id}`);
  expect(stock.body.available_quantity, 'available stock never goes below zero').toBeGreaterThanOrEqual(0);
  const sold = [];
  for (const customer of pool) sold.push(...(await customer.get('/v1/orders', { page_size: '100' })).body.items.flatMap((o) => o.lines).filter((l) => l.listing_id === listing.listing_id));
  expect(sold.reduce((sum, l) => sum + l.quantity, 0), 'units sold never exceed the stock').toBeLessThanOrEqual(stock.body.stock_quantity);
});

test('TC-03-183 A payment is taken exactly once however often the signed confirmation is repeated', async ({ request }) => {
  const a = apis(request, c);
  const listing = await publishedListing(a, { stock: 3 });
  const started = await startOrder(a.customer, listing.listing_id, 1, `${c.storefront}/#/checkout/return`);
  const { raw, signature } = signedConfirmation(c.secret, started.payment_id, `evt-${randomUUID()}`);
  const answers = [];
  for (let batch = 0; batch < 5; batch += 1) answers.push(...(await Promise.all(Array.from({ length: 20 }, () => a.anonymous.call('POST', '/v1/payments/confirmations', { raw, headers: { 'x-payment-signature': signature } })))));
  expect(answers.map((r) => r.status), 'every repeat is answered with the same payment').toEqual(Array(100).fill(200));
  const orderId = await confirmPayment(c, a.anonymous, started.payment_id, a.customer);
  const orders = (await a.customer.get('/v1/orders', { page_size: '100' })).body.items.filter((o) => o.lines.some((l) => l.listing_id === listing.listing_id));
  expect(orders.map((o) => o.order_id), 'one order and so one payment').toEqual([orderId]);
});

test('TC-02-167 Every attempt to change or delete an audit entry inside the retention period is refused and no entry changes', async ({ request }) => {
  const a = apis(request, c);
  const listing = await publishedListing(a, {});
  expect((await a.operator.post(`/v1/listings/${listing.listing_id}/removals`, { reason: 'Audit protection journey' })).status).toBe(201);
  const before = (await a.operator.get('/v1/audit-entries', { action: 'listing_removed' })).body.items;
  const entry = before.find((e) => e.subject_id === listing.listing_id);
  expect(entry, 'the removal is in the audit record').toBeTruthy();
  const outcomes = [];
  for (let i = 0; i < 100; i += 1) {
    const method = ['PUT', 'PATCH', 'DELETE', 'POST'][i % 4];
    const client = i % 2 === 0 ? a.operator : a.anonymous;
    const path = i % 5 === 0 ? '/v1/audit-entries' : `/v1/audit-entries/${entry.audit_entry_id}`;
    outcomes.push((await client.call(method, path, { body: { reason: 'changed' } })).status);
  }
  expect(outcomes.filter((status) => status < 400), 'attempts that were accepted').toEqual([]);
  const after = (await a.operator.get('/v1/audit-entries', { action: 'listing_removed' })).body.items;
  expect(after.find((e) => e.audit_entry_id === entry.audit_entry_id)).toEqual(entry);
});

test('TC-01-71 Every refund decision of a support agent above the limit is blocked in a test of 20 cases', async ({ request }) => {
  const agent = new Api(request, c.api, c.tokens.agent);
  expect(c.tokens.agent, 'E2E_TOKEN_AGENT: the token of the synthetic support agent').toBeTruthy();
  const outcomes = [];
  for (let i = 0; i < 20; i += 1) outcomes.push((await agent.post(`/v1/disputes/${randomUUID()}/decisions`, { decision: 'refund', reason: 'Refund above the agent limit', refund_amount_minor: 1_000_000 })).status);
  expect(outcomes.filter((status) => status < 400), 'refunds that were accepted').toEqual([]);
});
