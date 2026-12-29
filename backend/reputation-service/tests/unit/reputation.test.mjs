import test from 'node:test';
import assert from 'node:assert/strict';
import { createHandler } from '../../src/handler.mjs';
import { createOrderingPort } from '../../src/ports.mjs';
import { ApiError } from '../../src/kernel/errors.mjs';
import { uuidFrom } from '../../src/kernel/util.mjs';
import { MISSING, WHO, call, memoryRuntime, problemFields, uid } from './support.mjs';

const delivered = { order_id: uid('o', 1), customer_id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1', status: 'delivered', seller_ids: [uid('s', 1), uid('s', 2)], listing_ids: [uid('l', 1)] };

function rig(orders = { [uid('o', 1)]: delivered }) {
  const asked = [];
  const ordering = {
    getOrder: async (id) => {
      asked.push(id);
      if (!orders[id]) throw new ApiError(404, 'The resource does not exist', {});
      return orders[id];
    },
  };
  const runtime = memoryRuntime({ ordering });
  const handler = createHandler(runtime);
  return { runtime, asked, ...handler };
}
const rate = (app, body, who = WHO.customerA) => call(app, 'POST', '/v1/ratings', { who, body });

test('TC-03-96 Ratings of 1 and 5 are accepted and 0 and 6 are refused with a problem body', async () => {
  const { app } = rig({ [uid('o', 1)]: delivered, [uid('o', 2)]: { ...delivered, order_id: uid('o', 2) }, [uid('o', 3)]: { ...delivered, order_id: uid('o', 3) }, [uid('o', 4)]: { ...delivered, order_id: uid('o', 4) } });
  const results = [];
  for (const [order, score] of [[uid('o', 1), 0], [uid('o', 2), 1], [uid('o', 3), 5], [uid('o', 4), 6]]) results.push(await rate(app, { order_id: order, score }));
  assert.deepEqual(results.map((r) => r.status), [400, 201, 201, 400]);
  assert.deepEqual(problemFields(results[0]), ['score']);
  assert.equal(results[0].headers['content-type'], 'application/problem+json');
  assert.equal(results[1].body.score, 1);
  assert.equal(results[2].body.score, 5);
  assert.equal((await rate(app, { order_id: uid('o', 1), score: 4.5 })).status, 400);
});

test('TC-03-144 Reputation Service step 1: asks the Ordering Service whether the order is delivered and belongs to the caller, and refuses otherwise', async () => {
  const { app, asked } = rig({ [uid('o', 1)]: delivered, [uid('o', 2)]: { ...delivered, order_id: uid('o', 2), status: 'shipped' } });
  assert.equal((await rate(app, { order_id: uid('o', 1), score: 4 })).status, 201);
  assert.deepEqual(asked, [uid('o', 1)]);
  const notDelivered = await rate(app, { order_id: uid('o', 2), score: 4 });
  assert.equal(notDelivered.status, 409);
  const otherCustomer = await rate(app, { order_id: uid('o', 1), score: 4 }, WHO.customerB);
  assert.equal(otherCustomer.status, 403);
  const unknown = await rate(app, { order_id: MISSING, score: 4 });
  assert.equal(unknown.status, 403);
  assert.equal((await rate(app, { order_id: uid('o', 1), score: 4 }, WHO.sellerA)).status, 403);
  assert.equal((await rate(app, { order_id: uid('o', 1), score: 4 }, {})).status, 401);
});

test('TC-03-145 Reputation Service step 2: refuses a second rating for the same order and keeps the first', async () => {
  const { app, runtime } = rig();
  assert.equal((await rate(app, { order_id: uid('o', 1), score: 4 })).status, 201);
  const second = await rate(app, { order_id: uid('o', 1), score: 1 });
  assert.equal(second.status, 409);
  assert.equal((await runtime.store.get('ratings', uid('o', 1))).score, 4);
  const reputation = await call(app, 'GET', `/v1/reputations/${uid('s', 1)}`);
  assert.equal(reputation.body.rating_count, 1);
});

test('TC-03-146 Reputation Service step 3: stores the rating, updates the seller and product averages and publishes a rating-submitted event', async () => {
  const { app, runtime } = rig({ [uid('o', 1)]: delivered, [uid('o', 2)]: { ...delivered, order_id: uid('o', 2) } });
  const first = await rate(app, { order_id: uid('o', 1), score: 5, comment: 'Arrived early' });
  assert.deepEqual(first.body, { rating_id: uuidFrom(`rating:${uid('o', 1)}`), order_id: uid('o', 1), seller_id: uid('s', 1), score: 5, created_at: '2026-10-14T10:00:00.000Z', comment: 'Arrived early' });
  assert.equal(first.headers.location, `/v1/ratings/${uuidFrom(`rating:${uid('o', 1)}`)}`);
  await rate(app, { order_id: uid('o', 2), score: 2 });
  assert.deepEqual((await call(app, 'GET', `/v1/reputations/${uid('s', 1)}`)).body, { seller_id: uid('s', 1), rating_count: 2, average_rating: 3.5 });
  assert.deepEqual((await call(app, 'GET', `/v1/reputations/${uid('s', 2)}`)).body, { seller_id: uid('s', 2), rating_count: 2, average_rating: 3.5 });
  assert.equal((await runtime.store.get('reputations', `product:${uid('l', 1)}`)).rating_sum, 7);
  const events = runtime.publisher.published.filter((e) => e.type === 'rating-submitted');
  assert.equal(events.length, 2);
  assert.deepEqual(events[1].data.averages.find((a) => a.subject === `seller:${uid('s', 1)}`), { subject: `seller:${uid('s', 1)}`, average_rating: 3.5, rating_count: 2 });
});

test('TC-03-147 Reputation Service failure handling: when the average update fails the rating is kept and the average is recomputed from the stored ratings', async () => {
  const { app, runtime } = rig({ [uid('o', 1)]: delivered, [uid('o', 2)]: { ...delivered, order_id: uid('o', 2) }, [uid('o', 3)]: { ...delivered, order_id: uid('o', 3) } });
  await rate(app, { order_id: uid('o', 1), score: 4 });
  const transaction = runtime.store.transaction;
  runtime.store.transaction = async () => { throw new Error('write failed'); };
  const res = await rate(app, { order_id: uid('o', 2), score: 2 });
  assert.equal(res.status, 201);
  assert.equal((await runtime.store.get('ratings', uid('o', 2))).score, 2);
  assert.deepEqual((await call(app, 'GET', `/v1/reputations/${uid('s', 1)}`)).body, { seller_id: uid('s', 1), rating_count: 2, average_rating: 3 });
  assert.equal(runtime.lines.some((l) => l.message.startsWith('average update failed')), true);
  const set = runtime.store.set;
  runtime.store.set = async () => { throw new Error('store down'); };
  const kept = await rate(app, { order_id: uid('o', 3), score: 1 });
  assert.equal(kept.status, 201);
  assert.equal((await runtime.store.get('ratings', uid('o', 3))).score, 1);
  assert.equal(runtime.lines.some((l) => l.severity === 'ERROR' && l.message.startsWith('average recompute failed')), true);
  runtime.store.set = set;
  runtime.store.transaction = transaction;
});

test('COV-REP-1 a seller without ratings shows zero ratings and no invented average, and the reputation is public', async () => {
  const { app } = rig();
  const res = await call(app, 'GET', `/v1/reputations/${MISSING}`);
  assert.deepEqual(res.body, { seller_id: MISSING, rating_count: 0 });
});

test('COV-REP-2 a repeated create request with the same Idempotency-Key returns the stored answer', async () => {
  const { app, asked } = rig();
  const body = { order_id: uid('o', 1), score: 5 };
  const first = await call(app, 'POST', '/v1/ratings', { who: WHO.customerA, body, key: 'k1' });
  const again = await call(app, 'POST', '/v1/ratings', { who: WHO.customerA, body, key: 'k1' });
  assert.equal(again.status, 201);
  assert.deepEqual(again.body, first.body);
  assert.equal(asked.length, 1);
});

test('COV-REP-3 an upstream failure of the Ordering Service is passed on and nothing is stored', async () => {
  const runtime = memoryRuntime({ ordering: { getOrder: async () => { throw new ApiError(503, 'A dependency is unavailable; retry later', {}); } } });
  const { app } = createHandler(runtime);
  const res = await rate(app, { order_id: uid('o', 1), score: 3 });
  assert.equal(res.status, 503);
  assert.equal(await runtime.store.count('ratings', []), 0);
});

test('COV-REP-4 the ordering port calls the internal order route and the handler builds it from the environment and flushes the outbox', async () => {
  const calls = [];
  const client = { call: async (method, path) => { calls.push([method, path]); return delivered; } };
  const port = createOrderingPort(client);
  assert.deepEqual(await port.getOrder('o 1'), delivered);
  assert.deepEqual(calls, [['GET', '/internal/v1/orders/o%201']]);
  const runtime = memoryRuntime({ env: { ORDERING_SERVICE_URL: 'http://ordering' }, clientFor: (url) => { calls.push(['client', url]); return client; } });
  const handler = createHandler(runtime);
  assert.deepEqual(calls[1], ['client', 'http://ordering']);
  assert.equal((await rate(handler.app, { order_id: uid('o', 1), score: 5 })).status, 201);
  assert.equal(await handler.flush(), 0);
  assert.equal(await handler.service.recompute('seller', uid('s', 1)) !== undefined, true);
});

test('COV-REP-5 a store failure while saving the rating is a failure, not a duplicate', async () => {
  const { app, runtime } = rig();
  runtime.store.create = async () => { throw new Error('store down'); };
  assert.equal((await rate(app, { order_id: uid('o', 1), score: 5 })).status, 500);
});
