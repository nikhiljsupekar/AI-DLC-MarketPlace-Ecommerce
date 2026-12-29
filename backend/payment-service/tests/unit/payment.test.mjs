import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { createHandler } from '../../src/handler.mjs';
import { createProviderGateway } from '../../src/ports.mjs';
import { UNKNOWN_GIVE_UP_MINUTES } from '../../src/service.mjs';
import { uuidFrom } from '../../src/kernel/util.mjs';
import { INTERNAL, MISSING, NOW, WHO, call, memoryRuntime, uid } from './support.mjs';

const SECRET = ['unit', 'test', 'signing', 'key'].join('-');
const sign = (body, key = SECRET) => createHmac('sha256', key).update(JSON.stringify(body)).digest('hex');

function rig() {
  const state = { down: false, refundDown: false, sessions: new Map(), refunds: [], lookups: new Map(), now: NOW };
  const provider = {
    startSession: async (r) => {
      if (state.down) throw new Error('timeout');
      const session = { provider_reference: `prov_c${Number(r.reference.slice(-12))}`, hosted_url: `https://pay.example.test/h/${r.reference}`, expires_at: '2026-10-14T10:30:00.000Z' };
      state.sessions.set(r.reference, r);
      return session;
    },
    lookup: async (reference) => {
      if (state.lookupDown) throw new Error('down');
      return state.lookups.get(reference) || { found: false };
    },
    refund: async (r) => {
      if (state.refundDown) throw new Error('refund failed');
      state.refunds.push(r);
    },
  };
  const runtime = memoryRuntime({ provider, env: { PAYMENT_SIGNING_SECRET: SECRET }, clock: () => new Date(state.now.getTime()) });
  return { runtime, state, ...createHandler(runtime) };
}
const start = (app, over = {}) => call(app, 'POST', '/internal/v1/payments', { headers: INTERNAL, body: { order_reference: uid('c', 1), customer_id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1', amount_minor: 5000, currency: 'EUR', return_url: 'https://shop.example.test/return', ...over } });
const confirmation = (over = {}) => ({ event_id: 'ev1', payment_id: uid('c', 1), outcome: 'confirmed', provider_reference: 'prov_c1', occurred_at: '2026-10-14T10:01:00.000Z', ...over });
const confirm = (app, body, signature = sign(body)) => app.handle({ method: 'POST', path: '/v1/payments/confirmations', query: {}, headers: signature ? { 'x-payment-signature': signature } : {}, rawBody: JSON.stringify(body) });
const eventTypes = (runtime) => runtime.publisher.published.map((e) => e.type);

test('TC-01-46 TC-02-138 TC-03-138 TC-04-178 Payment Service step 1: starting a payment asks the provider for a hosted session and stores only the provider reference', async () => {
  const { app, runtime, state } = rig();
  const res = await start(app);
  assert.equal(res.status, 201);
  assert.deepEqual(res.body, { payment_id: uid('c', 1), payment_status: 'pending', hosted_payment_url: `https://pay.example.test/h/${uid('c', 1)}`, expires_at: '2026-10-14T10:30:00.000Z', total_minor: 5000, currency: 'EUR' });
  assert.equal(state.sessions.get(uid('c', 1)).amount_minor, 5000);
  const stored = await runtime.store.get('payments', uid('c', 1));
  assert.equal(stored.provider_reference, 'prov_c1');
  assert.equal(stored.status, 'pending');
  assert.equal(JSON.stringify(stored).includes('hosted'), false);
  const again = await start(app);
  assert.equal(again.body.payment_id, uid('c', 1));
  assert.equal(await runtime.store.count('payments', []), 1);
});

test('TC-01-47 TC-02-139 TC-03-139 TC-04-179 Payment Service step 2: a confirmation is verified with the signing secret and rejected when the signature is wrong or missing', async () => {
  const { app, runtime } = rig();
  await start(app);
  const body = confirmation();
  assert.equal((await confirm(app, body, sign(body, 'wrong-key'))).status, 401);
  assert.equal((await confirm(app, body, null)).status, 401);
  assert.equal((await confirm(app, body, 'short')).status, 401);
  assert.equal((await runtime.store.get('payments', uid('c', 1))).status, 'pending');
  assert.equal(await runtime.store.count('payment_events', []), 0);
  assert.deepEqual(eventTypes(runtime), []);
  const ok = await confirm(app, body);
  assert.equal(ok.status, 200);
  assert.equal(ok.body.status, 'confirmed');
  const unsigned = createHandler(memoryRuntime({ env: {}, provider: {} })).app;
  assert.equal((await unsigned.handle({ method: 'POST', path: '/v1/payments/confirmations', query: {}, headers: { 'x-payment-signature': sign(body) }, rawBody: JSON.stringify(body) })).status, 401);
});

test('TC-01-48 TC-02-140 TC-03-140 TC-04-180 Payment Service step 3: the outcome is recorded once per payment and a repeated confirmation returns the earlier result and creates no second payment', async () => {
  const { app, runtime } = rig();
  await start(app);
  const first = await confirm(app, confirmation());
  assert.equal(first.body.status, 'confirmed');
  assert.equal(first.body.confirmed_at, '2026-10-14T10:01:00.000Z');
  const repeat = await confirm(app, confirmation());
  assert.deepEqual(repeat.body, first.body);
  const other = await confirm(app, confirmation({ event_id: 'ev2', outcome: 'failed' }));
  assert.equal(other.body.status, 'confirmed');
  assert.equal(await runtime.store.count('payments', []), 1);
  assert.equal(await runtime.store.count('payment_events', []), 1);
  assert.deepEqual(eventTypes(runtime), ['payment-confirmed']);
  const unknown = await confirm(app, confirmation({ payment_id: MISSING }));
  assert.equal(unknown.status, 400);
  await start(app, { order_reference: uid('c', 2) });
  const failed = await confirm(app, confirmation({ payment_id: uid('c', 2), event_id: 'ev3', outcome: 'failed' }));
  assert.equal(failed.body.status, 'failed');
  assert.equal(failed.body.confirmed_at, undefined);
  assert.deepEqual(eventTypes(runtime), ['payment-confirmed', 'payment-failed']);
  assert.equal((await start(app)).status, 409);
});

test('TC-01-49 TC-02-141 TC-03-141 TC-04-181 Payment Service step 4: a refund never exceeds the amount paid less earlier refunds and the provider is asked to refund', async () => {
  const { app, runtime, state } = rig();
  await start(app);
  const refund = (amount, reference) => call(app, 'POST', `/internal/v1/payments/${uid('c', 1)}/refunds`, { headers: INTERNAL, body: { amount_minor: amount, reference } });
  assert.equal((await refund(100, 'r0')).status, 409);
  await confirm(app, confirmation());
  const first = await refund(3000, 'r1');
  assert.deepEqual(first.body, { refund_id: uuidFrom(`${uid('c', 1)}:r1`), payment_id: uid('c', 1), amount_minor: 3000, status: 'issued' });
  assert.deepEqual(state.refunds[0], { provider_reference: 'prov_c1', amount_minor: 3000, reference: uuidFrom(`${uid('c', 1)}:r1`) });
  const tooMuch = await refund(2001, 'r2');
  assert.equal(tooMuch.status, 409);
  assert.match(tooMuch.body.detail, /2000 still refundable/);
  assert.equal((await refund(2000, 'r3')).body.status, 'issued');
  const repeat = await refund(3000, 'r1');
  assert.equal(repeat.body.status, 'issued');
  assert.equal(state.refunds.length, 2);
  assert.equal((await runtime.store.get('payments', uid('c', 1))).refunded_minor, 5000);
  assert.equal((await call(app, 'POST', `/internal/v1/payments/${MISSING}/refunds`, { headers: INTERNAL, body: { amount_minor: 1, reference: 'x' } })).status, 404);
});

test('TC-01-50 TC-02-142 TC-03-142 TC-04-182 Payment Service step 5: publishes payment-confirmed, payment-failed or refund-issued and never stores or logs card data', async () => {
  const { app, runtime } = rig();
  await start(app);
  await confirm(app, confirmation());
  await call(app, 'POST', `/internal/v1/payments/${uid('c', 1)}/refunds`, { headers: INTERNAL, body: { amount_minor: 1000, reference: 'r1' } });
  assert.deepEqual(eventTypes(runtime), ['payment-confirmed', 'refund-issued']);
  assert.deepEqual(Object.keys(runtime.publisher.published[0].data).sort(), ['amount_minor', 'currency', 'customer_id', 'order_reference', 'payment_id', 'provider_reference']);
  const card = await call(app, 'POST', '/internal/v1/payments', { headers: INTERNAL, body: { order_reference: uid('c', 9), customer_id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1', amount_minor: 100, currency: 'EUR', return_url: 'https://x.test/?card=4111111111111111' } });
  assert.equal(card.status, 400);
  assert.equal(await runtime.store.get('payments', uid('c', 9)), null);
  const everything = JSON.stringify([...(await runtime.store.list('payments', { where: [], orderBy: [['id', 'asc']] })), runtime.lines, runtime.publisher.published]);
  assert.equal(/\b\d{13,19}\b/.test(everything), false);
});

test('TC-01-51 TC-02-143 TC-03-143 TC-04-183 Payment Service failure handling: when the provider does not answer the outcome is unknown, asked again later and no second payment is taken meanwhile', async () => {
  const { app, runtime, state, reconcile } = rig();
  state.down = true;
  const res = await start(app);
  assert.equal(res.status, 503);
  assert.equal((await runtime.store.get('payments', uid('c', 1))).status, 'unknown');
  assert.equal(runtime.lines.some((l) => l.severity === 'ERROR' && l.operation === 'startPayment'), true);
  assert.equal((await start(app)).status, 409);
  state.down = false;
  assert.equal((await start(app)).status, 409);
  assert.equal(await reconcile(), 0);
  state.lookups.set(uid('c', 1), { found: true, outcome: 'confirmed', provider_reference: 'prov_late' });
  assert.equal(await reconcile(), 1);
  const settled = await runtime.store.get('payments', uid('c', 1));
  assert.deepEqual([settled.status, settled.provider_reference, settled.confirmed_at], ['confirmed', 'prov_late', NOW.toISOString()]);
  assert.deepEqual(eventTypes(runtime), ['payment-confirmed']);
  assert.equal((await call(app, 'GET', `/v1/payments/${uid('c', 1)}`, { who: WHO.customerA })).body.status, 'confirmed');
});

test('COV-PAY-1 an unknown outcome the provider cannot find after 30 minutes becomes failed, a pending one waits and a lookup failure is skipped', async () => {
  const { app, runtime, state, reconcile } = rig();
  state.down = true;
  await start(app);
  await start(app, { order_reference: uid('c', 2) });
  await start(app, { order_reference: uid('c', 3) });
  state.down = false;
  state.lookups.set(uid('c', 2), { found: true, outcome: 'pending', provider_reference: 'prov_2' });
  state.lookupDown = true;
  assert.equal(await reconcile(), 0);
  state.lookupDown = false;
  assert.equal(await reconcile(), 0);
  assert.equal((await runtime.store.get('payments', uid('c', 2))).status, 'pending');
  state.now = new Date(NOW.getTime() + UNKNOWN_GIVE_UP_MINUTES * 60000);
  assert.equal(await reconcile(), 2);
  assert.equal((await runtime.store.get('payments', uid('c', 1))).status, 'failed');
  assert.equal((await runtime.store.get('payments', uid('c', 3))).status, 'failed');
  assert.equal((await runtime.store.get('payments', uid('c', 2))).status, 'pending');
  assert.deepEqual(eventTypes(runtime), ['payment-failed', 'payment-failed']);
  const sessionRetry = await start(app, { order_reference: uid('c', 2) });
  assert.equal(sessionRetry.status, 201);
  const retried = await start(app, { order_reference: uid('c', 1) });
  assert.equal(retried.status, 201);
  assert.equal((await runtime.store.get('payments', uid('c', 1))).status, 'pending');
});

test('COV-PAY-2 a failed refund keeps the decision, marks the refund pending repair and is repeated by the scheduled run', async () => {
  const { app, runtime, state, reconcile } = rig();
  await start(app);
  await confirm(app, confirmation());
  state.refundDown = true;
  const res = await call(app, 'POST', `/internal/v1/payments/${uid('c', 1)}/refunds`, { headers: INTERNAL, body: { amount_minor: 2000, reference: 'r1' } });
  assert.equal(res.status, 201);
  assert.equal(res.body.status, 'pending_repair');
  assert.equal((await runtime.store.get('payments', uid('c', 1))).refunded_minor, 2000);
  assert.equal((await call(app, 'POST', `/internal/v1/payments/${uid('c', 1)}/refunds`, { headers: INTERNAL, body: { amount_minor: 3001, reference: 'r2' } })).status, 409);
  assert.equal(await reconcile(), 0);
  state.refundDown = false;
  assert.equal(await reconcile(), 1);
  assert.equal((await runtime.store.get('refunds', uuidFrom(`${uid('c', 1)}:r1`))).status, 'issued');
  assert.deepEqual(eventTypes(runtime), ['payment-confirmed', 'refund-issued']);
});

test('COV-PAY-3 getPayment shows the status to its owner only and the order id once the order exists', async () => {
  const { app, consume } = rig();
  await start(app);
  const pending = await call(app, 'GET', `/v1/payments/${uid('c', 1)}`, { who: WHO.customerA });
  assert.deepEqual(pending.body, { payment_id: uid('c', 1), status: 'pending', amount_minor: 5000, currency: 'EUR', created_at: NOW.toISOString(), provider_reference: 'prov_c1' });
  await confirm(app, confirmation());
  assert.equal(await consume({ type: 'order-placed', data: { payment_id: uid('c', 1), order_id: uid('o', 1) } }), true);
  assert.equal(await consume({ type: 'order-placed', data: { payment_id: MISSING, order_id: uid('o', 2) } }), false);
  assert.equal(await consume({ type: 'stock-changed', data: {} }), false);
  const done = await call(app, 'GET', `/v1/payments/${uid('c', 1)}`, { who: WHO.customerA });
  assert.equal(done.body.order_id, uid('o', 1));
  assert.equal(done.body.status, 'confirmed');
  assert.equal((await call(app, 'GET', `/v1/payments/${uid('c', 1)}`, { who: WHO.customerB })).status, 403);
  assert.equal((await call(app, 'GET', `/v1/payments/${uid('c', 1)}`, { who: WHO.sellerA })).status, 403);
  assert.equal((await call(app, 'GET', `/v1/payments/${uid('c', 1)}`)).status, 401);
  assert.equal((await call(app, 'GET', `/v1/payments/${MISSING}`, { who: WHO.customerA })).status, 404);
});

test('COV-PAY-4 the internal routes refuse callers that are not named service accounts and validate the amount', async () => {
  const { app } = rig();
  assert.equal((await call(app, 'POST', '/internal/v1/payments', { who: WHO.customerA, body: {} })).status, 401);
  assert.equal((await start(app, { amount_minor: 0 })).status, 400);
  assert.equal((await start(app, { currency: 'eur' })).status, 400);
});

test('COV-PAY-5 the provider gateway posts sessions, looks them up and refunds with the key and a timeout, and reports failures as unavailable', async () => {
  const calls = [];
  const reply = (ok, body) => async (url, init) => { calls.push([init.method, url, init.body && JSON.parse(init.body), init.headers.authorization]); return { ok, json: async () => body }; };
  const gateway = createProviderGateway({ fetchImpl: reply(true, { provider_reference: 'p1' }), baseUrl: 'http://provider', apiKey: 'key-1', timeoutMs: 500 });
  assert.deepEqual(await gateway.startSession({ reference: 'r', amount_minor: 10, currency: 'EUR', return_url: 'http://back' }), { provider_reference: 'p1' });
  await gateway.lookup('r 1');
  await gateway.refund({ provider_reference: 'p1', amount_minor: 5, reference: 'rf1' });
  assert.deepEqual(calls.map((c) => [c[0], c[1]]), [['POST', 'http://provider/sessions'], ['GET', 'http://provider/sessions?reference=r%201'], ['POST', 'http://provider/refunds']]);
  assert.deepEqual(calls[0][2], { reference: 'r', amount_minor: 10, currency: 'EUR', return_url: 'http://back' });
  assert.equal(calls[0][3], 'Bearer key-1');
  assert.equal(calls[1][2], undefined);
  const refused = createProviderGateway({ fetchImpl: reply(false, {}), baseUrl: 'http://provider', apiKey: 'k', timeoutMs: 500 });
  await assert.rejects(refused.lookup('r'), (e) => e.status === 503);
  const silent = createProviderGateway({ fetchImpl: async () => { throw new Error('timeout'); }, baseUrl: 'http://provider', apiKey: 'k', timeoutMs: 500 });
  await assert.rejects(silent.lookup('r'), (e) => e.status === 503);
});

test('COV-PAY-6 the handler builds the provider gateway from the environment and flushes the outbox', async () => {
  const runtime = memoryRuntime({ env: { PAYMENT_PROVIDER_URL: 'http://provider', PAYMENT_PROVIDER_API_KEY: 'k', PROVIDER_TIMEOUT_MS: '100', PAYMENT_SIGNING_SECRET: SECRET }, fetchImpl: async () => ({ ok: true, json: async () => ({ provider_reference: 'p', hosted_url: 'h', expires_at: 'e' }) }) });
  const handler = createHandler(runtime);
  const res = await start(handler.app);
  assert.equal(res.status, 201);
  assert.equal(await handler.flush(), 0);
});

test('COV-PAY-7 a pending payment whose provider stops answering becomes unknown, keeps its creation time and is shown as pending to the customer', async () => {
  const { app, runtime, state } = rig();
  await start(app);
  state.down = true;
  assert.equal((await start(app)).status, 503);
  const stored = await runtime.store.get('payments', uid('c', 1));
  assert.deepEqual([stored.status, stored.created_at], ['unknown', NOW.toISOString()]);
  assert.equal((await call(app, 'GET', `/v1/payments/${uid('c', 1)}`, { who: WHO.customerA })).body.status, 'pending');
});
