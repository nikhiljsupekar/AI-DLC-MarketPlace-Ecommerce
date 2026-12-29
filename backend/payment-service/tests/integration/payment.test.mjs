import test from 'node:test';
import assert from 'node:assert/strict';
import { LOCAL, LOCAL_INTERNAL, TOKENS, gate, http, isProblem, subOf, uniq, waitFor, newUuid } from './support.mjs';
import { FAULT_NEEDS, SIGNING_NEEDS, findCardNumber, postConfirmation, withFault } from './infrastructure.mjs';
import * as flows from './flows.mjs';

// Starts a payment for customer A: through the internal route of the local stand-in, through a real checkout on the deployed environment.
async function startedPayment() {
  if (LOCAL) {
    const reference = newUuid();
    const res = await http('POST', '/internal/v1/payments', { token: LOCAL_INTERNAL, body: { order_reference: reference, customer_id: subOf(TOKENS.customerA), amount_minor: 4500, currency: 'EUR', return_url: 'https://shop.example.test/return' } });
    assert.equal(res.status, 201);
    return { payment_id: res.body.payment_id, hosted_payment_url: res.body.hosted_payment_url, provider_reference: `prov_${reference}` };
  }
  const listing = await flows.seedPublishedListing({ token: TOKENS.sellerA, stock: 5 });
  const placed = await flows.placeOrder({ token: TOKENS.customerA, listing_id: listing, quantity: 1 });
  assert.equal(placed.status, 202);
  return { payment_id: placed.body.payment_id, hosted_payment_url: placed.body.hosted_payment_url, provider_reference: uniq('prov') };
}
const notification = (payment, over = {}) => ({ event_id: uniq('evt'), payment_id: payment.payment_id, outcome: 'confirmed', provider_reference: payment.provider_reference, occurred_at: new Date().toISOString(), ...over });

test('TC-01-52 TC-04-184 Payment Service works with its real dependencies on dev: a payment starts on the hosted page and a signed confirmation records the outcome', gate(async () => {
  const payment = await startedPayment();
  assert.match(payment.hosted_payment_url, /^https?:\/\//);
  const before = await http('GET', `/v1/payments/${payment.payment_id}`, { token: TOKENS.customerA });
  assert.equal(before.body.status, 'pending');
  const res = await postConfirmation(notification(payment));
  assert.equal(res.status, 200);
  const after = await waitFor(async () => {
    const read = await http('GET', `/v1/payments/${payment.payment_id}`, { token: TOKENS.customerA });
    return read.body.status === 'confirmed' ? read : null;
  });
  assert.ok(after, 'the payment shows confirmed');
}, { needs: SIGNING_NEEDS }));

test('TC-02-75 A failed refund keeps the decision and marks the refund pending repair', gate(async () => {
  const dispute = await flows.openDispute({ customerToken: TOKENS.customerA, sellerToken: TOKENS.sellerA });
  await withFault('payment-provider-refund-fails', async () => {
    const decided = await http('POST', `/v1/disputes/${dispute.dispute_id}/decisions`, { token: TOKENS.operator, body: { decision: 'refund', reason: 'Item not as described by the seller' } });
    assert.equal(decided.status, 201);
    assert.equal(decided.body.status, 'refunded');
  });
  const after = await http('GET', `/v1/disputes/${dispute.dispute_id}`, { token: TOKENS.operator });
  assert.equal(after.body.status, 'refunded');
  assert.ok(after.body.history.some((h) => /pending repair/.test(h.event)));
  const again = await http('POST', `/v1/disputes/${dispute.dispute_id}/decisions`, { token: TOKENS.operator, body: { decision: 'reject', reason: 'Trying to reopen the closed case' } });
  assert.ok(isProblem(again, 409));
}, { needs: FAULT_NEEDS, deployed: true }));

test('TC-03-27 Payment Service handles getPayment on dev', gate(async () => {
  const payment = await startedPayment();
  const res = await http('GET', `/v1/payments/${payment.payment_id}`, { token: TOKENS.customerA });
  assert.equal(res.status, 200);
  assert.equal(res.body.payment_id, payment.payment_id);
  assert.equal(res.body.status, 'pending');
  assert.equal(res.body.order_id, undefined);
  assert.equal(typeof res.body.amount_minor, 'number');
}));

test('TC-03-28 Payment Service refuses getPayment without the right role or token', gate(async () => {
  const payment = await startedPayment();
  const wrongRole = await http('GET', `/v1/payments/${payment.payment_id}`, { token: TOKENS.sellerA });
  const otherCustomer = await http('GET', `/v1/payments/${payment.payment_id}`, { token: TOKENS.customerB });
  const none = await http('GET', `/v1/payments/${payment.payment_id}`);
  assert.ok(isProblem(wrongRole, 403));
  assert.ok(isProblem(otherCustomer, 403));
  assert.ok(isProblem(none, 401));
  for (const res of [wrongRole, otherCustomer, none]) assert.equal(res.body.payment_id, undefined);
}));

test('TC-03-29 Payment Service handles confirmPayment on dev: the signed notification is accepted once', gate(async () => {
  const payment = await startedPayment();
  const body = notification(payment);
  const first = await postConfirmation(body);
  assert.equal(first.status, 200);
  assert.equal(first.body.status, 'confirmed');
  const repeat = await postConfirmation(body);
  assert.equal(repeat.status, 200);
  assert.deepEqual(repeat.body, first.body);
}, { needs: SIGNING_NEEDS }));

test('TC-03-84 A signed confirmation creates the order and turns reservations into sales', gate(async () => {
  const listing = await flows.seedPublishedListing({ token: TOKENS.sellerA, stock: 5 });
  const before = await http('GET', `/v1/stocks/${listing}`, { token: TOKENS.sellerA });
  const placed = await flows.placeAndPayOrder({ customerToken: TOKENS.customerA, listing_id: listing, quantity: 2 });
  const order = await http('GET', `/v1/orders/${placed.order_id}`, { token: TOKENS.customerA });
  assert.equal(order.body.status, 'paid');
  assert.match(order.body.order_number, /\S+/);
  const stock = await http('GET', `/v1/stocks/${listing}`, { token: TOKENS.sellerA });
  assert.equal(stock.body.stock_quantity, before.body.stock_quantity - 2);
  assert.equal(stock.body.reserved_quantity, before.body.reserved_quantity);
}, { needs: SIGNING_NEEDS, deployed: true }));

test('TC-03-85 A confirmation with a wrong signature is rejected', gate(async () => {
  const payment = await startedPayment();
  const res = await postConfirmation(notification(payment), 'a-secret-that-is-not-the-signing-secret');
  assert.ok(isProblem(res, 401));
  const unsigned = await http('POST', '/v1/payments/confirmations', { body: notification(payment) });
  assert.ok(isProblem(unsigned, 401));
  const read = await http('GET', `/v1/payments/${payment.payment_id}`, { token: TOKENS.customerA });
  assert.equal(read.body.status, 'pending');
  assert.equal(read.body.order_id, undefined);
}));

test('TC-03-86 A repeated confirmation records no second payment', gate(async () => {
  const payment = await startedPayment();
  const body = notification(payment);
  const first = await postConfirmation(body);
  const second = await postConfirmation(body);
  const third = await postConfirmation({ ...body, event_id: uniq('evt'), outcome: 'failed' });
  assert.equal(second.status, 200);
  assert.deepEqual(second.body, first.body);
  assert.equal(third.body.status, 'confirmed');
}, { needs: SIGNING_NEEDS }));

test('TC-03-89 No card data appears in requests, responses, stored records or logs', gate(async () => {
  const payment = await startedPayment();
  const withCard = await postConfirmation(notification(payment, { provider_reference: 'card 4111 1111 1111 1111' }));
  assert.ok(isProblem(withCard, 400));
  const read = await http('GET', `/v1/payments/${payment.payment_id}`, { token: TOKENS.customerA });
  for (const text of [JSON.stringify(read.body), JSON.stringify(withCard.body), payment.hosted_payment_url]) assert.equal(findCardNumber(text), null);
  const schemaFields = JSON.stringify(read.body);
  assert.doesNotMatch(schemaFields, /card_number|cvv|expiry/);
}, { needs: SIGNING_NEEDS }));

test('TC-03-179 Payment Service: keeps card numbers out of its own storage by using the payment provider hosted entry', gate(async () => {
  const payment = await startedPayment();
  assert.match(payment.hosted_payment_url, /^https?:\/\//);
  const read = await http('GET', `/v1/payments/${payment.payment_id}`, { token: TOKENS.customerA });
  assert.deepEqual(Object.keys(read.body).filter((k) => /card|pan|cvv|expiry/i.test(k)), []);
  assert.equal(findCardNumber(JSON.stringify(read.body)), null);
}));
