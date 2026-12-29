import test from 'node:test';
import assert from 'node:assert/strict';
import { createHandler } from '../../src/handler.mjs';
import { createAuditPort, createOrderingPort, createPaymentsPort } from '../../src/ports.mjs';
import { RETURN_DAYS } from '../../src/service.mjs';
import { ApiError } from '../../src/kernel/errors.mjs';
import { MISSING, NOW, SUB, WHO, call, memoryRuntime, problemFields, uid } from './support.mjs';

const DAY = 86400000;
const iso = (offsetMs) => new Date(NOW.getTime() + offsetMs).toISOString();

function rig(extra = {}) {
  const state = {
    orders: {
      [uid('o', 1)]: { order_id: uid('o', 1), order_number: 'ORD-00000001', customer_id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1', status: 'paid', seller_ids: ['bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2'], seller_totals: { 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1': 5000, 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2': 9000 }, total_minor: 14000, payment_id: uid('p', 1), placed_at: iso(-5 * DAY), delivered_at: null, history: [{ status: 'paid', at: iso(-5 * DAY) }], shipments: [{ seller_order_id: 'so1', carrier: 'PostCo', tracking_reference: 'PC1', shipped_at: iso(-4 * DAY) }] },
    },
    refunds: [], audits: [], refundDown: false, auditDown: false,
  };
  const services = {
    ordering: { getOrder: async (id) => { if (!state.orders[id]) throw new ApiError(404, 'The resource does not exist', {}); return state.orders[id]; } },
    payments: { refund: async (paymentId, r) => { if (state.refundDown) throw new ApiError(503, 'A dependency is unavailable; retry later', {}); state.refunds.push([paymentId, r]); } },
    audit: { record: async (e) => { if (state.auditDown) throw new ApiError(503, 'A dependency is unavailable; retry later', {}); state.audits.push(e); } },
  };
  const runtime = memoryRuntime({ env: { AGENT_REFUND_LIMIT_MINOR: '2000' }, services, ...extra });
  return { runtime, state, ...createHandler(runtime) };
}
const request = (r, body = {}, who = WHO.customerA) => call(r.app, 'POST', '/v1/requests', { who, body: { order_id: uid('o', 1), kind: 'return', reason: 'The item does not fit', ...body } });
const answer = (r, id, decision, reason = 'Seller answer', who = WHO.sellerA) => call(r.app, 'POST', `/v1/requests/${id}/decisions`, { who, body: { decision, reason } });
const decideDispute = (r, id, body, who = WHO.operator) => call(r.app, 'POST', `/v1/disputes/${id}/decisions`, { who, body });
async function openDispute(r) {
  const created = (await request(r)).body.request_id;
  await answer(r, created, 'declined', 'The item was as described');
  return (await call(r.app, 'GET', '/v1/disputes', { who: WHO.operator })).body.items[0].dispute_id;
}

test('TC-01-53 TC-02-144 TC-03-148 TC-04-185 Returns and Disputes Service step 1: a request is accepted only if the order is not delivered or is within the return period and is sent to the seller', async () => {
  const r = rig();
  const res = await request(r);
  assert.equal(res.status, 201);
  assert.deepEqual([res.body.status, res.body.kind, res.body.order_id], ['pending', 'return', uid('o', 1)]);
  assert.equal(res.headers.location, `/v1/requests/${res.body.request_id}`);
  assert.deepEqual(r.runtime.publisher.published.map((e) => [e.type, e.data.seller_ids]), [['request-created', ['bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2']]]);
  assert.equal((await request(r)).status, 409);
  assert.equal((await request(r, { kind: 'cancellation' })).status, 201);
  assert.equal((await call(r.app, 'GET', `/v1/requests/${res.body.request_id}`, { who: WHO.customerA })).body.status, 'pending');
  r.state.orders[uid('o', 2)] = { ...r.state.orders[uid('o', 1)], order_id: uid('o', 2), status: 'delivered', delivered_at: iso(-3 * DAY) };
  assert.equal((await request(r, { order_id: uid('o', 2) })).status, 201);
  r.state.orders[uid('o', 3)] = { ...r.state.orders[uid('o', 1)], order_id: uid('o', 3), status: 'delivered', delivered_at: iso(-RETURN_DAYS * DAY) };
  assert.equal((await request(r, { order_id: uid('o', 3) })).status, 201);
  r.state.orders[uid('o', 4)] = { ...r.state.orders[uid('o', 1)], order_id: uid('o', 4), status: 'delivered', delivered_at: iso(-(RETURN_DAYS * DAY + 1000)) };
  const late = await request(r, { order_id: uid('o', 4) });
  assert.equal(late.status, 409);
  assert.match(late.body.detail, /more than 14 days ago/);
  r.state.orders[uid('o', 5)] = { ...r.state.orders[uid('o', 1)], order_id: uid('o', 5), status: 'cancelled' };
  assert.equal((await request(r, { order_id: uid('o', 5) })).status, 409);
  assert.equal((await request(r, { order_id: uid('o', 1) }, WHO.customerB)).status, 403);
  assert.equal((await request(r, { order_id: MISSING })).status, 403);
  assert.equal((await request(r, {}, WHO.sellerA)).status, 403);
  assert.equal((await request(r, { kind: 'exchange' })).status, 400);
  assert.equal((await request(r, { reason: '' })).status, 400);
});

test('TC-01-54 TC-02-145 TC-03-149 TC-04-186 Returns and Disputes Service step 2: the seller answers with a reason, accepts or declines once, and the case is closed or kept', async () => {
  const r = rig();
  const id = (await request(r)).body.request_id;
  const noReason = await answer(r, id, 'accepted', '');
  assert.equal(noReason.status, 400);
  assert.deepEqual(problemFields(noReason), ['reason']);
  assert.equal((await call(r.app, 'GET', `/v1/requests/${id}`, { who: WHO.customerA })).body.status, 'pending');
  assert.equal((await answer(r, id, 'accepted', 'Within the return period', WHO.sellerB)).status, 201);
  assert.equal((await answer(r, id, 'declined', 'A second answer', WHO.sellerA)).status, 409);
  const read = await call(r.app, 'GET', `/v1/requests/${id}`, { who: WHO.customerA });
  assert.deepEqual([read.body.status, read.body.decision_reason, read.body.decided_at], ['accepted', 'Within the return period', NOW.toISOString()]);
  assert.equal((await answer(r, MISSING, 'accepted')).status, 404);
  assert.equal((await answer(r, id, 'accepted', 'x', WHO.customerA)).status, 403);
  const other = (await request(r, { kind: 'cancellation' })).body.request_id;
  assert.equal((await answer(r, other, 'accepted', 'x', { ...WHO.sellerA, ...{} })).status, 201);
  const third = (await request(r, { kind: 'return', order_id: uid('o', 1) }));
  assert.equal(third.status, 201);
  const stranger = rig();
  const sid = (await request(stranger)).body.request_id;
  assert.equal((await answer(stranger, sid, 'accepted', 'x', { 'x-apigateway-api-userinfo': Buffer.from(JSON.stringify({ sub: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb9', roles: ['seller'] })).toString('base64url') })).status, 403);
});

test('TC-01-55 TC-02-146 TC-03-150 TC-04-187 Returns and Disputes Service step 3: an operator decides a dispute with a reason of at least 10 characters and the decision is recorded once', async () => {
  const r = rig();
  const id = await openDispute(r);
  assert.equal((await decideDispute(r, id, { decision: 'refund', reason: 'Item not as described' }, WHO.sellerA)).status, 403);
  const nine = await decideDispute(r, id, { decision: 'refund', reason: '123456789' });
  assert.equal(nine.status, 400);
  assert.equal((await call(r.app, 'GET', `/v1/disputes/${id}`, { who: WHO.operator })).body.status, 'open');
  const ten = await decideDispute(r, id, { decision: 'reject', reason: '1234567890' });
  assert.equal(ten.status, 201);
  assert.deepEqual([ten.body.status, ten.body.decision_reason, ten.body.refund_amount_minor], ['rejected', '1234567890', undefined]);
  assert.deepEqual(r.state.audits, [{ action: 'dispute_decided', subject_id: id, operator_id: 'cccccccc-cccc-4ccc-8ccc-ccccccccccc1', reason: '1234567890' }]);
  assert.equal(r.state.refunds.length, 0);
  assert.equal((await decideDispute(r, id, { decision: 'refund', reason: 'Trying to reopen the case' })).status, 409);
  assert.equal((await decideDispute(r, MISSING, { decision: 'refund', reason: 'Dispute does not exist' })).status, 404);
  const second = await openDispute(rig());
  assert.ok(second);
});

test('TC-01-56 TC-02-147 TC-03-151 TC-04-188 Returns and Disputes Service step 4: a decided refund or an accepted request is sent to the Payment Service, its outcome recorded and case events published', async () => {
  const r = rig();
  const accepted = (await request(r, { kind: 'cancellation' })).body.request_id;
  await answer(r, accepted, 'accepted', 'Order not yet packed');
  assert.deepEqual(r.state.refunds, [[uid('p', 1), { amount_minor: 5000, reference: `request-${accepted}` }]]);
  assert.equal((await r.runtime.store.get('requests', accepted)).refund_status, 'issued');
  const id = await openDispute(r);
  const refunded = await decideDispute(r, id, { decision: 'refund', reason: 'Item not as described', refund_amount_minor: 3000 });
  assert.deepEqual([refunded.body.status, refunded.body.refund_amount_minor], ['refunded', 3000]);
  assert.deepEqual(r.state.refunds[1], [uid('p', 1), { amount_minor: 3000, reference: `dispute-${id}` }]);
  assert.equal((await r.runtime.store.get('disputes', id)).refund_status, 'issued');
  assert.deepEqual(r.runtime.publisher.published.map((e) => e.type), ['request-created', 'request-decided', 'request-created', 'dispute-opened', 'request-decided', 'dispute-decided']);
  const event = r.runtime.publisher.published.at(-1).data;
  assert.deepEqual([event.decision, event.reason, event.customer_id, event.seller_id, event.operator_id], ['refund', 'Item not as described', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1', 'cccccccc-cccc-4ccc-8ccc-ccccccccccc1']);
  const full = rig();
  const fid = await openDispute(full);
  const all = await decideDispute(full, fid, { decision: 'refund', reason: 'Refund the whole order' });
  assert.equal(all.body.refund_amount_minor, 14000);
  assert.equal((await decideDispute(rig(), MISSING, { decision: 'refund', reason: 'Dispute does not exist' })).status, 404);
  const tooMuch = rig();
  const tid = await openDispute(tooMuch);
  assert.equal((await decideDispute(tooMuch, tid, { decision: 'refund', reason: 'Refund more than paid', refund_amount_minor: 14001 })).status, 400);
  assert.equal((await decideDispute(tooMuch, tid, { decision: 'reject', reason: 'Reject with an amount', refund_amount_minor: 5 })).status, 400);
  assert.equal((await call(tooMuch.app, 'GET', `/v1/disputes/${tid}`, { who: WHO.operator })).body.status, 'open');
});

test('TC-01-57 TC-02-148 TC-03-152 TC-04-189 Returns and Disputes Service step 5: a dispute returns the order, payment, shipment and case events in time order for the operator to review', async () => {
  const r = rig();
  const id = await openDispute(r);
  const res = await call(r.app, 'GET', `/v1/disputes/${id}`, { who: WHO.operator });
  assert.equal(res.status, 200);
  assert.deepEqual(res.body.history.map((h) => h.event), ['order paid', 'payment confirmed', 'shipment PostCo PC1', 'customer asked to return the order: The item does not fit', 'seller declined the request: The item was as described']);
  const times = res.body.history.map((h) => h.at);
  assert.deepEqual(times, [...times].sort());
  assert.deepEqual([res.body.order_id, res.body.customer_id, res.body.seller_id, res.body.status], [uid('o', 1), 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1', 'open']);
  const list = await call(r.app, 'GET', '/v1/disputes', { who: WHO.operator, query: { status: 'open', page_size: '1' } });
  assert.equal(list.body.items.length, 1);
  assert.equal(list.body.items[0].history.length, 2);
  assert.deepEqual((await call(r.app, 'GET', '/v1/disputes', { who: WHO.operator, query: { status: 'refunded' } })).body.items, []);
  assert.equal((await call(r.app, 'GET', `/v1/disputes/${MISSING}`, { who: WHO.operator })).status, 404);
  assert.equal((await call(r.app, 'GET', `/v1/disputes/${id}`, { who: WHO.sellerA })).status, 403);
  assert.equal((await call(r.app, 'GET', '/v1/disputes')).status, 401);
  assert.equal((await call(r.app, 'GET', '/v1/disputes', { who: WHO.customerA })).status, 403);
});

test('TC-01-58 TC-02-149 TC-03-153 TC-04-190 Returns and Disputes Service step 6 (later release): open cases are listed oldest first with age, type and parties and no route exposes them', async () => {
  const r = rig();
  const first = await openDispute(r);
  r.runtime.clock = () => NOW;
  const open = await r.service.openCases();
  assert.deepEqual(open, [{ case_id: first, type: 'dispute', age_hours: 0, customer_id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1', seller_id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1' }]);
  await r.runtime.store.set('disputes', uid('d', 9), { dispute_id: uid('d', 9), status: 'open', opened_at: new Date(NOW.getTime() - 3 * 3600000).toISOString(), customer_id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2', seller_id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2' });
  assert.deepEqual((await r.service.openCases()).map((c) => [c.case_id, c.age_hours]), [[uid('d', 9), 3], [first, 0]]);
  await r.runtime.store.delete('disputes', uid('d', 9));
  await decideDispute(r, first, { decision: 'reject', reason: 'The item was as described' });
  assert.deepEqual(await r.service.openCases(), []);
  assert.equal((await call(r.app, 'GET', '/v1/cases', { who: WHO.agent })).status, 404);
  assert.equal((await call(r.app, 'GET', '/v1/disputes', { who: WHO.agent })).status, 403);
});

test('TC-01-59 TC-02-150 TC-03-154 TC-04-191 Returns and Disputes Service step 7 (later release): an agent reply is recorded and both parties are told, a refund up to the limit goes to the Payment Service and one above it is blocked and escalated', async () => {
  const r = rig();
  const id = await openDispute(r);
  const plain = await r.service.agentReply({ agent_id: SUB.agent, case_id: id, message: 'We are looking into it' });
  assert.deepEqual(plain, { case_id: id, escalated: false });
  const within = await r.service.agentReply({ agent_id: SUB.agent, case_id: id, message: 'Small refund', refund_minor: 2000 });
  assert.equal(within.escalated, false);
  assert.deepEqual(r.state.refunds, [[uid('p', 1), { amount_minor: 2000, reference: `agent-${id}-${SUB.agent}` }]]);
  const above = await r.service.agentReply({ agent_id: SUB.agent, case_id: id, message: 'Large refund', refund_minor: 2001 });
  assert.equal(above.escalated, true);
  assert.equal(r.state.refunds.length, 1);
  const events = (await r.runtime.store.get('disputes', id)).events.map((e) => e.event);
  assert.ok(events.includes('agent replied: We are looking into it'));
  assert.ok(events.includes('refund above the agent limit escalated to the operator'));
  assert.equal(r.runtime.publisher.published.filter((e) => e.type === 'case-replied').length, 3);
  await assert.rejects(r.service.agentReply({ agent_id: 'a', case_id: MISSING, message: 'x' }), (e) => e.status === 404);
});

test('TC-01-60 TC-02-151 TC-03-155 TC-04-192 Returns and Disputes Service failure handling: if the refund fails the decision is kept, the refund is marked pending repair and a closed case is never reopened', async () => {
  const r = rig();
  const id = await openDispute(r);
  r.state.refundDown = true;
  const res = await decideDispute(r, id, { decision: 'refund', reason: 'Item not as described' });
  assert.equal(res.status, 201);
  assert.equal(res.body.status, 'refunded');
  const stored = await r.runtime.store.get('disputes', id);
  assert.deepEqual([stored.status, stored.refund_status], ['refunded', 'pending_repair']);
  assert.ok(res.body.history.some((h) => h.event === 'refund pending repair'));
  assert.equal(r.runtime.lines.some((l) => l.severity === 'ERROR' && l.operation === 'refund'), true);
  assert.equal((await decideDispute(r, id, { decision: 'reject', reason: 'Trying to reopen the case' })).status, 409);
  assert.equal((await call(r.app, 'GET', `/v1/disputes/${id}`, { who: WHO.operator })).body.status, 'refunded');
  const unavailable = rig();
  const uid = await openDispute(unavailable);
  unavailable.state.auditDown = true;
  const refused = await decideDispute(unavailable, uid, { decision: 'refund', reason: 'Audit store is down now' });
  assert.equal(refused.status, 503);
  assert.equal((await unavailable.runtime.store.get('disputes', uid)).status, 'open');
  assert.equal(unavailable.state.refunds.length, 0);
});

test('TC-02-74 A dispute is decided only once: the second decision is refused', async () => {
  const r = rig();
  const id = await openDispute(r);
  assert.equal((await decideDispute(r, id, { decision: 'refund', reason: 'Item not as described' })).status, 201);
  const second = await decideDispute(r, id, { decision: 'reject', reason: 'A second decision of the operator' });
  assert.equal(second.status, 409);
  assert.equal((await r.runtime.store.get('disputes', id)).status, 'refunded');
  assert.equal(r.state.audits.length, 1);
  assert.equal(r.state.refunds.length, 1);
});

test('TC-04-108 A seller must give a reason when answering a request: the answer is refused and the case stays open', async () => {
  const r = rig();
  const id = (await request(r)).body.request_id;
  const res = await call(r.app, 'POST', `/v1/requests/${id}/decisions`, { who: WHO.sellerA, body: { decision: 'declined' } });
  assert.equal(res.status, 400);
  assert.deepEqual(problemFields(res), ['reason']);
  assert.equal((await r.runtime.store.get('requests', id)).status, 'pending');
  assert.equal(await r.runtime.store.count('disputes', []), 0);
});

test('COV-RET-1 customers list their own requests and sellers the requests on their orders, filtered by status', async () => {
  const r = rig();
  const a = (await request(r)).body.request_id;
  const b = (await request(r, { kind: 'cancellation' })).body.request_id;
  await answer(r, b, 'declined', 'Already packed');
  const mine = await call(r.app, 'GET', '/v1/requests', { who: WHO.customerA });
  assert.deepEqual(mine.body.items.map((x) => x.request_id).sort(), [a, b].sort());
  assert.deepEqual((await call(r.app, 'GET', '/v1/requests', { who: WHO.customerA, query: { status: 'declined' } })).body.items.map((x) => x.request_id), [b]);
  assert.equal((await call(r.app, 'GET', '/v1/requests', { who: WHO.customerA, query: { page_size: '1' } })).body.items.length, 1);
  assert.equal((await call(r.app, 'GET', '/v1/requests', { who: WHO.sellerA })).body.items.length, 2);
  assert.deepEqual((await call(r.app, 'GET', '/v1/requests', { who: WHO.customerB })).body.items, []);
  assert.equal((await call(r.app, 'GET', '/v1/requests', { who: WHO.operator })).status, 403);
  assert.equal((await call(r.app, 'GET', `/v1/requests/${a}`, { who: WHO.sellerA })).status, 200);
  assert.equal((await call(r.app, 'GET', `/v1/requests/${a}`, { who: WHO.customerB })).status, 403);
  assert.equal((await call(r.app, 'GET', `/v1/requests/${MISSING}`, { who: WHO.customerA })).status, 404);
});

test('COV-RET-2 the ports call the internal routes and the handler builds them from the environment', async () => {
  const calls = [];
  const client = { call: async (m, p, b) => { calls.push([m, p, b]); return {}; } };
  await createOrderingPort(client).getOrder('o 1');
  await createPaymentsPort(client).refund('pay 1', { amount_minor: 5 });
  await createAuditPort(client).record({ action: 'dispute_decided' });
  assert.deepEqual(calls.map((c) => [c[0], c[1]]), [['GET', '/internal/v1/orders/o%201'], ['POST', '/internal/v1/payments/pay%201/refunds'], ['POST', '/internal/v1/audit-entries']]);
  const urls = [];
  const runtime = memoryRuntime({ env: { ORDERING_SERVICE_URL: 'http://o', PAYMENT_SERVICE_URL: 'http://p', AUDIT_SERVICE_URL: 'http://a' }, clientFor: (url) => { urls.push(url); return client; } });
  const handler = createHandler(runtime);
  assert.deepEqual(urls, ['http://o', 'http://p', 'http://a']);
  assert.equal(await handler.flush(), 0);
});

test('COV-RET-3 an upstream failure or a store failure while taking a request is a failure and nothing is kept', async () => {
  const r = rig();
  r.state.orders[uid('o', 9)] = undefined;
  const down = rig({ services: { ordering: { getOrder: async () => { throw new ApiError(503, 'A dependency is unavailable; retry later', {}); } }, payments: {}, audit: {} } });
  assert.equal((await request(down)).status, 503);
  assert.equal(await down.runtime.store.count('requests', []), 0);
  const storeDown = rig();
  storeDown.runtime.store.create = async () => { throw new Error('store down'); };
  assert.equal((await request(storeDown)).status, 500);
});

test('COV-RET-4 two answers at the same time record one decision and two dispute decisions at the same time settle once', async () => {
  const r = rig();
  const id = (await request(r)).body.request_id;
  const results = await Promise.all([answer(r, id, 'accepted', 'First seller answer'), answer(r, id, 'declined', 'Second seller answer', WHO.sellerB)]);
  assert.deepEqual(results.map((x) => x.status).sort(), [201, 409]);
  const racing = rig();
  const did = await openDispute(racing);
  const both = await Promise.all([decideDispute(racing, did, { decision: 'refund', reason: 'First operator decision' }), decideDispute(racing, did, { decision: 'reject', reason: 'Second operator decision' })]);
  assert.deepEqual(both.map((x) => x.status).sort(), [201, 409]);
  assert.equal(racing.state.refunds.length <= 1, true);
});
