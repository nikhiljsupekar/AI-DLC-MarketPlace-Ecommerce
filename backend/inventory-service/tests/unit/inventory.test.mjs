import test from 'node:test';
import assert from 'node:assert/strict';
import { createHandler } from '../../src/handler.mjs';
import { createInventoryService } from '../../src/service.mjs';
import { createApp } from '../../src/kernel/app.mjs';
import { buildRoutes } from '../../src/routes.mjs';
import { TxConflict } from '../../src/kernel/errors.mjs';
import { INTERNAL, MISSING, WHO, call, memoryRuntime, problemFields, uid } from './support.mjs';

async function rig(extra = {}) {
  const runtime = memoryRuntime(extra);
  const slept = [];
  const handler = createHandler(runtime);
  const service = createInventoryService({ ...runtime, sleeper: async (ms) => slept.push(ms) });
  const app = createApp({ routes: buildRoutes(service), store: runtime.store, log: runtime.log, clock: runtime.clock, makeId: runtime.makeId, internalCallers: runtime.internalCallers });
  await runtime.store.set('stocks', uid('l', 1), { listing_id: uid('l', 1), seller_id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1', stock_quantity: 5, reserved_quantity: 1, updated_at: '2026-10-14T09:00:00.000Z' });
  await runtime.store.set('stocks', uid('l', 2), { listing_id: uid('l', 2), seller_id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1', stock_quantity: 3, reserved_quantity: 0, updated_at: '2026-10-14T09:00:00.000Z' });
  return { runtime, service, app, slept, handler };
}
const reserveBody = (reference, lines) => ({ headers: INTERNAL, body: { reference, lines } });

test('TC-01-25 TC-02-119 TC-03-119 TC-04-160 Inventory Service step 1: a stock change stores a value that is not negative and publishes a stock-changed event', async () => {
  const { app, runtime } = await rig();
  const res = await call(app, 'PUT', `/v1/stocks/${uid('l', 1)}`, { who: WHO.sellerA, body: { stock_quantity: 12 } });
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { listing_id: uid('l', 1), stock_quantity: 12, reserved_quantity: 1, available_quantity: 11, updated_at: '2026-10-14T10:00:00.000Z' });
  assert.equal((await runtime.store.get('stocks', uid('l', 1))).stock_quantity, 12);
  assert.deepEqual(runtime.publisher.published.map((e) => [e.type, e.data.available_quantity]), [['stock-changed', 11]]);
  const negative = await call(app, 'PUT', `/v1/stocks/${uid('l', 1)}`, { who: WHO.sellerA, body: { stock_quantity: -1 } });
  assert.equal(negative.status, 400);
  assert.deepEqual(problemFields(negative), ['stock_quantity']);
  assert.equal((await runtime.store.get('stocks', uid('l', 1))).stock_quantity, 12);
});

test('TC-01-26 TC-02-120 TC-03-120 TC-04-161 Inventory Service step 2: a reserve request checks stock minus reserved units and adds the reservation, otherwise refuses with the maximum available', async () => {
  const { app, runtime } = await rig();
  const ok = await call(app, 'POST', '/internal/v1/reservations', reserveBody(uid('p', 1), [{ listing_id: uid('l', 1), quantity: 4 }, { listing_id: uid('l', 2), quantity: 1 }]));
  assert.equal(ok.status, 201);
  assert.deepEqual(ok.body, { reference: uid('p', 1), status: 'reserved' });
  assert.equal((await runtime.store.get('stocks', uid('l', 1))).reserved_quantity, 5);
  assert.equal((await runtime.store.get('stocks', uid('l', 2))).reserved_quantity, 1);
  const refused = await call(app, 'POST', '/internal/v1/reservations', reserveBody(uid('p', 2), [{ listing_id: uid('l', 2), quantity: 2 }, { listing_id: uid('l', 1), quantity: 1 }]));
  assert.equal(refused.status, 409);
  assert.equal(refused.body.max_available_quantity, 0);
  assert.equal(await runtime.store.get('reservations', uid('p', 2)), null);
  assert.equal((await runtime.store.get('stocks', uid('l', 2))).reserved_quantity, 1);
  const unknown = await call(app, 'POST', '/internal/v1/reservations', reserveBody(uid('p', 3), [{ listing_id: MISSING, quantity: 1 }]));
  assert.equal(unknown.body.max_available_quantity, 0);
  const again = await call(app, 'POST', '/internal/v1/reservations', reserveBody(uid('p', 1), [{ listing_id: uid('l', 1), quantity: 4 }]));
  assert.deepEqual(again.body, { reference: uid('p', 1), status: 'reserved' });
  assert.equal((await runtime.store.get('stocks', uid('l', 1))).reserved_quantity, 5);
  const merged = await call(app, 'POST', '/internal/v1/reservations', reserveBody(uid('p', 4), [{ listing_id: uid('l', 2), quantity: 1 }, { listing_id: uid('l', 2), quantity: 1 }]));
  assert.equal(merged.status, 201);
  assert.equal((await runtime.store.get('stocks', uid('l', 2))).reserved_quantity, 3);
});

test('TC-01-27 TC-02-121 TC-03-121 TC-04-162 Inventory Service step 3: a release request removes the reservation in one transaction and a repeat changes nothing', async () => {
  const { app, runtime } = await rig();
  await call(app, 'POST', '/internal/v1/reservations', reserveBody(uid('p', 1), [{ listing_id: uid('l', 2), quantity: 2 }]));
  const released = await call(app, 'POST', `/internal/v1/reservations/${uid('p', 1)}/release`, { headers: INTERNAL, body: {} });
  assert.deepEqual(released.body, { reference: uid('p', 1), status: 'released' });
  assert.equal((await runtime.store.get('stocks', uid('l', 2))).reserved_quantity, 0);
  assert.equal((await runtime.store.get('stocks', uid('l', 2))).stock_quantity, 3);
  const repeat = await call(app, 'POST', `/internal/v1/reservations/${uid('p', 1)}/release`, { headers: INTERNAL, body: {} });
  assert.equal(repeat.status, 200);
  assert.equal((await runtime.store.get('stocks', uid('l', 2))).reserved_quantity, 0);
  assert.equal((await call(app, 'POST', `/internal/v1/reservations/${MISSING}/release`, { headers: INTERNAL, body: {} })).status, 404);
});

test('TC-01-28 TC-02-122 TC-03-122 TC-04-163 Inventory Service step 4: a sell request turns the reservation into a sale, reduces the stock and publishes a stock-changed event', async () => {
  const { app, runtime } = await rig();
  await call(app, 'POST', '/internal/v1/reservations', reserveBody(uid('p', 1), [{ listing_id: uid('l', 2), quantity: 2 }]));
  const sold = await call(app, 'POST', `/internal/v1/reservations/${uid('p', 1)}/sale`, { headers: INTERNAL, body: {} });
  assert.deepEqual(sold.body, { reference: uid('p', 1), status: 'sold' });
  const stock = await runtime.store.get('stocks', uid('l', 2));
  assert.deepEqual([stock.stock_quantity, stock.reserved_quantity], [1, 0]);
  assert.deepEqual(runtime.publisher.published.map((e) => [e.type, e.data.stock_quantity, e.data.available_quantity]), [['stock-changed', 1, 1]]);
  const repeat = await call(app, 'POST', `/internal/v1/reservations/${uid('p', 1)}/sale`, { headers: INTERNAL, body: {} });
  assert.equal(repeat.status, 200);
  assert.equal((await runtime.store.get('stocks', uid('l', 2))).stock_quantity, 1);
  assert.equal(runtime.publisher.published.length, 1);
  await call(app, 'POST', '/internal/v1/reservations', reserveBody(uid('p', 2), [{ listing_id: uid('l', 1), quantity: 1 }]));
  await call(app, 'POST', `/internal/v1/reservations/${uid('p', 2)}/release`, { headers: INTERNAL, body: {} });
  const afterRelease = await call(app, 'POST', `/internal/v1/reservations/${uid('p', 2)}/sale`, { headers: INTERNAL, body: {} });
  assert.equal(afterRelease.status, 409);
});

test('TC-01-29 TC-02-123 TC-03-123 TC-04-164 Inventory Service failure handling: a transaction conflict is retried 3 times with a back-off, then refused and no reservation is stored', async () => {
  const { app, runtime, slept } = await rig();
  let attempts = 0;
  const original = runtime.store.transaction;
  runtime.store.transaction = async () => {
    attempts += 1;
    throw new TxConflict('busy');
  };
  const res = await call(app, 'POST', '/internal/v1/reservations', reserveBody(uid('p', 9), [{ listing_id: uid('l', 1), quantity: 1 }]));
  assert.equal(attempts, 3);
  assert.deepEqual(slept, [20, 40]);
  assert.equal(res.status, 409);
  runtime.store.transaction = original;
  assert.equal(await runtime.store.get('reservations', uid('p', 9)), null);
  assert.equal((await runtime.store.get('stocks', uid('l', 1))).reserved_quantity, 1);
  runtime.store.transaction = async () => { throw new Error('store down'); };
  const crashed = await call(app, 'POST', '/internal/v1/reservations', reserveBody(uid('p', 10), [{ listing_id: uid('l', 1), quantity: 1 }]));
  assert.equal(crashed.status, 500);
});

test('COV-INV-1 only one of 100 simultaneous reservations for the last unit succeeds', async () => {
  const { app, runtime } = await rig();
  await runtime.store.set('stocks', uid('l', 99), { listing_id: uid('l', 99), seller_id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1', stock_quantity: 1, reserved_quantity: 0, updated_at: 'x' });
  const results = await Promise.all(Array.from({ length: 100 }, (_, i) => call(app, 'POST', '/internal/v1/reservations', reserveBody(uid('p', i), [{ listing_id: uid('l', 99), quantity: 1 }]))));
  assert.equal(results.filter((r) => r.status === 201).length, 1);
  assert.equal(results.filter((r) => r.status === 409).length, 99);
  assert.equal((await runtime.store.get('stocks', uid('l', 99))).reserved_quantity, 1);
});

test('COV-INV-2 getStock returns the levels of an own listing and refuses other sellers and unknown listings', async () => {
  const { app } = await rig();
  const own = await call(app, 'GET', `/v1/stocks/${uid('l', 1)}`, { who: WHO.sellerA });
  assert.deepEqual(own.body, { listing_id: uid('l', 1), stock_quantity: 5, reserved_quantity: 1, available_quantity: 4, updated_at: '2026-10-14T09:00:00.000Z' });
  assert.equal((await call(app, 'GET', `/v1/stocks/${uid('l', 1)}`, { who: WHO.sellerB })).status, 403);
  assert.equal((await call(app, 'GET', `/v1/stocks/${uid('l', 1)}`, { who: WHO.customerA })).status, 403);
  assert.equal((await call(app, 'GET', `/v1/stocks/${uid('l', 1)}`)).status, 401);
  assert.equal((await call(app, 'GET', `/v1/stocks/${MISSING}`, { who: WHO.sellerA })).status, 404);
});

test('COV-INV-3 updateStock never sets the stock below the reserved units and refuses other sellers', async () => {
  const { app, runtime } = await rig();
  await runtime.store.set('stocks', uid('l', 3), { listing_id: uid('l', 3), seller_id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1', stock_quantity: 5, reserved_quantity: 3, updated_at: 'x' });
  const below = await call(app, 'PUT', `/v1/stocks/${uid('l', 3)}`, { who: WHO.sellerA, body: { stock_quantity: 2 } });
  assert.equal(below.status, 409);
  assert.match(below.body.detail, /3 reserved units/);
  assert.equal((await call(app, 'PUT', `/v1/stocks/${uid('l', 3)}`, { who: WHO.sellerA, body: { stock_quantity: 3 } })).status, 200);
  assert.equal((await call(app, 'PUT', `/v1/stocks/${uid('l', 3)}`, { who: WHO.sellerB, body: { stock_quantity: 9 } })).status, 403);
  assert.equal((await call(app, 'PUT', `/v1/stocks/${MISSING}`, { who: WHO.sellerA, body: { stock_quantity: 9 } })).status, 404);
  assert.equal((await runtime.store.get('stocks', uid('l', 3))).stock_quantity, 3);
});

test('COV-INV-4 internal availability and listing events', async () => {
  const { app, runtime, service } = await rig();
  const seen = await call(app, 'GET', `/internal/v1/stocks/${uid('l', 1)}`, { headers: INTERNAL });
  assert.equal(seen.body.available_quantity, 4);
  assert.equal(seen.body.seller_id, 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1');
  assert.equal((await call(app, 'GET', `/internal/v1/stocks/${MISSING}`, { headers: INTERNAL })).status, 404);
  assert.equal((await call(app, 'GET', `/internal/v1/stocks/${uid('l', 1)}`, { who: WHO.operator })).status, 401);
  assert.equal(await service.consume({ type: 'listing-published', data: {} }), false);
  assert.equal(await service.consume({ type: 'listing-changed', data: { listing_id: 'x' } }), false);
  assert.equal(await service.consume({ type: 'listing-changed', data: { listing_id: 'n1', seller_id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2', stock_quantity: 7 } }), true);
  assert.equal((await runtime.store.get('stocks', 'n1')).stock_quantity, 7);
  assert.equal(await service.consume({ type: 'listing-changed', data: { listing_id: uid('l', 1), seller_id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1', stock_quantity: 0 } }), true);
  assert.equal((await runtime.store.get('stocks', uid('l', 1))).stock_quantity, 1);
});

test('COV-INV-5 the handler wires the routes, the event consumer and the outbox flush to the runtime', async () => {
  const { handler, runtime } = await rig();
  assert.equal((await handler.app.handle({ method: 'GET', path: '/nothing', query: {}, headers: {} })).status, 404);
  assert.equal(await handler.consume({ type: 'other', data: {} }), false);
  runtime.publisher.failing = true;
  await call(handler.app, 'PUT', `/v1/stocks/${uid('l', 1)}`, { who: WHO.sellerA, body: { stock_quantity: 9 } });
  assert.equal(await runtime.store.count('outbox', []), 1);
  runtime.publisher.failing = false;
  assert.equal(await handler.flush(), 1);
});
