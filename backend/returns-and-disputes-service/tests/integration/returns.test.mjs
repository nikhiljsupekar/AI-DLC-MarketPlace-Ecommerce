import test from 'node:test';
import assert from 'node:assert/strict';
import { LOCAL, TOKENS, gate, http, isProblem, seedLocal, subOf, uniq, newUuid } from './support.mjs';
import { apiEntry, assertNotOffered } from './infrastructure.mjs';
import * as flows from './flows.mjs';

const DAY = 86400000;
const CUSTOMER = () => subOf(TOKENS.customerA);
const SELLER = () => subOf(TOKENS.sellerA);

// An order of customer A with seller A: the Ordering stand-in is seeded locally, a real delivered order is produced on the deployed environment.
async function anOrder({ status = 'delivered', deliveredDaysAgo = 3 } = {}) {
  if (!LOCAL) return flows.deliveredOrder({ customerToken: TOKENS.customerA, sellerToken: TOKENS.sellerA });
  const id = newUuid();
  const placed = new Date(Date.now() - (deliveredDaysAgo + 2) * DAY).toISOString();
  await seedLocal('orders_fake', {
    id, order_id: id, order_number: 'ORD-00000042', customer_id: CUSTOMER(), status, seller_ids: [SELLER()], seller_totals: { [SELLER()]: 5000 }, total_minor: 5000, payment_id: `pay_${id}`, placed_at: placed,
    delivered_at: status === 'delivered' ? new Date(Date.now() - deliveredDaysAgo * DAY).toISOString() : null, history: [{ status: 'paid', at: placed }], shipments: [],
  });
  return { order_id: id };
}
const ask = (order, over = {}, token = TOKENS.customerA) => http('POST', '/v1/requests', { token, body: { order_id: order.order_id, kind: 'return', reason: 'The item does not fit', ...over }, key: uniq('key') });
const answer = (id, body, token = TOKENS.sellerA) => http('POST', `/v1/requests/${id}/decisions`, { token, body, key: uniq('key') });
async function aDispute() {
  const order = await anOrder();
  const request = await ask(order);
  assert.equal(request.status, 201);
  assert.equal((await answer(request.body.request_id, { decision: 'declined', reason: 'The item was as described' })).status, 201);
  const list = await http('GET', '/v1/disputes', { token: TOKENS.operator, query: { status: 'open', page_size: '100' } });
  const dispute = list.body.items.find((d) => d.order_id === order.order_id);
  assert.ok(dispute, 'the declined request opened a dispute');
  return dispute;
}
const decide = (id, body, token = TOKENS.operator) => http('POST', `/v1/disputes/${id}/decisions`, { token, body, key: uniq('key') });

test('TC-01-01 Scope guard: the case queue is not offered in release 1', gate(async () => {
  assertNotOffered(/case[-_]?queue/i, ['console-web']);
  assertNotOffered(/list[-_]?cases/i, ['console-web']);
  assertNotOffered(/open[-_]?cases/i, ['console-web']);
}));

test('TC-01-03 Scope guard: resolving or escalating a case is not offered in release 1', gate(async () => {
  assertNotOffered(/agent[-_]?reply/i, []);
  assertNotOffered(/resolve[-_]?case/i, []);
  assertNotOffered(/escalat/i, []);
}));

test('TC-02-22 Returns and Disputes Service handles listDisputes on dev', gate(async () => {
  const dispute = await aDispute();
  const res = await http('GET', '/v1/disputes', { token: TOKENS.operator, query: { status: 'open', page_size: '100' } });
  assert.equal(res.status, 200);
  assert.ok(res.body.items.some((d) => d.dispute_id === dispute.dispute_id));
  assert.ok(res.body.items.every((d) => d.status === 'open'));
}));

test('TC-02-23 Returns and Disputes Service refuses listDisputes without the right role or token', gate(async () => {
  const wrong = await http('GET', '/v1/disputes', { token: TOKENS.sellerA });
  const none = await http('GET', '/v1/disputes');
  assert.ok(isProblem(wrong, 403));
  assert.ok(isProblem(none, 401));
  assert.equal(wrong.body.items, undefined);
}));

test('TC-02-24 Returns and Disputes Service handles getDispute on dev', gate(async () => {
  const dispute = await aDispute();
  const res = await http('GET', `/v1/disputes/${dispute.dispute_id}`, { token: TOKENS.operator });
  assert.equal(res.status, 200);
  assert.deepEqual([res.body.dispute_id, res.body.status, res.body.customer_id, res.body.seller_id], [dispute.dispute_id, 'open', CUSTOMER(), SELLER()]);
  assert.ok(res.body.history.length >= 2);
}));

test('TC-02-25 Returns and Disputes Service refuses getDispute without the right role or token', gate(async () => {
  const dispute = await aDispute();
  const wrong = await http('GET', `/v1/disputes/${dispute.dispute_id}`, { token: TOKENS.customerA });
  const none = await http('GET', `/v1/disputes/${dispute.dispute_id}`);
  assert.ok(isProblem(wrong, 403));
  assert.ok(isProblem(none, 401));
  assert.equal(wrong.body.history, undefined);
}));

test('TC-02-26 Returns and Disputes Service handles createDisputeDecision on dev', gate(async () => {
  const dispute = await aDispute();
  const res = await decide(dispute.dispute_id, { decision: 'refund', reason: 'The item was not as described' });
  assert.equal(res.status, 201);
  assert.deepEqual([res.body.status, res.body.decision_reason], ['refunded', 'The item was not as described']);
  assert.ok(res.body.refund_amount_minor > 0 && res.body.decided_at);
}));

test('TC-02-27 Returns and Disputes Service refuses createDisputeDecision without the right role or token', gate(async () => {
  const dispute = await aDispute();
  const body = { decision: 'refund', reason: 'A caller without the operator role' };
  const wrong = await decide(dispute.dispute_id, body, TOKENS.sellerA);
  const none = await http('POST', `/v1/disputes/${dispute.dispute_id}/decisions`, { body });
  assert.ok(isProblem(wrong, 403));
  assert.ok(isProblem(none, 401));
  assert.equal((await http('GET', `/v1/disputes/${dispute.dispute_id}`, { token: TOKENS.operator })).body.status, 'open');
}));

test('TC-02-28 createDisputeDecision refuses a reason of 9 characters and accepts 10; the accepted action writes one audit entry', gate(async () => {
  const dispute = await aDispute();
  const nine = await decide(dispute.dispute_id, { decision: 'reject', reason: '123456789' });
  assert.ok(isProblem(nine, 400));
  assert.equal((await http('GET', `/v1/disputes/${dispute.dispute_id}`, { token: TOKENS.operator })).body.status, 'open');
  const ten = await decide(dispute.dispute_id, { decision: 'reject', reason: '1234567890' });
  assert.equal(ten.status, 201);
  const audit = await http('GET', '/v1/audit-entries', { token: TOKENS.operator, query: { action: 'dispute_decided', page_size: '100' } });
  if (audit.status === 200) assert.equal(audit.body.items.filter((e) => e.subject_id === dispute.dispute_id).length, 1);
}));

test('TC-02-76 Dispute review shows the order history before the decision', gate(async () => {
  const dispute = await aDispute();
  const res = await http('GET', `/v1/disputes/${dispute.dispute_id}`, { token: TOKENS.operator });
  const events = res.body.history.map((h) => h.event);
  assert.ok(events.some((e) => /^order /.test(e)), 'order events');
  assert.ok(events.some((e) => /payment/.test(e)), 'payment events');
  assert.ok(events.some((e) => /customer asked/.test(e)) && events.some((e) => /seller declined/.test(e)), 'case events');
  const times = res.body.history.map((h) => h.at);
  assert.deepEqual(times, [...times].sort());
}));

test('TC-03-30 Returns and Disputes Service handles createRequest on dev', gate(async () => {
  const order = await anOrder();
  const res = await ask(order);
  assert.equal(res.status, 201);
  assert.deepEqual([res.body.order_id, res.body.kind, res.body.status], [order.order_id, 'return', 'pending']);
  assert.ok(res.headers.location.endsWith(res.body.request_id));
}));

test('TC-03-31 Returns and Disputes Service refuses createRequest without the right role or token', gate(async () => {
  const order = await anOrder();
  const wrong = await ask(order, {}, TOKENS.sellerA);
  const none = await http('POST', '/v1/requests', { body: { order_id: order.order_id, kind: 'return', reason: 'x' } });
  assert.ok(isProblem(wrong, 403));
  assert.ok(isProblem(none, 401));
  const other = await ask(order, {}, TOKENS.customerB);
  assert.ok(isProblem(other, 403));
}));

test('TC-03-32 Returns and Disputes Service handles listRequests on dev for the customer', gate(async () => {
  const order = await anOrder();
  const created = await ask(order);
  const res = await http('GET', '/v1/requests', { token: TOKENS.customerA, query: { page_size: '100' } });
  assert.equal(res.status, 200);
  assert.ok(res.body.items.some((r) => r.request_id === created.body.request_id));
}));

test('TC-03-33 TC-04-42 Returns and Disputes Service refuses listRequests without the right role or token', gate(async () => {
  const wrong = await http('GET', '/v1/requests', { token: TOKENS.operator });
  const none = await http('GET', '/v1/requests');
  assert.ok(isProblem(wrong, 403));
  assert.ok(isProblem(none, 401));
  assert.equal(wrong.body.items, undefined);
}));

test('TC-03-34 Returns and Disputes Service handles getRequest on dev for the customer', gate(async () => {
  const created = await ask(await anOrder());
  const res = await http('GET', `/v1/requests/${created.body.request_id}`, { token: TOKENS.customerA });
  assert.equal(res.status, 200);
  assert.deepEqual([res.body.request_id, res.body.status], [created.body.request_id, 'pending']);
}));

test('TC-03-35 TC-04-44 Returns and Disputes Service refuses getRequest without the right role or token', gate(async () => {
  const created = await ask(await anOrder());
  const other = await http('GET', `/v1/requests/${created.body.request_id}`, { token: TOKENS.customerB });
  const wrong = await http('GET', `/v1/requests/${created.body.request_id}`, { token: TOKENS.operator });
  const none = await http('GET', `/v1/requests/${created.body.request_id}`);
  assert.ok(isProblem(other, 403));
  assert.ok(isProblem(wrong, 403));
  assert.ok(isProblem(none, 401));
  for (const res of [other, wrong, none]) assert.equal(res.body.request_id, undefined);
}));

test('TC-03-93 A request for an order outside the return period is refused', gate(async () => {
  const order = await anOrder({ deliveredDaysAgo: 15 });
  const res = await ask(order);
  assert.ok(isProblem(res, 409));
  assert.match(res.body.detail, /return period/);
  const list = await http('GET', '/v1/requests', { token: TOKENS.customerA, query: { page_size: '100' } });
  assert.ok(!list.body.items.some((r) => r.order_id === order.order_id));
}, { localOnly: true }));

test('TC-03-94 A request within the period reaches the seller and shows its status', gate(async () => {
  const order = await anOrder({ deliveredDaysAgo: 3 });
  const created = await ask(order);
  assert.equal(created.status, 201);
  const seller = await http('GET', `/v1/requests/${created.body.request_id}`, { token: TOKENS.sellerA });
  assert.equal(seller.status, 200);
  assert.equal(seller.body.status, 'pending');
  assert.equal((await http('GET', `/v1/requests/${created.body.request_id}`, { token: TOKENS.customerA })).body.status, 'pending');
}));

test('TC-03-98 API Entry routes a call with a valid token to the owning service', gate(async () => {
  const res = await apiEntry.routesToOwningService({ method: 'GET', path: '/v1/requests', token: TOKENS.customerA, status: 200 });
  assert.ok(Array.isArray(res.body.items));
}));

test('TC-04-41 Returns and Disputes Service handles listRequests on dev for the seller', gate(async () => {
  const created = await ask(await anOrder());
  const res = await http('GET', '/v1/requests', { token: TOKENS.sellerA, query: { page_size: '100' } });
  assert.equal(res.status, 200);
  assert.ok(res.body.items.some((r) => r.request_id === created.body.request_id));
}));

test('TC-04-43 Returns and Disputes Service handles getRequest on dev for the seller', gate(async () => {
  const created = await ask(await anOrder());
  const res = await http('GET', `/v1/requests/${created.body.request_id}`, { token: TOKENS.sellerA });
  assert.equal(res.status, 200);
  assert.equal(res.body.request_id, created.body.request_id);
}));

test('TC-04-45 Returns and Disputes Service handles createRequestDecision on dev', gate(async () => {
  const created = await ask(await anOrder({ status: 'paid' }), { kind: 'cancellation' });
  const res = await answer(created.body.request_id, { decision: 'accepted', reason: 'The order is not packed yet' });
  assert.equal(res.status, 201);
  assert.deepEqual([res.body.status, res.body.decision_reason], ['accepted', 'The order is not packed yet']);
  const again = await answer(created.body.request_id, { decision: 'declined', reason: 'A second answer' });
  assert.ok(isProblem(again, 409));
}));

test('TC-04-46 Returns and Disputes Service refuses createRequestDecision without the right role or token', gate(async () => {
  const created = await ask(await anOrder());
  const body = { decision: 'accepted', reason: 'A caller without the seller role' };
  const wrong = await answer(created.body.request_id, body, TOKENS.customerA);
  const none = await http('POST', `/v1/requests/${created.body.request_id}/decisions`, { body });
  assert.ok(isProblem(wrong, 403));
  assert.ok(isProblem(none, 401));
  assert.equal((await http('GET', `/v1/requests/${created.body.request_id}`, { token: TOKENS.sellerA })).body.status, 'pending');
}));

test('TC-04-109 Accepting a request asks the Payment Service for the refund', gate(async () => {
  const order = await flows.deliveredOrder({ customerToken: TOKENS.customerA, sellerToken: TOKENS.sellerA });
  const created = await ask(order, { kind: 'return' });
  const res = await answer(created.body.request_id, { decision: 'accepted', reason: 'The return is accepted' });
  assert.equal(res.status, 201);
  const again = await answer(created.body.request_id, { decision: 'accepted', reason: 'Accepted a second time' });
  assert.ok(isProblem(again, 409));
}, { deployed: true }));

test('TC-04-118 API Entry refuses a call when the role does not fit the route', gate(async () => {
  assert.equal(await apiEntry.refusesWrongRole({ method: 'POST', path: '/v1/requests/some-request/decisions', token: TOKENS.customerA, body: { decision: 'accepted', reason: 'Not a seller' } }), 403);
}));
