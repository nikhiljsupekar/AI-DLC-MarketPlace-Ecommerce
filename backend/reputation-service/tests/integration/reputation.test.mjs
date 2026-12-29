import test from 'node:test';
import assert from 'node:assert/strict';
import { LOCAL, TOKENS, gate, http, isProblem, seedLocal, subOf, uniq, newUuid } from './support.mjs';
import { EVENT_BUS_NEEDS, apiEntry, eventBus } from './infrastructure.mjs';
import * as flows from './flows.mjs';

// A delivered order of customer A with one seller: seeded into the Ordering stand-in locally, produced by the real checkout flow on the deployed environment.
async function deliveredOrder() {
  if (LOCAL) {
    const order = { id: newUuid(), customer_id: subOf(TOKENS.customerA), status: 'delivered', seller_ids: [newUuid()], listing_ids: [newUuid()] };
    order.order_id = order.id;
    await seedLocal('orders_fake', order);
    return order;
  }
  return flows.deliveredOrder({ customerToken: TOKENS.customerA, sellerToken: TOKENS.sellerA });
}

test('TC-03-10 Reputation Service handles getReputation on dev', gate(async () => {
  const order = await deliveredOrder();
  await http('POST', '/v1/ratings', { token: TOKENS.customerA, body: { order_id: order.order_id, score: 4 } });
  const res = await http('GET', `/v1/reputations/${order.seller_ids[0]}`, { token: TOKENS.customerA });
  assert.equal(res.status, 200);
  assert.ok(res.body.rating_count >= 1);
  assert.ok(res.body.average_rating >= 1 && res.body.average_rating <= 5);
  assert.equal(res.body.seller_id, order.seller_ids[0]);
}));

test('TC-03-36 Reputation Service handles createRating on dev', gate(async () => {
  const order = await deliveredOrder();
  const res = await http('POST', '/v1/ratings', { token: TOKENS.customerA, body: { order_id: order.order_id, score: 5, comment: 'Synthetic comment' }, key: uniq('key') });
  assert.equal(res.status, 201);
  assert.equal(res.body.order_id, order.order_id);
  assert.equal(res.body.score, 5);
  assert.equal(res.body.comment, 'Synthetic comment');
  assert.ok(res.body.rating_id && res.body.created_at);
}));

test('TC-03-37 Reputation Service refuses createRating without the right role or token', gate(async () => {
  const order = await deliveredOrder();
  const wrongRole = await http('POST', '/v1/ratings', { token: TOKENS.sellerA, body: { order_id: order.order_id, score: 5 } });
  const none = await http('POST', '/v1/ratings', { body: { order_id: order.order_id, score: 5 } });
  assert.ok(isProblem(wrongRole, 403));
  assert.ok(isProblem(none, 401));
  const notMine = await http('POST', '/v1/ratings', { token: TOKENS.customerB, body: { order_id: order.order_id, score: 5 } });
  assert.ok(isProblem(notMine, 403));
  const mine = await http('POST', '/v1/ratings', { token: TOKENS.customerA, body: { order_id: order.order_id, score: 5 } });
  assert.equal(mine.status, 201);
}));

test('TC-03-77 A seller with no ratings shows zero ratings', gate(async () => {
  const res = await http('GET', `/v1/reputations/${newUuid()}`);
  assert.equal(res.status, 200);
  assert.equal(res.body.rating_count, 0);
  assert.equal(res.body.average_rating, undefined);
}));

test('TC-03-95 A second rating for the same order is refused', gate(async () => {
  const order = await deliveredOrder();
  const before = (await http('GET', `/v1/reputations/${order.seller_ids[0]}`)).body.rating_count;
  const first = await http('POST', '/v1/ratings', { token: TOKENS.customerA, body: { order_id: order.order_id, score: 4 } });
  assert.equal(first.status, 201);
  const second = await http('POST', '/v1/ratings', { token: TOKENS.customerA, body: { order_id: order.order_id, score: 1 } });
  assert.ok(isProblem(second, 409));
  const reputation = await http('GET', `/v1/reputations/${order.seller_ids[0]}`);
  assert.equal(reputation.body.rating_count, before + 1);
}));

test('TC-03-99 API Entry refuses a call with an invalid or expired token', gate(async () => {
  assert.deepEqual(await apiEntry.refusesBadTokens({ method: 'POST', path: '/v1/ratings', token: TOKENS.customerA, body: { order_id: newUuid(), score: 5 } }), [401, 401, 401]);
}));

test('TC-03-114 Event Bus redelivers an event when a subscriber fails and a repeat changes nothing', gate(async () => {
  assert.equal(await eventBus.redelivers('rating-submitted'), true);
}, { needs: EVENT_BUS_NEEDS }));
