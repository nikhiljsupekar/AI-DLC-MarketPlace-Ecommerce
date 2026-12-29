import test from 'node:test';
import assert from 'node:assert/strict';
import { LOCAL, LOCAL_INTERNAL, TOKENS, gate, http, isProblem, uniq, newUuid, subOf } from './support.mjs';
import { EVENT_BUS_NEEDS, FAULT_NEEDS, IMAGE_STORE_NEEDS, apiEntry, eventBus, imageStore, marketplaceStore, withFault } from './infrastructure.mjs';
import * as flows from './flows.mjs';

// Writes one operator decision into the audit record: through the internal route on the local stand-in, through a real commission change on the deployed environment.
async function seedDecision() {
  if (LOCAL) {
    const subject = newUuid();
    const res = await http('POST', '/internal/v1/audit-entries', { token: LOCAL_INTERNAL, body: { action: 'listing_removed', subject_id: subject, operator_id: subOf(TOKENS.operator), reason: 'Synthetic removal for the integration test' } });
    assert.equal(res.status, 201);
    return { action: 'listing_removed', subject };
  }
  const commission = await flows.setCommissionToCurrent({ token: TOKENS.operator, reason: 'Integration test keeps the current rate' });
  return { action: 'commission_changed', subject: commission.commission_id };
}

test('TC-01-13 TC-04-130 Audit and Insight Service works with its real dependencies on dev: a decision becomes an audit entry the operator can list', gate(async () => {
  const seeded = await seedDecision();
  const list = await http('GET', '/v1/audit-entries', { token: TOKENS.operator, query: { action: seeded.action } });
  assert.equal(list.status, 200);
  const entry = list.body.items.find((e) => e.subject_id === seeded.subject);
  assert.ok(entry, 'the entry is listed');
  assert.equal(entry.action, seeded.action);
  assert.ok(entry.reason.length >= 10);
  const figures = await http('GET', `/v1/trade-figures/${new Date().toISOString().slice(0, 7)}`, { token: TOKENS.operator });
  assert.equal(figures.status, 200);
  assert.equal(typeof figures.body.completed_orders, 'number');
}));

test('TC-01-73 TC-02-166 Audit and Insight Service: retain the log of operator decisions for 12 months', gate(async () => {
  const seeded = await seedDecision();
  const list = await http('GET', '/v1/audit-entries', { token: TOKENS.operator, query: { action: seeded.action } });
  const entry = list.body.items.find((e) => e.subject_id === seeded.subject);
  const days = (Date.parse(entry.retain_until) - Date.parse(entry.occurred_at.slice(0, 10))) / 86400000;
  assert.ok(days >= 365, `retention is ${days} days`);
  const again = await http('GET', '/v1/audit-entries', { token: TOKENS.operator, query: { action: seeded.action } });
  assert.deepEqual(again.body.items.find((e) => e.subject_id === seeded.subject), entry);
}));

test('TC-02-31 Audit and Insight Service handles listAuditEntries on dev', gate(async () => {
  await seedDecision();
  const res = await http('GET', '/v1/audit-entries', { token: TOKENS.operator, query: { page_size: '5' } });
  assert.equal(res.status, 200);
  assert.ok(res.body.items.length >= 1 && res.body.items.length <= 5);
  for (const key of ['audit_entry_id', 'operator_id', 'action', 'subject_id', 'reason', 'occurred_at', 'retain_until']) assert.ok(res.body.items[0][key], key);
  const times = res.body.items.map((e) => e.occurred_at);
  assert.deepEqual(times, [...times].sort().reverse());
}));

test('TC-02-32 Audit and Insight Service refuses listAuditEntries without the right role or token', gate(async () => {
  const wrong = await http('GET', '/v1/audit-entries', { token: TOKENS.sellerA });
  const none = await http('GET', '/v1/audit-entries');
  assert.ok(isProblem(wrong, 403));
  assert.ok(isProblem(none, 401));
  assert.equal(wrong.body.items, undefined);
  assert.equal(none.body.items, undefined);
}));

test('TC-02-33 Audit and Insight Service handles getTradeFigures on dev', gate(async () => {
  const res = await http('GET', `/v1/trade-figures/${new Date().toISOString().slice(0, 7)}`, { token: TOKENS.operator });
  assert.equal(res.status, 200);
  for (const key of ['completed_orders', 'active_sellers', 'new_listings', 'repeat_customers', 'open_disputes']) assert.equal(typeof res.body[key], 'number', key);
}));

test('TC-02-34 Audit and Insight Service refuses getTradeFigures without the right role or token', gate(async () => {
  const wrong = await http('GET', '/v1/trade-figures/2026-10', { token: TOKENS.customerA });
  const none = await http('GET', '/v1/trade-figures/2026-10');
  assert.ok(isProblem(wrong, 403));
  assert.ok(isProblem(none, 401));
}));

test('TC-02-70 A decision is refused when the audit store is unavailable', gate(async () => {
  const application = await flows.submitSellerApplication({ token: TOKENS.customerA });
  await withFault('audit-store-unavailable', async () => {
    const res = await http('POST', `/v1/seller-applications/${application.application_id}/decisions`, { token: TOKENS.operator, body: { decision: 'approved', reason: 'Documents checked and complete' } });
    assert.ok(isProblem(res, 503));
  });
  const after = await http('GET', `/v1/seller-applications/${application.application_id}`, { token: TOKENS.operator });
  assert.equal(after.body.status, 'pending');
}, { needs: FAULT_NEEDS, deployed: true }));

test('TC-02-77 A period without trade shows zero counts', gate(async () => {
  const res = await http('GET', '/v1/trade-figures/1999-01', { token: TOKENS.operator });
  assert.equal(res.status, 200);
  assert.deepEqual([res.body.completed_orders, res.body.active_sellers, res.body.new_listings, res.body.repeat_customers, res.body.open_disputes], [0, 0, 0, 0, 0]);
}));

test('TC-02-78 A period of 12 months is accepted: the figures of each of the last 12 months are returned', gate(async () => {
  const now = new Date();
  for (let back = 0; back < 12; back += 1) {
    const month = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - back, 1)).toISOString().slice(0, 7);
    const res = await http('GET', `/v1/trade-figures/${month}`, { token: TOKENS.operator });
    assert.equal(res.status, 200, month);
    assert.equal(res.body.period, month);
  }
}));

test('TC-02-80 API Entry refuses a call with an invalid or expired token', gate(async () => {
  assert.deepEqual(await apiEntry.refusesBadTokens({ method: 'GET', path: '/v1/audit-entries', token: TOKENS.operator }), [401, 401, 401]);
}));

test('TC-02-116 Event Bus redelivers an event when a subscriber fails and a repeat changes nothing', gate(async () => {
  assert.equal(await eventBus.redelivers('dispute-opened'), true);
}, { needs: EVENT_BUS_NEEDS }));

test('TC-02-118 Image Store refuses an upload without a signed link', gate(async () => {
  assert.ok([401, 403].includes(await imageStore.refusesDirectUpload()));
}, { needs: IMAGE_STORE_NEEDS }));

test('TC-02-125 Marketplace Store keeps documents separated by owner', gate(async () => {
  assert.deepEqual(await marketplaceStore.separatedByOwner(), { own: 200, other: 403 });
}, { deployed: true }));

