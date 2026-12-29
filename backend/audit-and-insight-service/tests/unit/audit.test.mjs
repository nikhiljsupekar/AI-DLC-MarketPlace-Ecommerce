import test from 'node:test';
import assert from 'node:assert/strict';
import { createHandler } from '../../src/handler.mjs';
import { uuidFrom } from '../../src/kernel/util.mjs';
import { INTERNAL, WHO, call, memoryRuntime, problemFields, uid } from './support.mjs';

function rig() {
  const runtime = memoryRuntime();
  const handler = createHandler(runtime);
  return { runtime, ...handler };
}
const decision = (over = {}) => ({ action: 'application_decided', subject_id: uid('a', 1), operator_id: 'cccccccc-cccc-4ccc-8ccc-ccccccccccc1', reason: 'Documents checked and complete', ...over });
const record = (app, body) => call(app, 'POST', '/internal/v1/audit-entries', { headers: INTERNAL, body });
const event = (type, data, id, at = '2026-10-03T08:00:00.000Z') => ({ event_id: id, type, occurred_at: at, data });

test('TC-01-08 TC-02-88 TC-04-125 Audit and Insight Service step 1: a decision event stores an audit entry with operator, subject, reason and time and refuses an entry without a reason', async () => {
  const { app, runtime, consume } = rig();
  const stored = await record(app, decision());
  assert.equal(stored.status, 201);
  assert.deepEqual(stored.body, { audit_entry_id: uuidFrom(`application_decided:${uid('a', 1)}`), operator_id: 'cccccccc-cccc-4ccc-8ccc-ccccccccccc1', action: 'application_decided', subject_id: uid('a', 1), reason: 'Documents checked and complete', occurred_at: '2026-10-14T10:00:00.000Z', retain_until: '2027-10-14' });
  const shortReason = await record(app, decision({ subject_id: uid('a', 2), reason: 'too short' }));
  assert.equal(shortReason.status, 400);
  assert.deepEqual(problemFields(shortReason), ['reason']);
  assert.equal(await runtime.store.get('audit_entries', uuidFrom(`application_decided:${uid('a', 2)}`)), null);
  const missing = await record(app, decision({ subject_id: uid('a', 3), reason: undefined }));
  assert.equal(missing.status, 400);
  assert.equal(await consume(event('listing-removed', { listing_id: uid('l', 9), operator_id: 'cccccccc-cccc-4ccc-8ccc-ccccccccccc2', reason: 'Counterfeit goods reported' }, 'e1')), true);
  assert.equal((await runtime.store.get('audit_entries', uuidFrom(`listing_removed:${uid('l', 9)}`))).operator_id, 'cccccccc-cccc-4ccc-8ccc-ccccccccccc2');
  await assert.rejects(consume(event('commission-changed', { commission_id: uid('c', 1), operator_id: 'cccccccc-cccc-4ccc-8ccc-ccccccccccc1', reason: 'short' }, 'e2')), (e) => e.status === 400);
});

test('TC-01-09 TC-02-89 TC-04-126 Audit and Insight Service step 2: an entry is never changed or deleted within 12 months and a scheduled run removes older entries', async () => {
  const { app, runtime, service, purge } = rig();
  await record(app, decision());
  const again = await record(app, decision({ operator_id: 'cccccccc-cccc-4ccc-8ccc-ccccccccccc9', reason: 'A different reason entirely' }));
  assert.equal(again.body.operator_id, 'cccccccc-cccc-4ccc-8ccc-ccccccccccc1');
  assert.equal(again.body.reason, 'Documents checked and complete');
  assert.equal(await purge(), 0);
  assert.equal(await runtime.store.count('audit_entries', []), 1);
  await runtime.store.set('audit_entries', 'old', { id: 'old', audit_entry_id: 'old', retain_until: '2026-10-14T09:59:59.999Z' });
  await runtime.store.set('audit_entries', 'edge', { id: 'edge', audit_entry_id: 'edge', retain_until: '2026-10-14T10:00:00.001Z' });
  assert.equal(await service.purgeExpired(), 1);
  assert.equal(await runtime.store.get('audit_entries', 'old'), null);
  assert.notEqual(await runtime.store.get('audit_entries', 'edge'), null);
});

test('TC-01-10 TC-02-90 TC-04-127 Audit and Insight Service step 3: order, listing and case events update the counters per day and a repeated event changes nothing', async () => {
  const { runtime, consume } = rig();
  assert.equal(await consume(event('order-placed', { customer_id: uid('c', 1), seller_ids: ['s1', 's2'] }, 'e1')), true);
  assert.equal(await consume(event('order-placed', { customer_id: uid('c', 1), seller_ids: ['s1'] }, 'e2')), true);
  assert.equal(await consume(event('listing-published', { seller_id: 's3' }, 'e3')), true);
  assert.equal(await consume(event('dispute-opened', { dispute_id: 'd1' }, 'e4')), true);
  assert.equal(await consume(event('order-placed', { customer_id: uid('c', 1), seller_ids: ['s1'] }, 'e2')), true);
  const day = await runtime.store.get('trade_days', '2026-10-03');
  assert.deepEqual([day.completed_orders, day.new_listings, day.disputes_opened, day.customers[uid('c', 1)], day.sellers.sort()], [2, 1, 1, 2, ['s1', 's2', 's3']]);
  assert.equal(await consume(event('order-shipped', {}, 'e5')), false);
  assert.equal(await consume(event('dispute-decided', { dispute_id: 'd1', operator_id: 'cccccccc-cccc-4ccc-8ccc-ccccccccccc1', reason: 'Seller shipped as promised' }, 'e6')), true);
  assert.equal((await runtime.store.get('trade_days', '2026-10-03')).disputes_closed, 1);
});

test('TC-01-11 TC-02-91 TC-04-128 Audit and Insight Service step 4: a figures request adds the daily counters over the month and returns them', async () => {
  const { app, consume } = rig();
  await consume(event('order-placed', { customer_id: uid('c', 1), seller_ids: ['s1'] }, 'e1', '2026-10-01T08:00:00.000Z'));
  await consume(event('order-placed', { customer_id: uid('c', 1), seller_ids: ['s2'] }, 'e2', '2026-10-20T08:00:00.000Z'));
  await consume(event('order-placed', { customer_id: uid('c', 2), seller_ids: ['s1'] }, 'e3', '2026-10-21T08:00:00.000Z'));
  await consume(event('order-placed', { customer_id: uid('c', 3), seller_ids: ['s9'] }, 'e4', '2026-09-30T08:00:00.000Z'));
  await consume(event('listing-published', { seller_id: 's5' }, 'e5', '2026-10-05T08:00:00.000Z'));
  await consume(event('dispute-opened', { dispute_id: 'd1' }, 'e6', '2026-09-10T08:00:00.000Z'));
  await consume(event('dispute-opened', { dispute_id: 'd2' }, 'e7', '2026-10-06T08:00:00.000Z'));
  await consume(event('dispute-decided', { dispute_id: 'd1', operator_id: 'o', reason: 'Refund approved by operator' }, 'e8', '2026-10-07T08:00:00.000Z'));
  const res = await call(app, 'GET', '/v1/trade-figures/2026-10', { who: WHO.operator });
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { period: '2026-10', completed_orders: 3, active_sellers: 3, new_listings: 1, repeat_customers: 1, open_disputes: 1, generated_at: '2026-10-14T10:00:00.000Z' });
  const empty = await call(app, 'GET', '/v1/trade-figures/2025-01', { who: WHO.operator });
  assert.deepEqual([empty.body.completed_orders, empty.body.active_sellers, empty.body.new_listings, empty.body.repeat_customers, empty.body.open_disputes], [0, 0, 0, 0, 0]);
  assert.equal((await call(app, 'GET', '/v1/trade-figures/2026-13', { who: WHO.operator })).status, 400);
  assert.equal((await call(app, 'GET', '/v1/trade-figures/last-month', { who: WHO.operator })).status, 400);
  assert.equal((await call(app, 'GET', '/v1/trade-figures/2026-10', { who: WHO.sellerA })).status, 403);
  assert.equal((await call(app, 'GET', '/v1/trade-figures/2026-10')).status, 401);
});

test('TC-01-12 TC-02-92 TC-04-129 Audit and Insight Service failure handling: when the entry store is unavailable the action is refused and counters are rebuilt from events', async () => {
  const { app, runtime, service } = rig();
  const create = runtime.store.create;
  runtime.store.create = async () => { throw new Error('store unavailable'); };
  const refused = await record(app, decision());
  assert.equal(refused.status, 503);
  assert.match(refused.body.detail, /refused, retry later/);
  assert.equal(runtime.lines.some((l) => l.severity === 'ERROR' && l.operation === 'record'), true);
  runtime.store.create = create;
  await runtime.store.set('trade_days', '2026-10-03', { id: '2026-10-03', day: '2026-10-03', completed_orders: 99, new_listings: 0, disputes_opened: 0, disputes_closed: 0, customers: {}, sellers: [] });
  await runtime.store.set('processed_events', 'stale', { id: 'stale', at: 'x' });
  const events = [event('order-placed', { customer_id: uid('c', 1), seller_ids: ['s1'] }, 'e1'), event('order-shipped', {}, 'e2'), event('order-placed', { customer_id: uid('c', 2), seller_ids: ['s1'] }, 'e3')];
  assert.equal(await service.rebuildCounters(events), 2);
  assert.equal((await runtime.store.get('trade_days', '2026-10-03')).completed_orders, 2);
  assert.equal(await runtime.store.get('processed_events', 'stale'), null);
});

test('COV-AUD-1 operator lists the audit record newest first, filtered by action and dates, one page at a time', async () => {
  const { app } = rig();
  await record(app, decision({ subject_id: uid('a', 11) }));
  await record(app, decision({ action: 'listing_removed', subject_id: uid('l', 1), reason: 'Prohibited item listed' }));
  await record(app, decision({ action: 'commission_changed', subject_id: uid('c', 1), reason: 'Pilot commission change' }));
  const first = await call(app, 'GET', '/v1/audit-entries', { who: WHO.operator, query: { page_size: '2' } });
  assert.equal(first.status, 200);
  assert.equal(first.body.items.length, 2);
  assert.ok(first.body.next_page_token);
  assert.equal(first.body.items[0].id, undefined);
  assert.match(first.body.items[0].retain_until, /^\d{4}-\d{2}-\d{2}$/);
  assert.deepEqual(Object.keys(first.body.items[0]), ['audit_entry_id', 'operator_id', 'action', 'subject_id', 'reason', 'occurred_at', 'retain_until']);
  const second = await call(app, 'GET', '/v1/audit-entries', { who: WHO.operator, query: { page_size: '2', page_token: first.body.next_page_token } });
  assert.equal(second.body.items.length, 1);
  assert.equal(second.body.next_page_token, undefined);
  const removed = await call(app, 'GET', '/v1/audit-entries', { who: WHO.operator, query: { action: 'listing_removed' } });
  assert.deepEqual(removed.body.items.map((e) => e.subject_id), [uid('l', 1)]);
  const dated = await call(app, 'GET', '/v1/audit-entries', { who: WHO.operator, query: { from: '2026-10-14', to: '2026-10-14' } });
  assert.equal(dated.body.items.length, 3);
  const none = await call(app, 'GET', '/v1/audit-entries', { who: WHO.operator, query: { from: '2026-10-15' } });
  assert.deepEqual(none.body.items, []);
  assert.equal((await call(app, 'GET', '/v1/audit-entries', { who: WHO.operator, query: { action: 'other' } })).status, 400);
  assert.equal((await call(app, 'GET', '/v1/audit-entries', { who: WHO.customerA })).status, 403);
  assert.equal((await call(app, 'GET', '/v1/audit-entries')).status, 401);
});

test('COV-AUD-2 internal audit route refuses callers that are not named service accounts and unknown actions', async () => {
  const { app } = rig();
  assert.equal((await call(app, 'POST', '/internal/v1/audit-entries', { who: WHO.operator, body: decision() })).status, 401);
  const unknown = await record(app, decision({ action: 'something_else' }));
  assert.equal(unknown.status, 400);
});

test('COV-AUD-3 the handler also builds the outbox flush and the audit purge', async () => {
  const { flush, purge } = rig();
  assert.equal(await flush(), 0);
  assert.equal(await purge(), 0);
});

test('COV-AUD-4 the audit service rejects a decision event for an unknown action defensively', async () => {
  const { service } = rig();
  await assert.rejects(service.record({ action: 'nope', subject_id: 'x', operator_id: 'o', reason: 'long enough reason' }), (e) => e.status === 400);
});
