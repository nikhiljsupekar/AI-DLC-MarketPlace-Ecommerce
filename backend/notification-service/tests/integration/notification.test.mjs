import test from 'node:test';
import assert from 'node:assert/strict';
import { TOKENS, gate, http, isProblem, subOf, uniq, waitFor } from './support.mjs';
import { EVENT_BUS_NEEDS, EVENT_INJECT_NEEDS, apiEntry, eventBus, injectEvent } from './infrastructure.mjs';
import * as flows from './flows.mjs';

// Puts an application-decided event for the account of a token on the event bus and waits until the notification is listed and has an outcome.
async function notifyThrough(token) {
  const reason = `Synthetic reason ${uniq('r')}`;
  await injectEvent('application-decided', { account_id: subOf(token), decision: 'approved', reason });
  const found = await waitFor(async () => {
    const res = await http('GET', '/v1/notifications', { token });
    return res.status === 200 ? res.body.items.find((n) => n.message.includes(reason)) : null;
  }, { tries: 30, delayMs: 1000 });
  assert.ok(found, 'the notification is listed');
  return found;
}

test('TC-01-38 TC-03-131 Notification Service works with its real dependencies on dev: an event becomes a notification with a recorded delivery outcome', gate(async () => {
  const found = await notifyThrough(TOKENS.sellerA);
  assert.equal(found.event_type, 'application_decided');
  const outcome = await waitFor(async () => {
    const res = await http('GET', '/v1/notifications', { token: TOKENS.sellerA });
    const item = res.body.items.find((n) => n.notification_id === found.notification_id);
    return item.delivery_status === 'queued' ? null : item;
  }, { tries: 40, delayMs: 1000 });
  assert.ok(outcome, 'the delivery outcome is recorded');
  assert.ok(['delivered', 'failed'].includes(outcome.delivery_status));
}, { needs: EVENT_INJECT_NEEDS }));

test('TC-02-29 Notification Service handles listNotifications on dev for the operator', gate(async () => {
  const found = await notifyThrough(TOKENS.operator);
  const res = await http('GET', '/v1/notifications', { token: TOKENS.operator, query: { page_size: '5' } });
  assert.equal(res.status, 200);
  assert.ok(res.body.items.length <= 5);
  for (const key of ['notification_id', 'event_type', 'subject', 'message', 'delivery_status', 'created_at']) assert.ok(found[key], key);
}, { needs: EVENT_INJECT_NEEDS }));

test('TC-02-30 TC-04-48 Notification Service refuses listNotifications without the right role or token', gate(async () => {
  const none = await http('GET', '/v1/notifications');
  assert.ok(isProblem(none, 401));
  assert.equal(none.body.items, undefined);
  if (TOKENS.agent) {
    const wrongRole = await http('GET', '/v1/notifications', { token: TOKENS.agent });
    assert.ok(isProblem(wrongRole, 403));
    assert.equal(wrongRole.body.items, undefined);
  }
  const otherPerson = await http('GET', '/v1/notifications', { token: TOKENS.sellerB });
  assert.equal(otherPerson.status, 200);
  assert.ok(otherPerson.body.items.every((n) => !n.message.includes(subOf(TOKENS.sellerA))));
}));

test('TC-04-47 Notification Service handles listNotifications on dev for the seller', gate(async () => {
  const first = await notifyThrough(TOKENS.sellerA);
  const found = await waitFor(async () => {
    const all = await http('GET', '/v1/notifications', { token: TOKENS.sellerA });
    const item = all.body.items.find((n) => n.notification_id === first.notification_id);
    return item && item.delivery_status !== 'queued' ? item : null;
  }, { tries: 40, delayMs: 1000 });
  assert.ok(found, 'the delivery outcome is recorded before the list is filtered by it');
  const res = await http('GET', '/v1/notifications', { token: TOKENS.sellerA, query: { delivery_status: found.delivery_status } });
  assert.equal(res.status, 200);
  assert.ok(res.body.items.some((n) => n.notification_id === found.notification_id));
  assert.ok(res.body.items.every((n) => n.delivery_status === found.delivery_status));
}, { needs: EVENT_INJECT_NEEDS }));

test('TC-04-104 A notification record exists after the payment is confirmed', gate(async () => {
  const listing = await flows.seedPublishedListing({ token: TOKENS.sellerA, stock: 3 });
  const placed = await flows.placeAndPayOrder({ customerToken: TOKENS.customerA, listing_id: listing, quantity: 1 });
  const found = await waitFor(async () => {
    const res = await http('GET', '/v1/notifications', { token: TOKENS.sellerA });
    return res.body.items.find((n) => n.event_type === 'order_paid' && n.message.includes(placed.order_number));
  }, { tries: 30, delayMs: 1000 });
  assert.ok(found, 'a new-order notification is listed');
  assert.ok(['queued', 'delivered', 'failed'].includes(found.delivery_status));
}, { deployed: true }));

test('TC-04-107 Shipping marks the order shipped and tells the customer', gate(async () => {
  const listing = await flows.seedPublishedListing({ token: TOKENS.sellerA, stock: 3 });
  const placed = await flows.placeAndPayOrder({ customerToken: TOKENS.customerA, listing_id: listing, quantity: 1 });
  const shipment = await flows.ship({ sellerToken: TOKENS.sellerA, order_id: placed.order_id, carrier: 'PostCo', tracking_reference: uniq('TRK') });
  assert.equal(shipment.status, 'shipped');
  const order = await http('GET', `/v1/orders/${placed.order_id}`, { token: TOKENS.customerA });
  assert.equal(order.body.status, 'shipped');
  assert.equal(order.body.shipments[0].tracking_reference, shipment.shipment.tracking_reference);
  const told = await waitFor(async () => {
    const res = await http('GET', '/v1/notifications', { token: TOKENS.customerA });
    return res.body.items.find((n) => n.event_type === 'order_shipped' && n.message.includes(shipment.shipment.tracking_reference));
  }, { tries: 30, delayMs: 1000 });
  assert.ok(told, 'the customer has a shipped notification');
}, { deployed: true }));

test('TC-04-116 API Entry routes a call with a valid token to the owning service', gate(async () => {
  const res = await apiEntry.routesToOwningService({ method: 'GET', path: '/v1/notifications', token: TOKENS.sellerA, status: 200 });
  assert.ok(Array.isArray(res.body.items));
}));

test('TC-04-117 API Entry refuses a call with an invalid or expired token', gate(async () => {
  assert.deepEqual(await apiEntry.refusesBadTokens({ method: 'GET', path: '/v1/notifications', token: TOKENS.sellerA }), [401, 401, 401]);
}));

test('TC-04-155 Event Bus redelivers an event when a subscriber fails and a repeat changes nothing', gate(async () => {
  assert.equal(await eventBus.redelivers('order-placed'), true);
}, { needs: EVENT_BUS_NEEDS }));


