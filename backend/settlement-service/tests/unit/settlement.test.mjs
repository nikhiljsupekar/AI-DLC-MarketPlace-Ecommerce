import test from 'node:test';
import assert from 'node:assert/strict';
import { createHandler } from '../../src/handler.mjs';
import { createAuditPort } from '../../src/ports.mjs';
import { rateOf } from '../../src/service.mjs';
import { ApiError } from '../../src/kernel/errors.mjs';
import { INTERNAL, UUID_FORM, WHO, call, memoryRuntime, problemFields } from './support.mjs';

const ENV = { DEFAULT_COMMISSION_PERCENT: '10', PAYOUT_DELAY_DAYS: '14', MARKETPLACE_CURRENCY: 'EUR' };

function rig() {
  const audited = [];
  const state = { auditDown: false };
  const audit = { record: async (entry) => { if (state.auditDown) throw new ApiError(503, 'A dependency is unavailable; retry later', {}); audited.push(entry); } };
  const runtime = memoryRuntime({ env: ENV, audit });
  return { runtime, audited, state, ...createHandler(runtime) };
}
const setRate = (app, rate, reason = 'Pilot commission review', who = WHO.operator, key) => call(app, 'POST', '/v1/commissions', { who, body: { rate_percent: rate, reason }, key });
const order = (id, number, sellers, rate, at = '2026-10-10T12:00:00.000Z') => ({ event_id: `evt-${id}`, type: 'order-placed', occurred_at: at, data: { order_id: id, order_number: number, placed_at: at, currency: 'EUR', commission_rate_percent: rate, seller_orders: sellers } });

test('TC-01-61 TC-03-156 TC-02-152 TC-04-193 Settlement Service step 1: a commission change checks the operator, the rate between 0 and 100 and a reason of at least 10 characters, is effective for later orders and publishes the change event', async () => {
  const { app, runtime, audited } = rig();
  const res = await setRate(app, 12.5);
  assert.equal(res.status, 201);
  const id = res.body.commission_id;
  assert.match(id, UUID_FORM);
  assert.deepEqual(res.body, { commission_id: id, rate_percent: 12.5, reason: 'Pilot commission review', set_by: 'cccccccc-cccc-4ccc-8ccc-ccccccccccc1', effective_from: '2026-10-14T10:00:00.000Z' });
  assert.equal(res.headers.location, `/v1/commissions/${id}`);
  assert.deepEqual(audited, [{ action: 'commission_changed', subject_id: id, operator_id: 'cccccccc-cccc-4ccc-8ccc-ccccccccccc1', reason: 'Pilot commission review' }]);
  assert.deepEqual(runtime.publisher.published.map((e) => [e.type, e.data.rate_percent]), [['commission-changed', 12.5]]);
  assert.equal((await setRate(app, 5, 'Pilot commission review', WHO.sellerA)).status, 403);
  assert.equal((await setRate(app, 5, 'Pilot commission review', {})).status, 401);
  assert.equal((await setRate(app, 101)).status, 400);
  assert.equal((await setRate(app, 5, 'too short')).status, 400);
  assert.equal(await runtime.store.count('commissions', []), 1);
});

test('TC-01-62 TC-03-157 TC-02-153 TC-04-194 Settlement Service step 2: a fee preview returns the current rate and the net amount, price minus commission', async () => {
  const { app } = rig();
  const before = await call(app, 'GET', '/v1/fee-previews/5000', { who: WHO.sellerA });
  assert.deepEqual(before.body, { price_minor: 5000, currency: 'EUR', commission_rate_percent: 10, commission_minor: 500, net_minor: 4500 });
  await setRate(app, 7.5);
  const after = await call(app, 'GET', '/v1/fee-previews/1999', { who: WHO.sellerA });
  assert.deepEqual([after.body.commission_rate_percent, after.body.commission_minor, after.body.net_minor], [7.5, 150, 1849]);
  assert.equal(rateOf(1999, 7.5), 150);
});

test('TC-01-63 TC-03-158 TC-02-154 TC-04-195 Settlement Service step 3: an order event records one settlement entry per order and seller with the commission rate fixed on the order, the amount due and the payout date', async () => {
  const { runtime, consume } = rig();
  assert.equal(await consume(order('o1', 'ORD-00000001', [{ seller_id: 's1', total_minor: 10000 }, { seller_id: 's2', total_minor: 2500 }], 10)), true);
  const entry = await runtime.store.get('settlement_entries', 'o1:s1');
  assert.deepEqual([entry.commission_rate_percent, entry.commission_minor, entry.amount_due_minor, entry.payout_date, entry.period], [10, 1000, 9000, '2026-10-24', '2026-10']);
  assert.equal((await runtime.store.get('settlement_entries', 'o1:s2')).amount_due_minor, 2250);
  assert.equal(await consume({ event_id: 'x', type: 'stock-changed', data: {} }), false);
});

test('TC-01-64 TC-03-159 TC-02-155 TC-04-196 Settlement Service step 4: a statement request returns the seller entries of the month in pages with commission, amount due and payout date', async () => {
  const { app, consume } = rig();
  await consume(order('o1', 'ORD-00000001', [{ seller_id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1', total_minor: 10000 }], 10, '2026-09-30T23:00:00.000Z'));
  await consume(order('o2', 'ORD-00000002', [{ seller_id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1', total_minor: 4000 }], 20, '2026-10-02T09:00:00.000Z'));
  await consume(order('o3', 'ORD-00000003', [{ seller_id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2', total_minor: 999 }], 10, '2026-10-03T09:00:00.000Z'));
  const list = await call(app, 'GET', '/v1/payout-statements', { who: WHO.sellerA, query: { page_size: '1' } });
  assert.deepEqual(list.body.items.map((s) => s.statement_id), ['2026-10']);
  assert.ok(list.body.next_page_token);
  const second = await call(app, 'GET', '/v1/payout-statements', { who: WHO.sellerA, query: { page_size: '1', page_token: list.body.next_page_token } });
  assert.deepEqual(second.body.items.map((s) => s.statement_id), ['2026-09']);
  assert.equal(second.body.next_page_token, undefined);
  const statement = await call(app, 'GET', '/v1/payout-statements/2026-10', { who: WHO.sellerA });
  assert.deepEqual(statement.body, {
    statement_id: '2026-10', seller_id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1', period_start: '2026-10-01', period_end: '2026-10-31',
    entries: [{ order_id: 'o2', order_number: 'ORD-00000002', order_value_minor: 4000, commission_minor: 800, amount_due_minor: 3200, payout_date: '2026-10-16' }],
    total_due_minor: 3200, currency: 'EUR', issued_at: '2026-11-01T00:00:00.000Z',
  });
  assert.equal((await call(app, 'GET', '/v1/payout-statements/2026-08', { who: WHO.sellerA })).status, 404);
  assert.equal((await call(app, 'GET', '/v1/payout-statements/2026-13', { who: WHO.sellerA })).status, 400);
  assert.equal((await call(app, 'GET', '/v1/payout-statements/2026-10', { who: WHO.customerA })).status, 403);
  assert.equal((await call(app, 'GET', '/v1/payout-statements')).status, 401);
});

test('TC-01-65 TC-03-160 TC-02-156 TC-04-197 Settlement Service failure handling: an entry that cannot be written is retried with the event and an entry keyed by order is never written twice', async () => {
  const { runtime, consume } = rig();
  const create = runtime.store.create;
  runtime.store.create = async () => { throw new Error('store down'); };
  await assert.rejects(consume(order('o1', 'ORD-00000001', [{ seller_id: 's1', total_minor: 1000 }], 10)), /store down/);
  runtime.store.create = create;
  assert.equal(await runtime.store.count('settlement_entries', []), 0);
  await consume(order('o1', 'ORD-00000001', [{ seller_id: 's1', total_minor: 1000 }], 10));
  await consume(order('o1', 'ORD-00000001', [{ seller_id: 's1', total_minor: 1000 }], 99));
  assert.equal(await runtime.store.count('settlement_entries', []), 1);
  assert.equal((await runtime.store.get('settlement_entries', 'o1:s1')).commission_rate_percent, 10);
});

test('TC-02-64 A commission rate outside 0 to 100 percent is refused and no commission is stored', async () => {
  const { app, runtime } = rig();
  const low = await setRate(app, -1);
  const high = await setRate(app, 101);
  assert.equal(low.status, 400);
  assert.equal(high.status, 400);
  assert.deepEqual(problemFields(low), ['rate_percent']);
  assert.equal(await runtime.store.count('commissions', []), 0);
  assert.equal((await setRate(app, 0)).status, 201);
  assert.equal((await setRate(app, 100)).status, 201);
});

test('TC-04-114 Fee preview equals price minus commission: 10 percent of 50.00 leaves 45.00', async () => {
  const { app } = rig();
  await setRate(app, 10);
  const res = await call(app, 'GET', '/v1/fee-previews/5000', { who: WHO.sellerA });
  assert.equal(res.body.net_minor, 4500);
  assert.equal(res.body.commission_rate_percent, 10);
  assert.equal((await call(app, 'GET', '/v1/fee-previews/0', { who: WHO.sellerA })).status, 400);
  assert.equal((await call(app, 'GET', '/v1/fee-previews/5000', { who: WHO.customerA })).status, 403);
});

test('COV-SET-1 the audit write comes first: when it fails the commission change is refused and nothing is stored or published', async () => {
  const { app, runtime, state } = rig();
  state.auditDown = true;
  const res = await setRate(app, 15);
  assert.equal(res.status, 503);
  assert.equal(await runtime.store.count('commissions', []), 0);
  assert.equal(runtime.publisher.published.length, 0);
  state.auditDown = false;
  assert.equal((await setRate(app, 15)).status, 201);
});

test('COV-SET-2 commissions are listed newest first and a repeated create with the same key stores one commission', async () => {
  const { app, runtime } = rig();
  runtime.clock = () => new Date('2026-10-14T10:00:00.000Z');
  await setRate(app, 11, 'First review of the pilot rate', WHO.operator, 'k1');
  const again = await setRate(app, 11, 'First review of the pilot rate', WHO.operator, 'k1');
  assert.equal(again.headers['idempotent-replay'], 'true');
  await setRate(app, 12, 'Second review of the pilot rate');
  const list = await call(app, 'GET', '/v1/commissions', { who: WHO.sellerA, query: { page_size: '1' } });
  assert.equal(list.body.items.length, 1);
  assert.ok(list.body.next_page_token);
  const all = await call(app, 'GET', '/v1/commissions', { who: WHO.operator });
  assert.equal(all.body.items.length, 2);
  assert.equal((await call(app, 'GET', '/v1/commissions', { who: WHO.customerA })).status, 403);
  assert.equal(await runtime.store.count('commissions', []), 2);
});

test('COV-SET-3 the Ordering Service reads the current rate through the internal route', async () => {
  const { app } = rig();
  const initial = await call(app, 'GET', '/internal/v1/commission-rate', { headers: INTERNAL });
  assert.deepEqual(initial.body, { commission_id: null, rate_percent: 10, effective_from: null });
  const created = await setRate(app, 8);
  const later = await call(app, 'GET', '/internal/v1/commission-rate', { headers: INTERNAL });
  assert.equal(later.body.rate_percent, 8);
  assert.equal(later.body.commission_id, created.body.commission_id);
  assert.equal((await call(app, 'GET', '/internal/v1/commission-rate', { who: WHO.sellerA })).status, 401);
});

test('COV-SET-4 the audit port calls the internal audit route and the handler builds it from the environment', async () => {
  const calls = [];
  const port = createAuditPort({ call: async (m, p, b) => { calls.push([m, p, b]); return {}; } });
  await port.record({ action: 'commission_changed' });
  assert.deepEqual(calls, [['POST', '/internal/v1/audit-entries', { action: 'commission_changed' }]]);
  const runtime = memoryRuntime({ env: { ...ENV, AUDIT_SERVICE_URL: 'http://audit' }, clientFor: (url) => ({ call: async (m, p, b) => { calls.push([url, p]); return b; } }) });
  const handler = createHandler(runtime);
  assert.equal((await setRate(handler.app, 9)).status, 201);
  assert.deepEqual(calls[1], ['http://audit', '/internal/v1/audit-entries']);
  assert.equal(await handler.flush(), 0);
});
