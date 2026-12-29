import test from 'node:test';
import assert from 'node:assert/strict';
import { TOKENS, gate, http, isProblem, subOf, uniq, waitFor, newUuid } from './support.mjs';
import { EVENT_INJECT_NEEDS, apiEntry, injectEvent } from './infrastructure.mjs';

const currentRate = async () => (await http('GET', '/v1/commissions', { token: TOKENS.operator, query: { page_size: '1' } })).body.items[0];

// Sets a rate and puts the previous one back at the end, so that the check leaves the environment as it found it.
async function withRate(rate, run) {
  const before = await currentRate();
  const created = await http('POST', '/v1/commissions', { token: TOKENS.operator, body: { rate_percent: rate, reason: 'Integration test sets a rate' }, key: uniq('key') });
  assert.equal(created.status, 201);
  try {
    return await run(created.body);
  } finally {
    if (before) await http('POST', '/v1/commissions', { token: TOKENS.operator, body: { rate_percent: before.rate_percent, reason: 'Integration test restores the rate' }, key: uniq('key') });
  }
}

// A paid order of the synthetic seller A, put on the event bus the way the Ordering Service announces it.
async function settledOrder(sellerToken, rate, valueMinor, at) {
  const orderId = newUuid();
  await injectEvent('order-placed', {
    order_id: orderId, order_number: `ORD-${String(Math.floor(Math.random() * 1e8)).padStart(8, '0')}`, placed_at: at, currency: 'EUR', commission_rate_percent: rate,
    seller_orders: [{ seller_id: subOf(sellerToken), total_minor: valueMinor }], customer_id: subOf(TOKENS.customerA), seller_ids: [subOf(sellerToken)],
  }, at);
  return orderId;
}
const thisMonth = () => new Date().toISOString().slice(0, 7);
const statementWith = async (token, month, orderId) => waitFor(async () => {
  const res = await http('GET', `/v1/payout-statements/${month}`, { token });
  return res.status === 200 && res.body.entries.some((e) => e.order_id === orderId) ? res.body : null;
}, { tries: 30, delayMs: 1000 });

test('TC-01-66 TC-03-161 Settlement Service works with its real dependencies on dev: a commission change, a fee preview and a settled order', gate(async () => {
  await withRate(12, async () => {
    const preview = await http('GET', '/v1/fee-previews/10000', { token: TOKENS.sellerA });
    assert.equal(preview.body.commission_rate_percent, 12);
    assert.equal(preview.body.net_minor, 8800);
    const orderId = await settledOrder(TOKENS.sellerA, 12, 10000, new Date().toISOString());
    const statement = await statementWith(TOKENS.sellerA, thisMonth(), orderId);
    assert.ok(statement, 'the order is on the statement');
    const line = statement.entries.find((e) => e.order_id === orderId);
    assert.deepEqual([line.commission_minor, line.amount_due_minor], [1200, 8800]);
  });
}, { needs: EVENT_INJECT_NEEDS }));

test('TC-02-18 Settlement Service handles listCommissions on dev', gate(async () => {
  await withRate(9, async () => {
    const res = await http('GET', '/v1/commissions', { token: TOKENS.operator, query: { page_size: '2' } });
    assert.equal(res.status, 200);
    assert.equal(res.body.items[0].rate_percent, 9);
    assert.ok(res.body.items.length <= 2);
    const times = res.body.items.map((c) => c.effective_from);
    assert.deepEqual(times, [...times].sort().reverse());
  });
}));

test('TC-02-19 TC-04-36 Settlement Service refuses listCommissions without the right role or token', gate(async () => {
  const none = await http('GET', '/v1/commissions');
  assert.ok(isProblem(none, 401));
  assert.equal(none.body.items, undefined);
  if (TOKENS.agent) {
    const wrong = await http('GET', '/v1/commissions', { token: TOKENS.agent });
    assert.ok(isProblem(wrong, 403));
    assert.equal(wrong.body.items, undefined);
  }
  const customer = await http('GET', '/v1/commissions', { token: TOKENS.customerA });
  assert.ok(isProblem(customer, 403));
}));

test('TC-02-20 Settlement Service handles createCommission on dev', gate(async () => {
  await withRate(11, async (created) => {
    assert.equal(created.rate_percent, 11);
    assert.equal(created.set_by, subOf(TOKENS.operator));
    assert.ok(created.commission_id && created.effective_from);
    assert.equal(created.reason, 'Integration test sets a rate');
  });
}));

test('TC-02-21 Settlement Service refuses createCommission without the right role or token', gate(async () => {
  const before = await currentRate();
  const body = { rate_percent: 50, reason: 'A caller without the operator role' };
  const wrongRole = await http('POST', '/v1/commissions', { token: TOKENS.sellerA, body });
  const none = await http('POST', '/v1/commissions', { body });
  assert.ok(isProblem(wrongRole, 403));
  assert.ok(isProblem(none, 401));
  assert.deepEqual(await currentRate(), before);
}));

test('TC-02-65 A reason of 9 characters is refused and 10 is accepted', gate(async () => {
  const before = await currentRate();
  const short = await http('POST', '/v1/commissions', { token: TOKENS.operator, body: { rate_percent: 12, reason: '123456789' } });
  assert.ok(isProblem(short, 400));
  assert.deepEqual(await currentRate(), before);
  await withRate(12, async () => {
    const ten = await http('POST', '/v1/commissions', { token: TOKENS.operator, body: { rate_percent: 12, reason: '1234567890' } });
    assert.equal(ten.status, 201);
  });
}));

test('TC-02-66 A new rate applies to later orders only: the first order keeps its fixed rate', gate(async () => {
  const first = await settledOrder(TOKENS.sellerA, 10, 20000, new Date().toISOString());
  await withRate(15, async () => {
    const list = await http('GET', '/v1/commissions', { token: TOKENS.operator, query: { page_size: '1' } });
    assert.equal(list.body.items[0].rate_percent, 15);
    const second = await settledOrder(TOKENS.sellerA, 15, 20000, new Date().toISOString());
    const statement = await statementWith(TOKENS.sellerA, thisMonth(), second);
    const lines = Object.fromEntries(statement.entries.map((e) => [e.order_id, e]));
    assert.equal(lines[first].commission_minor, 2000);
    assert.equal(lines[second].commission_minor, 3000);
  });
}, { needs: EVENT_INJECT_NEEDS }));

test('TC-04-33 Settlement Service handles getFeePreview on dev', gate(async () => {
  const rate = (await currentRate()).rate_percent;
  const res = await http('GET', '/v1/fee-previews/5000', { token: TOKENS.sellerA });
  assert.equal(res.status, 200);
  assert.equal(res.body.price_minor, 5000);
  assert.equal(res.body.commission_rate_percent, rate);
  assert.equal(res.body.commission_minor + res.body.net_minor, 5000);
}));

test('TC-04-34 Settlement Service refuses getFeePreview without the right role or token', gate(async () => {
  const wrong = await http('GET', '/v1/fee-previews/5000', { token: TOKENS.customerA });
  const none = await http('GET', '/v1/fee-previews/5000');
  assert.ok(isProblem(wrong, 403));
  assert.ok(isProblem(none, 401));
  assert.equal(wrong.body.net_minor, undefined);
}));

test('TC-04-35 Settlement Service handles listCommissions on dev for the seller', gate(async () => {
  const res = await http('GET', '/v1/commissions', { token: TOKENS.sellerA });
  assert.equal(res.status, 200);
  assert.ok(Array.isArray(res.body.items));
  const fee = await http('GET', '/v1/fee-previews/10000', { token: TOKENS.sellerA });
  assert.equal(res.body.items.length === 0 || res.body.items[0].rate_percent === fee.body.commission_rate_percent, true);
}));

test('TC-04-37 Settlement Service handles listPayoutStatements on dev', gate(async () => {
  const orderId = await settledOrder(TOKENS.sellerA, 10, 3000, new Date().toISOString());
  assert.ok(await statementWith(TOKENS.sellerA, thisMonth(), orderId));
  const res = await http('GET', '/v1/payout-statements', { token: TOKENS.sellerA, query: { page_size: '3' } });
  assert.equal(res.status, 200);
  assert.ok(res.body.items.length >= 1 && res.body.items.length <= 3);
  assert.ok(res.body.items.every((s) => s.seller_id === subOf(TOKENS.sellerA)));
  assert.equal(res.body.items[0].statement_id, thisMonth());
}, { needs: EVENT_INJECT_NEEDS }));

test('TC-04-38 Settlement Service refuses listPayoutStatements without the right role or token', gate(async () => {
  const wrong = await http('GET', '/v1/payout-statements', { token: TOKENS.customerA });
  const none = await http('GET', '/v1/payout-statements');
  assert.ok(isProblem(wrong, 403));
  assert.ok(isProblem(none, 401));
  assert.equal(wrong.body.items, undefined);
}));

test('TC-04-39 Settlement Service handles getPayoutStatement on dev', gate(async () => {
  const orderId = await settledOrder(TOKENS.sellerA, 10, 8000, new Date().toISOString());
  const statement = await statementWith(TOKENS.sellerA, thisMonth(), orderId);
  assert.ok(statement);
  const line = statement.entries.find((e) => e.order_id === orderId);
  assert.deepEqual([line.order_value_minor, line.commission_minor, line.amount_due_minor], [8000, 800, 7200]);
  assert.match(line.payout_date, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(statement.total_due_minor, statement.entries.reduce((s, e) => s + e.amount_due_minor, 0));
}, { needs: EVENT_INJECT_NEEDS }));

test('TC-04-40 Settlement Service refuses getPayoutStatement without the right role or token', gate(async () => {
  const wrong = await http('GET', `/v1/payout-statements/${thisMonth()}`, { token: TOKENS.customerA });
  const none = await http('GET', `/v1/payout-statements/${thisMonth()}`);
  assert.ok(isProblem(wrong, 403));
  assert.ok(isProblem(none, 401));
  assert.equal(wrong.body.entries, undefined);
}));

test('TC-04-110 A payout statement uses the commission fixed on each order', gate(async () => {
  const month = thisMonth();
  const before = await settledOrder(TOKENS.sellerA, 10, 10000, `${month}-02T09:00:00.000Z`);
  const after = await settledOrder(TOKENS.sellerA, 20, 10000, `${month}-03T09:00:00.000Z`);
  const statement = await statementWith(TOKENS.sellerA, month, after);
  assert.ok(statement);
  const lines = Object.fromEntries(statement.entries.map((e) => [e.order_id, e]));
  assert.equal(lines[before].commission_minor, 1000);
  assert.equal(lines[after].commission_minor, 2000);
  assert.equal(lines[before].amount_due_minor, 9000);
  assert.equal(lines[after].amount_due_minor, 8000);
}, { needs: EVENT_INJECT_NEEDS }));

test('TC-04-113 Fee preview refuses a price of zero or below', gate(async () => {
  const zero = await http('GET', '/v1/fee-previews/0', { token: TOKENS.sellerA });
  const negative = await http('GET', '/v1/fee-previews/-5', { token: TOKENS.sellerA });
  assert.ok(isProblem(zero, 400));
  assert.ok(isProblem(negative, 400));
}));

test('TC-04-119 API Entry applies the rate limit with a retry hint', gate(async () => {
  assert.equal(await apiEntry.rateLimit({ method: 'GET', path: '/v1/commissions', token: TOKENS.sellerA }), 429);
}));

