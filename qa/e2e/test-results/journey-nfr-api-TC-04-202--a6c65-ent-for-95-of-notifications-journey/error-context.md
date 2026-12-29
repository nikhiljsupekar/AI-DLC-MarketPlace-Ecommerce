# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: journey-nfr-api.spec.mjs >> TC-04-202 The seller is notified of a new order within 5 minutes of the payment for 95% of notifications
- Location: tests\journey-nfr-api.spec.mjs:84:1

# Error details

```
Error: new-order notifications exist to measure (the target is 100 synthetic events)

expect(received).toBeGreaterThan(expected)

Expected: > 0
Received:   0
```

# Test source

```ts
  1   | // Non-functional end-to-end cases that are measured through the public API of the environment: response times, delivery times of notifications, encryption in transit,
  2   | // stock under contention, exactly-once payment and the protection of the audit record. Every test name starts with the QA case ids it certifies.
  3   | import { randomUUID } from 'node:crypto';
  4   | import tls from 'node:tls';
  5   | import { expect, test } from '@playwright/test';
  6   | import { Api, signedConfirmation } from '../helpers/api.mjs';
  7   | import { config, percentile, settle } from '../helpers/env.mjs';
  8   | import { ADDRESS, addToCart, apis, confirmPayment, publishedListing, startOrder } from '../helpers/flows.mjs';
  9   | 
  10  | const c = config();
  11  | const found = { timeout: settle };
  12  | const SAMPLES = Number(process.env.E2E_LOAD_SAMPLES ?? 20);
  13  | 
  14  | async function timed(fn) {
  15  |   const start = Date.now();
  16  |   await fn();
  17  |   return Date.now() - start;
  18  | }
  19  | 
  20  | test('TC-03-174 Keyword search answers within 1 second for 95% of searches on a catalogue of 50000 listings', async ({ request }) => {
  21  |   const a = apis(request, c);
  22  |   const catalogue = await a.anonymous.get('/v1/products', { page_size: '1' });
  23  |   expect(catalogue.body.total_count, 'the catalogue under test holds 50000 synthetic listings (the decision run of ADR-0005)').toBeGreaterThanOrEqual(50000);
  24  |   const times = [];
  25  |   for (let i = 0; i < Number(process.env.E2E_SEARCH_SAMPLES ?? 100); i += 1) {
  26  |     times.push(await timed(async () => expect((await a.anonymous.get('/v1/products', { q: 'lamp', page_size: '24' })).status).toBe(200)));
  27  |   }
  28  |   expect(percentile(times, 95), `95th percentile of ${times.length} searches`).toBeLessThanOrEqual(1000);
  29  | });
  30  | 
  31  | test('TC-03-175 An order is confirmed within 5 seconds of the signed payment confirmation for 95% of orders', async ({ request }) => {
  32  |   const a = apis(request, c);
  33  |   const listing = await publishedListing(a, { stock: SAMPLES + 5 });
  34  |   const times = [];
  35  |   for (let i = 0; i < SAMPLES; i += 1) {
  36  |     const started = await startOrder(a.customer, listing.listing_id, 1, `${c.storefront}/#/checkout/return`);
  37  |     times.push(await timed(() => confirmPayment(c, a.anonymous, started.payment_id, a.customer)));
  38  |   }
  39  |   expect(percentile(times, 95), `95th percentile of ${times.length} orders: ${times.join(', ')} ms`).toBeLessThanOrEqual(5000);
  40  | });
  41  | 
  42  | test('TC-04-201 A price change that the seller saves is shown to customers within 5 seconds for 95% of changes', async ({ request }) => {
  43  |   const a = apis(request, c);
  44  |   const listing = await publishedListing(a, { price: 2500 });
  45  |   let version = listing.version;
  46  |   const times = [];
  47  |   for (let i = 1; i <= SAMPLES; i += 1) {
  48  |     const price = 2500 + i * 10;
  49  |     const changed = await a.seller.patch(`/v1/listings/${listing.listing_id}`, { price_minor: price, listing_version: version });
  50  |     expect(changed.status).toBe(200);
  51  |     version = changed.body.version;
  52  |     times.push(await timed(() => expect.poll(async () => (await a.anonymous.get(`/v1/products/${listing.listing_id}`)).body.price_minor, { timeout: settle, intervals: [100] }).toBe(price)));
  53  |   }
  54  |   expect(percentile(times, 95), `95th percentile of ${times.length} changes: ${times.join(', ')} ms`).toBeLessThanOrEqual(5000);
  55  | });
  56  | 
  57  | async function deliveryTimes(clients, wanted) {
  58  |   const latencies = [];
  59  |   for (const client of clients) {
  60  |     const listed = await client.get('/v1/notifications', { page_size: '100' });
  61  |     expect(listed.status).toBe(200);
  62  |     for (const n of listed.body.items.filter((item) => wanted.test(item.event_type))) {
  63  |       expect(n.delivery_status, `notification ${n.notification_id}`).toBe('delivered');
  64  |       latencies.push(Date.parse(n.delivered_at) - Date.parse(n.created_at));
  65  |     }
  66  |   }
  67  |   return latencies;
  68  | }
  69  | 
  70  | test('TC-02-161 The seller is notified of an application decision within 5 minutes for 95% of notifications', async ({ request }) => {
  71  |   const a = apis(request, c);
  72  |   const latencies = await deliveryTimes([a.applicant, a.applicantB, a.applicantC, a.applicantD, a.seller], /application/);
  73  |   expect(latencies.length, 'decision notifications exist to measure (the target is 100 synthetic events)').toBeGreaterThan(0);
  74  |   expect(percentile(latencies, 95), `95th percentile of ${latencies.length} notifications`).toBeLessThanOrEqual(300_000);
  75  | });
  76  | 
  77  | test('TC-03-187 The customer is notified of order events within 5 minutes for 95% of notifications', async ({ request }) => {
  78  |   const a = apis(request, c);
  79  |   const latencies = await deliveryTimes([a.customer, a.customerB], /order|payment|ship/);
  80  |   expect(latencies.length, 'order notifications exist to measure (the target is 100 synthetic events)').toBeGreaterThan(0);
  81  |   expect(percentile(latencies, 95), `95th percentile of ${latencies.length} notifications`).toBeLessThanOrEqual(300_000);
  82  | });
  83  | 
  84  | test('TC-04-202 The seller is notified of a new order within 5 minutes of the payment for 95% of notifications', async ({ request }) => {
  85  |   const a = apis(request, c);
  86  |   const latencies = await deliveryTimes([a.seller, a.sellerB], /order/);
> 87  |   expect(latencies.length, 'new-order notifications exist to measure (the target is 100 synthetic events)').toBeGreaterThan(0);
      |                                                                                                             ^ Error: new-order notifications exist to measure (the target is 100 synthetic events)
  88  |   expect(percentile(latencies, 95), `95th percentile of ${latencies.length} notifications`).toBeLessThanOrEqual(300_000);
  89  | });
  90  | 
  91  | function handshake(host, port, options) {
  92  |   return new Promise((resolve) => {
  93  |     const socket = tls.connect({ host, port, servername: host, ...options }, () => {
  94  |       resolve({ protocol: socket.getProtocol(), authorized: socket.authorized });
  95  |       socket.end();
  96  |     });
  97  |     socket.on('error', () => resolve('refused'));
  98  |   });
  99  | }
  100 | 
  101 | test('TC-03-181 TC-04-206 Every connection to the system is encrypted with TLS 1.2 or higher and plain HTTP and older TLS are refused', async () => {
  102 |   for (const address of [c.api, c.storefront, c.console]) {
  103 |     const url = new URL(address);
  104 |     expect(url.protocol, `${address} is served over HTTPS`).toBe('https:');
  105 |     const port = Number(url.port || 443);
  106 |     const modern = await handshake(url.hostname, port, { minVersion: 'TLSv1.2' });
  107 |     expect(modern.authorized, `the certificate of ${url.hostname} is valid`).toBe(true);
  108 |     expect(['TLSv1.2', 'TLSv1.3']).toContain(modern.protocol);
  109 |     expect(await handshake(url.hostname, port, { minVersion: 'TLSv1', maxVersion: 'TLSv1.1' }), 'TLS below 1.2 is refused').toBe('refused');
  110 |     const plain = new URL(address);
  111 |     plain.protocol = 'http:';
  112 |     plain.port = '';
  113 |     const answer = await fetch(plain.href, { redirect: 'manual', signal: AbortSignal.timeout(10_000) }).then((r) => r.status, () => 'refused');
  114 |     expect(answer === 'refused' || answer >= 300, 'plain HTTP is refused or redirected, never served').toBe(true);
  115 |   }
  116 | });
  117 | 
  118 | test('TC-03-182 TC-04-207 Concurrent orders and a stock reduction never sell more than the stock', async ({ request }) => {
  119 |   const a = apis(request, c);
  120 |   const pool = (c.pool.length > 1 ? c.pool : [c.tokens.customer, c.tokens.customerB]).map((token) => new Api(request, c.api, token));
  121 |   const listing = await publishedListing(a, { stock: 3 });
  122 |   const placing = await Promise.all([
  123 |     ...pool.map((customer) => addToCart(customer, listing.listing_id, 2).then((cart) => customer.post('/v1/orders', { cart_id: cart.cart_id, delivery_address: ADDRESS, expected_total_minor: cart.total_minor, return_url: `${c.storefront}/#/checkout/return` }))),
  124 |     a.seller.put(`/v1/stocks/${listing.listing_id}`, { stock_quantity: 3 }),
  125 |   ]);
  126 |   const accepted = placing.slice(0, pool.length).filter((r) => r.status === 202);
  127 |   await Promise.all(accepted.map((r, i) => confirmPayment(c, a.anonymous, r.body.payment_id, pool[i]).catch(() => undefined)));
  128 |   const stock = await a.seller.get(`/v1/stocks/${listing.listing_id}`);
  129 |   expect(stock.body.available_quantity, 'available stock never goes below zero').toBeGreaterThanOrEqual(0);
  130 |   const sold = [];
  131 |   for (const customer of pool) sold.push(...(await customer.get('/v1/orders', { page_size: '100' })).body.items.flatMap((o) => o.lines).filter((l) => l.listing_id === listing.listing_id));
  132 |   expect(sold.reduce((sum, l) => sum + l.quantity, 0), 'units sold never exceed the stock').toBeLessThanOrEqual(stock.body.stock_quantity);
  133 | });
  134 | 
  135 | test('TC-03-183 A payment is taken exactly once however often the signed confirmation is repeated', async ({ request }) => {
  136 |   const a = apis(request, c);
  137 |   const listing = await publishedListing(a, { stock: 3 });
  138 |   const started = await startOrder(a.customer, listing.listing_id, 1, `${c.storefront}/#/checkout/return`);
  139 |   const { raw, signature } = signedConfirmation(c.secret, started.payment_id, `evt-${randomUUID()}`);
  140 |   const answers = [];
  141 |   for (let batch = 0; batch < 5; batch += 1) answers.push(...(await Promise.all(Array.from({ length: 20 }, () => a.anonymous.call('POST', '/v1/payments/confirmations', { raw, headers: { 'x-payment-signature': signature } })))));
  142 |   expect(answers.map((r) => r.status), 'every repeat is answered with the same payment').toEqual(Array(100).fill(200));
  143 |   const orderId = await confirmPayment(c, a.anonymous, started.payment_id, a.customer);
  144 |   const orders = (await a.customer.get('/v1/orders', { page_size: '100' })).body.items.filter((o) => o.lines.some((l) => l.listing_id === listing.listing_id));
  145 |   expect(orders.map((o) => o.order_id), 'one order and so one payment').toEqual([orderId]);
  146 | });
  147 | 
  148 | test('TC-02-167 Every attempt to change or delete an audit entry inside the retention period is refused and no entry changes', async ({ request }) => {
  149 |   const a = apis(request, c);
  150 |   const listing = await publishedListing(a, {});
  151 |   expect((await a.operator.post(`/v1/listings/${listing.listing_id}/removals`, { reason: 'Audit protection journey' })).status).toBe(201);
  152 |   const before = (await a.operator.get('/v1/audit-entries', { action: 'listing_removed' })).body.items;
  153 |   const entry = before.find((e) => e.subject_id === listing.listing_id);
  154 |   expect(entry, 'the removal is in the audit record').toBeTruthy();
  155 |   const outcomes = [];
  156 |   for (let i = 0; i < 100; i += 1) {
  157 |     const method = ['PUT', 'PATCH', 'DELETE', 'POST'][i % 4];
  158 |     const client = i % 2 === 0 ? a.operator : a.anonymous;
  159 |     const path = i % 5 === 0 ? '/v1/audit-entries' : `/v1/audit-entries/${entry.audit_entry_id}`;
  160 |     outcomes.push((await client.call(method, path, { body: { reason: 'changed' } })).status);
  161 |   }
  162 |   expect(outcomes.filter((status) => status < 400), 'attempts that were accepted').toEqual([]);
  163 |   const after = (await a.operator.get('/v1/audit-entries', { action: 'listing_removed' })).body.items;
  164 |   expect(after.find((e) => e.audit_entry_id === entry.audit_entry_id)).toEqual(entry);
  165 | });
  166 | 
  167 | test('TC-01-71 Every refund decision of a support agent above the limit is blocked in a test of 20 cases', async ({ request }) => {
  168 |   const agent = new Api(request, c.api, c.tokens.agent);
  169 |   expect(c.tokens.agent, 'E2E_TOKEN_AGENT: the token of the synthetic support agent').toBeTruthy();
  170 |   const outcomes = [];
  171 |   for (let i = 0; i < 20; i += 1) outcomes.push((await agent.post(`/v1/disputes/${randomUUID()}/decisions`, { decision: 'refund', reason: 'Refund above the agent limit', refund_amount_minor: 1_000_000 })).status);
  172 |   expect(outcomes.filter((status) => status < 400), 'refunds that were accepted').toEqual([]);
  173 | });
  174 | 
```