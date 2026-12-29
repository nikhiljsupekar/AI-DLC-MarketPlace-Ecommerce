import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPorts, createHandler } from '../../src/handler.mjs';
import { createCataloguePort, createInventoryPort, createKmsCipher, createPaymentsPort, createSettlementPort } from '../../src/ports.mjs';
import { CHECKOUT_GRACE_MINUTES } from '../../src/service.mjs';
import { ApiError } from '../../src/kernel/errors.mjs';
import { INTERNAL, MISSING, NOW, WHO, call, memoryRuntime, problemFields, uid } from './support.mjs';

const [L1, L2, L3, LUSD] = [uid('l', 1), uid('l', 2), uid('l', 3), uid('l', 4)];
const LISTINGS = {
  [L1]: { listing_id: L1, seller_id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1', seller_name: 'Ada Lamps', title: 'Desk lamp', price_minor: 2500, currency: 'EUR' },
  [L2]: { listing_id: L2, seller_id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1', seller_name: 'Ada Lamps', title: 'Floor lamp', price_minor: 4000, currency: 'EUR' },
  [L3]: { listing_id: L3, seller_id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2', seller_name: 'Bo Chairs', title: 'Chair', price_minor: 9000, currency: 'EUR' },
  [LUSD]: { listing_id: LUSD, seller_id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2', seller_name: 'Bo Chairs', title: 'Dollar chair', price_minor: 100, currency: 'USD' },
};
const missing = () => new ApiError(404, 'The resource does not exist', {});

function rig(over = {}) {
  const state = { stock: { [L1]: 5, [L2]: 2, [L3]: 1, [LUSD]: 5 }, listings: { ...LISTINGS }, reservations: new Map(), released: [], sold: [], payments: [], rate: 10, paymentDown: false, releaseDown: false, sellDown: false, now: NOW };
  const services = {
    catalogue: { snapshot: async (id) => { if (!state.listings[id]) throw missing(); return state.listings[id]; } },
    inventory: {
      availability: async (id) => ({ listing_id: id, available_quantity: state.stock[id] || 0 }),
      reserve: async (r) => {
        for (const line of r.lines) if ((state.stock[line.listing_id] || 0) < line.quantity) throw new ApiError(409, 'The request conflicts with the current state of the resource', { max_available_quantity: state.stock[line.listing_id] || 0 });
        state.reservations.set(r.reference, r);
        return { reference: r.reference, status: 'reserved' };
      },
      release: async (reference) => { if (state.releaseDown) throw new Error('release failed'); state.released.push(reference); },
      sell: async (reference) => { if (state.sellDown) throw new Error('sell failed'); state.sold.push(reference); },
    },
    settlement: { currentRate: async () => ({ rate_percent: state.rate, commission_id: null, effective_from: null }) },
    payments: {
      start: async (p) => {
        if (state.paymentDown) throw new ApiError(503, 'A dependency is unavailable; retry later', {});
        state.payments.push(p);
        return { payment_id: p.order_reference, payment_status: 'pending', hosted_payment_url: `https://pay.example.test/${p.order_reference}`, expires_at: '2026-10-14T10:30:00.000Z', total_minor: p.amount_minor, currency: p.currency };
      },
    },
  };
  const cipher = { encrypt: async (t) => `enc:${Buffer.from(t).toString('hex')}`, decrypt: async (e) => Buffer.from(e.slice(4), 'hex').toString('utf8') };
  const runtime = memoryRuntime({ env: { MARKETPLACE_CURRENCY: 'EUR' }, services, clock: () => new Date(state.now.getTime()), ...over });
  return { runtime, state, stateRef: state, ...createHandler(runtime, { cipher }) };
}
const ADDRESS = { recipient_name: 'Cy Customer', line1: '1 Test Street', city: 'Testville', postal_code: '1000 AA', country: 'NL' };
const cartOf = async (r, who = WHO.customerA) => (await call(r.app, 'POST', '/v1/carts', { who, body: {} })).body;
const add = (r, cartId, listing, quantity, who = WHO.customerA) => call(r.app, 'POST', `/v1/carts/${cartId}/items`, { who, body: { listing_id: listing, quantity } });
const order = (r, cartId, total, who = WHO.customerA) => call(r.app, 'POST', '/v1/orders', { who, body: { cart_id: cartId, delivery_address: ADDRESS, expected_total_minor: total, return_url: 'https://shop.example.test/return' } });
async function startedCheckout(r, who = WHO.customerA) {
  const cart = await cartOf(r, who);
  await add(r, cart.cart_id, L1, 2, who);
  await add(r, cart.cart_id, L3, 1, who);
  const started = await order(r, cart.cart_id, 2 * 2500 + 9000, who);
  return { cart, started };
}
const confirmed = (r, paymentId) => r.consume({ event_id: `evt-${paymentId}`, type: 'payment-confirmed', data: { payment_id: paymentId } });
async function paidOrder(r, who = WHO.customerA) {
  const { started } = await startedCheckout(r, who);
  await confirmed(r, started.body.payment_id);
  const orders = await call(r.app, 'GET', '/v1/orders', { who });
  return orders.body.items[0];
}

test('TC-01-39 TC-02-132 TC-03-132 TC-04-172 Ordering Service step 1: a cart change checks the quantity against the availability and keeps lines grouped by seller with quantity, price and total', async () => {
  const r = rig();
  const cart = await cartOf(r);
  assert.deepEqual([cart.customer_id, cart.groups, cart.total_minor, cart.currency], ['aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1', [], 0, 'EUR']);
  assert.equal((await cartOf(r)).cart_id, cart.cart_id);
  const first = await add(r, cart.cart_id, L1, 2);
  assert.equal(first.status, 201);
  await add(r, cart.cart_id, L3, 1);
  const more = await add(r, cart.cart_id, L1, 1);
  assert.equal(more.body.groups.find((g) => g.seller_id === 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1').lines[0].quantity, 3);
  const read = await call(r.app, 'GET', `/v1/carts/${cart.cart_id}`, { who: WHO.customerA });
  assert.deepEqual(read.body.groups.map((g) => [g.seller_id, g.seller_name, g.subtotal_minor]), [['bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1', 'Ada Lamps', 7500], ['bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2', 'Bo Chairs', 9000]]);
  assert.equal(read.body.total_minor, 16500);
  const tooMany = await add(r, cart.cart_id, L1, 3);
  assert.equal(tooMany.status, 409);
  assert.equal(tooMany.body.max_available_quantity, 5);
  assert.equal((await call(r.app, 'GET', `/v1/carts/${cart.cart_id}`, { who: WHO.customerA })).body.groups[0].lines[0].quantity, 3);
  const itemId = read.body.groups[0].lines[0].item_id;
  const changed = await call(r.app, 'PATCH', `/v1/carts/${cart.cart_id}/items/${itemId}`, { who: WHO.customerA, body: { quantity: 5 } });
  assert.equal(changed.body.groups[0].lines[0].line_total_minor, 12500);
  assert.equal((await call(r.app, 'PATCH', `/v1/carts/${cart.cart_id}/items/${itemId}`, { who: WHO.customerA, body: { quantity: 6 } })).body.max_available_quantity, 5);
  assert.equal((await call(r.app, 'PATCH', `/v1/carts/${cart.cart_id}/items/${MISSING}`, { who: WHO.customerA, body: { quantity: 1 } })).status, 404);
  assert.equal((await call(r.app, 'DELETE', `/v1/carts/${cart.cart_id}/items/${itemId}`, { who: WHO.customerA })).status, 204);
  assert.equal((await call(r.app, 'DELETE', `/v1/carts/${cart.cart_id}/items/${itemId}`, { who: WHO.customerA })).status, 404);
  assert.equal((await add(r, cart.cart_id, MISSING, 1)).status, 400);
  const malformed = await add(r, cart.cart_id, 'nope', 1);
  assert.deepEqual([malformed.status, problemFields(malformed)], [400, ['listing_id']]);
  assert.equal((await add(r, cart.cart_id, LUSD, 1)).status, 400);
  assert.equal((await add(r, cart.cart_id, L1, 99)).status, 409);
  await add(r, cart.cart_id, L1, 5);
  r.stateRef.stock[L1] = 500;
  assert.equal((await add(r, cart.cart_id, L1, 95)).status, 400);
  assert.equal((await add(r, cart.cart_id, L1, 100)).status, 400);
  const other = await call(r.app, 'POST', '/v1/carts', { who: WHO.customerB, body: { currency: 'USD' } });
  assert.equal(other.body.currency, 'USD');
});

test('COV-ORD-AV reading a cart says which lines can still be bought: a gone listing is false, a live one true, and a catalogue that cannot answer leaves the flag out', async () => {
  const r = rig();
  const cart = await cartOf(r);
  await add(r, cart.cart_id, L1, 2);
  await add(r, cart.cart_id, L3, 1);
  const flags = (view) => view.groups.flatMap((g) => g.lines).map((l) => [l.title, l.available]);
  assert.deepEqual(flags((await call(r.app, 'GET', `/v1/carts/${cart.cart_id}`, { who: WHO.customerA })).body), [['Desk lamp', true], ['Chair', true]]);
  assert.deepEqual(flags(await cartOf(r)), [['Desk lamp', true], ['Chair', true]]);
  delete r.state.listings[L1];
  assert.deepEqual(flags((await call(r.app, 'GET', `/v1/carts/${cart.cart_id}`, { who: WHO.customerA })).body), [['Desk lamp', false], ['Chair', true]]);
  r.runtime.services.catalogue.snapshot = async () => { throw new ApiError(503, 'A dependency is unavailable; retry later', {}); };
  const unknown = (await call(r.app, 'GET', `/v1/carts/${cart.cart_id}`, { who: WHO.customerA })).body;
  assert.deepEqual(flags(unknown), [['Desk lamp', undefined], ['Chair', undefined]]);
  assert.equal(unknown.total_minor, 2 * 2500 + 9000);
  const added = await add(r, cart.cart_id, L2, 1);
  assert.equal(added.status, 503);
});

test('TC-01-40 TC-02-133 TC-03-133 TC-04-173 Ordering Service step 2: at checkout the prices, titles and sellers are snapshotted, the commission rate is read, the stock is reserved and the payment is started', async () => {
  const r = rig();
  const { started } = await startedCheckout(r);
  assert.equal(started.status, 202);
  assert.deepEqual(started.body, { payment_id: started.body.payment_id, payment_status: 'pending', hosted_payment_url: started.body.hosted_payment_url, expires_at: '2026-10-14T10:30:00.000Z', total_minor: 14000, currency: 'EUR' });
  assert.equal(started.headers.location, `/v1/payments/${started.body.payment_id}`);
  const checkout = await r.runtime.store.get('checkouts', started.body.payment_id);
  assert.deepEqual([checkout.status, checkout.commission_rate_percent, checkout.lines.map((l) => [l.listing_id, l.title, l.seller_id, l.unit_price_minor])], ['pending', 10, [[L1, 'Desk lamp', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1', 2500], [L3, 'Chair', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2', 9000]]]);
  assert.equal(JSON.stringify(checkout).includes('Test Street'), false);
  const reservation = r.stateRef.reservations.get(checkout.reference);
  assert.deepEqual(reservation.lines, [{ listing_id: L1, quantity: 2 }, { listing_id: L3, quantity: 1 }]);
  assert.equal(r.stateRef.payments[0].amount_minor, 14000);
  assert.equal((await call(r.app, 'GET', `/v1/orders/${started.body.payment_id}`, { who: WHO.customerA })).status, 404);
  assert.equal(await r.runtime.store.count('orders', []), 0);
});

test('TC-01-41 TC-02-134 TC-03-134 TC-04-174 Ordering Service step 3: a confirmed payment creates the order with a unique number split per seller, marks it paid, turns reservations into sales and publishes an order-placed event once', async () => {
  const r = rig();
  const { cart, started } = await startedCheckout(r);
  assert.equal(await confirmed(r, started.body.payment_id), true);
  const orders = await call(r.app, 'GET', '/v1/orders', { who: WHO.customerA });
  assert.equal(orders.body.items.length, 1);
  const placed = orders.body.items[0];
  assert.deepEqual([placed.order_number, placed.status, placed.total_minor, placed.history.map((h) => h.status)], ['ORD-00000001', 'paid', 14000, ['paid']]);
  assert.deepEqual(placed.delivery_address, ADDRESS);
  assert.equal(await r.runtime.store.count('seller_orders', []), 2);
  const sellerA = await call(r.app, 'GET', '/v1/seller-orders', { who: WHO.sellerA });
  assert.deepEqual(sellerA.body.items.map((o) => [o.order_number, o.total_minor, o.lines.length, o.status]), [['ORD-00000001', 5000, 1, 'paid']]);
  assert.deepEqual(r.stateRef.sold, [(await r.runtime.store.get('checkouts', started.body.payment_id)).reference]);
  const events = r.runtime.publisher.published.filter((e) => e.type === 'order-placed');
  assert.equal(events.length, 1);
  assert.deepEqual([events[0].data.commission_rate_percent, events[0].data.seller_orders.map((s) => s.total_minor), events[0].data.payment_id], [10, [5000, 9000], started.body.payment_id]);
  assert.equal(await confirmed(r, started.body.payment_id), false);
  assert.equal(await r.runtime.store.count('orders', []), 1);
  assert.equal(r.runtime.publisher.published.filter((e) => e.type === 'order-placed').length, 1);
  assert.deepEqual((await call(r.app, 'GET', `/v1/carts/${cart.cart_id}`, { who: WHO.customerA })).body.groups, []);
  const second = await startedCheckout(r, WHO.customerB);
  await confirmed(r, second.started.body.payment_id);
  assert.equal((await call(r.app, 'GET', '/v1/orders', { who: WHO.customerB })).body.items[0].order_number, 'ORD-00000002');
  assert.equal(await r.consume({ event_id: 'x', type: 'payment-confirmed', data: { payment_id: 'unknown' } }), false);
});

test('TC-01-42 TC-02-135 TC-03-135 TC-04-175 Ordering Service step 4: a shipment with carrier and tracking reference sets a paid seller order shipped and publishes an order-shipped event; later events set delivered or cancelled', async () => {
  const r = rig();
  const placed = await paidOrder(r);
  const sellerOrders = async (who) => (await call(r.app, 'GET', '/v1/seller-orders', { who })).body.items;
  const [soA] = await sellerOrders(WHO.sellerA);
  const [soB] = await sellerOrders(WHO.sellerB);
  const ship = (id, who, body) => call(r.app, 'POST', `/v1/seller-orders/${id}/shipments`, { who, body });
  assert.equal((await ship(soA.seller_order_id, WHO.sellerA, { carrier: 'PostCo', tracking_reference: '' })).status, 400);
  assert.equal((await call(r.app, 'GET', `/v1/seller-orders/${soA.seller_order_id}`, { who: WHO.sellerA })).body.status, 'paid');
  const shipped = await ship(soA.seller_order_id, WHO.sellerA, { carrier: 'PostCo', tracking_reference: 'PC123' });
  assert.equal(shipped.status, 201);
  assert.deepEqual([shipped.body.status, shipped.body.shipment.carrier, shipped.body.shipment.tracking_reference], ['shipped', 'PostCo', 'PC123']);
  assert.equal((await ship(soA.seller_order_id, WHO.sellerA, { carrier: 'PostCo', tracking_reference: 'PC124' })).status, 409);
  let read = await call(r.app, 'GET', `/v1/orders/${placed.order_id}`, { who: WHO.customerA });
  assert.deepEqual([read.body.status, read.body.shipments.length], ['paid', 1]);
  await ship(soB.seller_order_id, WHO.sellerB, { carrier: 'FastShip', tracking_reference: 'FS9' });
  read = await call(r.app, 'GET', `/v1/orders/${placed.order_id}`, { who: WHO.customerA });
  assert.deepEqual([read.body.status, read.body.history.map((h) => h.status), read.body.shipments.map((s) => s.tracking_reference)], ['shipped', ['paid', 'shipped'], ['PC123', 'FS9']]);
  const events = r.runtime.publisher.published.filter((e) => e.type === 'order-shipped');
  assert.deepEqual(events.map((e) => [e.data.customer_id, e.data.tracking_reference, e.data.order_number]), [['aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1', 'PC123', 'ORD-00000001'], ['aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1', 'FS9', 'ORD-00000001']]);
  assert.equal(await r.consume({ event_id: 'd1', type: 'order-delivered', data: { order_id: placed.order_id, seller_order_id: soA.seller_order_id } }), false);
  assert.equal((await call(r.app, 'GET', `/v1/orders/${placed.order_id}`, { who: WHO.customerA })).body.status, 'shipped');
  assert.equal(await r.consume({ event_id: 'd2', type: 'order-delivered', data: { order_id: placed.order_id } }), true);
  assert.equal((await call(r.app, 'GET', `/v1/orders/${placed.order_id}`, { who: WHO.customerA })).body.status, 'delivered');
  assert.equal(await r.consume({ event_id: 'd3', type: 'order-delivered', data: { order_id: placed.order_id } }), false);
  assert.equal(await r.consume({ event_id: 'd4', type: 'order-delivered', data: { order_id: MISSING } }), false);
  const second = await paidOrder(r, WHO.customerB);
  assert.equal(await r.consume({ event_id: 'c1', type: 'request-decided', data: { order_id: second.order_id, kind: 'cancellation', decision: 'accepted' } }), true);
  const cancelled = await call(r.app, 'GET', `/v1/orders/${second.order_id}`, { who: WHO.customerB });
  assert.deepEqual([cancelled.body.status, cancelled.body.history.at(-1).status], ['cancelled', 'cancelled']);
  assert.equal(await r.consume({ event_id: 'c2', type: 'request-decided', data: { order_id: second.order_id, kind: 'cancellation', decision: 'accepted' } }), false);
  assert.equal(await r.consume({ event_id: 'c3', type: 'request-decided', data: { order_id: second.order_id, kind: 'return', decision: 'accepted' } }), false);
  assert.equal(await r.consume({ event_id: 'c4', type: 'request-decided', data: { order_id: second.order_id, kind: 'cancellation', decision: 'declined' } }), false);
  assert.equal(await r.consume({ event_id: 'x', type: 'stock-changed', data: {} }), false);
});

test('TC-01-43 TC-02-136 TC-03-136 TC-04-176 Ordering Service step 5: carts, orders and seller orders are returned only to their owner or the seller concerned, with the status and the tracking reference once shipped', async () => {
  const r = rig();
  const { cart } = await startedCheckout(r);
  assert.equal((await call(r.app, 'GET', `/v1/carts/${cart.cart_id}`, { who: WHO.customerB })).status, 404);
  assert.equal((await add(r, cart.cart_id, L1, 1, WHO.customerB)).status, 404);
  assert.equal((await call(r.app, 'GET', `/v1/carts/${cart.cart_id}`, { who: WHO.sellerA })).status, 403);
  assert.equal((await order(r, cart.cart_id, 1, WHO.customerB)).status, 404);
  const placed = await paidOrder(r, WHO.customerB);
  assert.equal((await call(r.app, 'GET', `/v1/orders/${placed.order_id}`, { who: WHO.customerA })).status, 404);
  assert.equal((await call(r.app, 'GET', `/v1/orders/${placed.order_id}`, { who: WHO.operator })).status, 200);
  assert.equal((await call(r.app, 'GET', `/v1/orders/${placed.order_id}`, { who: WHO.sellerA })).status, 403);
  assert.equal((await call(r.app, 'GET', `/v1/orders/${MISSING}`, { who: WHO.customerB })).status, 404);
  const [so] = (await call(r.app, 'GET', '/v1/seller-orders', { who: WHO.sellerA })).body.items;
  assert.equal((await call(r.app, 'GET', `/v1/seller-orders/${so.seller_order_id}`, { who: WHO.sellerB })).status, 404);
  assert.equal((await call(r.app, 'GET', `/v1/seller-orders/${so.seller_order_id}`, { who: WHO.customerA })).status, 403);
  assert.equal((await call(r.app, 'GET', `/v1/seller-orders/${so.seller_order_id}`, { who: WHO.sellerA })).body.delivery_address.city, 'Testville');
  assert.deepEqual((await call(r.app, 'GET', '/v1/orders', { who: WHO.customerA })).body.items, []);
  assert.equal((await call(r.app, 'GET', '/v1/orders', { who: WHO.customerB, query: { status: 'paid' } })).body.items.length, 1);
  assert.equal((await call(r.app, 'GET', '/v1/orders', { who: WHO.customerB, query: { status: 'shipped' } })).body.items.length, 0);
  assert.equal((await call(r.app, 'GET', '/v1/seller-orders', { who: WHO.sellerA, query: { status: 'paid' } })).body.items.length, 1);
  assert.equal((await call(r.app, 'GET', '/v1/seller-orders', { who: WHO.sellerA, query: { status: 'bogus' } })).status, 400);
  assert.equal((await call(r.app, 'GET', '/v1/seller-orders')).status, 401);
  const internal = await call(r.app, 'GET', `/internal/v1/orders/${placed.order_id}`, { headers: INTERNAL });
  assert.deepEqual([internal.body.status, internal.body.seller_ids, internal.body.delivered_at], ['paid', ['bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2'], null]);
  assert.equal((await call(r.app, 'GET', `/internal/v1/orders/${MISSING}`, { headers: INTERNAL })).status, 404);
});

test('TC-01-44 TC-02-137 TC-03-137 TC-04-177 Ordering Service failure handling: a failed or expired payment releases the reservations and keeps the cart, and an order that cannot be saved after payment is marked for repair and alerts', async () => {
  const r = rig();
  const { cart, started } = await startedCheckout(r);
  const reference = (await r.runtime.store.get('checkouts', started.body.payment_id)).reference;
  assert.equal(await r.consume({ event_id: 'f1', type: 'payment-failed', data: { payment_id: started.body.payment_id } }), true);
  assert.deepEqual(r.stateRef.released, [reference]);
  assert.equal((await r.runtime.store.get('checkouts', started.body.payment_id)).status, 'failed');
  assert.equal((await call(r.app, 'GET', `/v1/carts/${cart.cart_id}`, { who: WHO.customerA })).body.groups.length, 2);
  assert.equal(await r.consume({ event_id: 'f2', type: 'payment-failed', data: { payment_id: started.body.payment_id } }), false);
  assert.equal(await r.consume({ event_id: 'f3', type: 'payment-failed', data: { payment_id: MISSING } }), false);
  const retried = await order(r, cart.cart_id, 14000);
  assert.equal(retried.status, 202);
  const expired = rig();
  const e = await startedCheckout(expired);
  assert.equal(await expired.service.expireCheckouts(), 0);
  expired.stateRef.now = new Date(Date.parse('2026-10-14T10:30:00.000Z') + CHECKOUT_GRACE_MINUTES * 60000);
  assert.equal(await expired.service.expireCheckouts(), 1);
  assert.equal((await expired.runtime.store.get('checkouts', e.started.body.payment_id)).status, 'expired');
  assert.equal(expired.stateRef.released.length, 1);
  assert.equal(await expired.service.expireCheckouts(), 0);
  assert.equal(await confirmed(expired, e.started.body.payment_id), true);
  assert.equal(await expired.runtime.store.count('orders', []), 1);
  const late = rig();
  const l = await startedCheckout(late);
  late.stateRef.now = new Date(Date.parse('2026-10-14T11:10:00.000Z'));
  await late.service.expireCheckouts();
  late.stateRef.stock[L3] = 0;
  await assert.rejects(confirmed(late, l.started.body.payment_id), (err) => err.status === 409);
  const repair = await late.runtime.store.get('repairs', l.started.body.payment_id);
  assert.deepEqual([repair.payment_id, repair.customer_id, repair.total_minor], [l.started.body.payment_id, 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1', 14000]);
  assert.equal(late.runtime.lines.some((x) => x.severity === 'ERROR' && x.operation === 'paymentConfirmed'), true);
  assert.equal(await late.runtime.store.count('orders', []), 0);
  const broken = rig();
  const b = await startedCheckout(broken);
  const transaction = broken.runtime.store.transaction;
  broken.runtime.store.transaction = async () => { throw new Error('store failed'); };
  await assert.rejects(confirmed(broken, b.started.body.payment_id), /store failed/);
  assert.notEqual(await broken.runtime.store.get('repairs', b.started.body.payment_id), null);
  broken.runtime.store.transaction = transaction;
  assert.equal(await confirmed(broken, b.started.body.payment_id), true);
});

test('COV-ORD-1 checkout refuses an empty cart, a changed total, a listing that is gone and stock that cannot be reserved', async () => {
  const r = rig();
  const cart = await cartOf(r);
  const empty = await order(r, cart.cart_id, 0);
  assert.equal(empty.status, 400);
  assert.deepEqual(problemFields(empty), ['cart_id']);
  await add(r, cart.cart_id, L1, 2);
  const changed = await order(r, cart.cart_id, 4000);
  assert.equal(changed.status, 409);
  r.stateRef.listings[L1] = { ...LISTINGS[L1], price_minor: 3000 };
  assert.equal((await order(r, cart.cart_id, 5000)).status, 409);
  assert.equal((await order(r, cart.cart_id, 6000)).status, 202);
  const gone = rig();
  const c2 = await cartOf(gone);
  await add(gone, c2.cart_id, L1, 1);
  delete gone.stateRef.listings[L1];
  const missingListing = await order(gone, c2.cart_id, 2500);
  assert.equal(missingListing.status, 409);
  assert.equal(missingListing.body.max_available_quantity, 0);
  const upstream = rig();
  const c3 = await cartOf(upstream);
  await add(upstream, c3.cart_id, L1, 1);
  upstream.runtime.services.catalogue.snapshot = async () => { throw new ApiError(503, 'A dependency is unavailable; retry later', {}); };
  assert.equal((await add(upstream, c3.cart_id, L2, 1)).status, 503);
  assert.equal((await order(upstream, c3.cart_id, 2500)).status, 503);
  const soldOut = rig();
  const c4 = await cartOf(soldOut);
  await add(soldOut, c4.cart_id, L3, 1);
  soldOut.stateRef.stock[L3] = 0;
  const refused = await order(soldOut, c4.cart_id, 9000);
  assert.equal(refused.status, 409);
  assert.equal(refused.body.max_available_quantity, 0);
  assert.equal(await soldOut.runtime.store.count('checkouts', []), 0);
});

test('COV-ORD-2 when the payment cannot start the reservation is released and the cart stays', async () => {
  const r = rig();
  const cart = await cartOf(r);
  await add(r, cart.cart_id, L1, 1);
  r.stateRef.paymentDown = true;
  const res = await order(r, cart.cart_id, 2500);
  assert.equal(res.status, 503);
  assert.equal(r.stateRef.released.length, 1);
  assert.equal((await call(r.app, 'GET', `/v1/carts/${cart.cart_id}`, { who: WHO.customerA })).body.groups.length, 1);
  r.stateRef.releaseDown = true;
  const again = await order(r, cart.cart_id, 2500);
  assert.equal(again.status, 503);
  assert.equal(r.runtime.lines.some((l) => l.message === 'reservation could not be released'), true);
});

test('COV-ORD-3 an order with a single seller ships and the order follows at once', async () => {
  const r = rig();
  const cart = await cartOf(r);
  await add(r, cart.cart_id, L1, 1);
  const started = await order(r, cart.cart_id, 2500);
  await confirmed(r, started.body.payment_id);
  const [so] = (await call(r.app, 'GET', '/v1/seller-orders', { who: WHO.sellerA })).body.items;
  assert.equal((await call(r.app, 'POST', `/v1/seller-orders/${so.seller_order_id}/shipments`, { who: WHO.sellerA, body: { carrier: 'PostCo', tracking_reference: 'PC1' } })).status, 201);
  const [placed] = (await call(r.app, 'GET', '/v1/orders', { who: WHO.customerA })).body.items;
  assert.equal(placed.status, 'shipped');
  assert.equal((await call(r.app, 'POST', `/v1/seller-orders/${MISSING}/shipments`, { who: WHO.sellerA, body: { carrier: 'PostCo', tracking_reference: 'PC1' } })).status, 404);
  assert.equal((await call(r.app, 'POST', `/v1/seller-orders/${so.seller_order_id}/shipments`, { who: WHO.sellerB, body: { carrier: 'PostCo', tracking_reference: 'PC1' } })).status, 404);
});

test('COV-ORD-4 the sale failing after the order is saved is a failure that the event delivery repeats', async () => {
  const r = rig();
  const { started } = await startedCheckout(r);
  r.stateRef.sellDown = true;
  await assert.rejects(confirmed(r, started.body.payment_id), /sell failed/);
  assert.equal(await r.runtime.store.count('orders', []), 1);
  r.stateRef.sellDown = false;
  assert.equal(await confirmed(r, started.body.payment_id), false);
});

test('COV-ORD-5 the ports call the internal routes and the cipher uses the key service', async () => {
  const calls = [];
  const client = { call: async (m, p, b) => { calls.push([m, p, b]); return {}; } };
  await createCataloguePort(client).snapshot('l 1');
  const inventory = createInventoryPort(client);
  await inventory.availability(L1);
  await inventory.reserve({ reference: 'r', lines: [] });
  await inventory.release('r 1');
  await inventory.sell('r 1');
  await createSettlementPort(client).currentRate();
  await createPaymentsPort(client).start({ order_reference: 'r' });
  assert.deepEqual(calls.map((c) => c.slice(0, 2)), [
    ['GET', '/internal/v1/listings/l%201'], ['GET', `/internal/v1/stocks/${L1}`], ['POST', '/internal/v1/reservations'], ['POST', '/internal/v1/reservations/r%201/release'],
    ['POST', '/internal/v1/reservations/r%201/sale'], ['GET', '/internal/v1/commission-rate'], ['POST', '/internal/v1/payments'],
  ]);
  const kms = { encrypt: async ({ name, plaintext }) => [{ ciphertext: Buffer.from(`${name}:${plaintext.toString('utf8')}`) }], decrypt: async ({ name, ciphertext }) => [{ plaintext: Buffer.from(ciphertext.toString('utf8').slice(name.length + 1)) }] };
  const cipher = createKmsCipher({ client: kms, keyName: 'key-1' });
  assert.equal(await cipher.decrypt(await cipher.encrypt('secret address')), 'secret address');
});

test('COV-ORD-6 the handler builds the service ports and the key service from the environment', async () => {
  const urls = [];
  const runtime = memoryRuntime({ env: { MARKETPLACE_CURRENCY: 'EUR', KMS_KEY_NAME: 'key-1', CATALOGUE_SERVICE_URL: 'http://catalogue', INVENTORY_SERVICE_URL: 'http://inventory', SETTLEMENT_SERVICE_URL: 'http://settlement', PAYMENT_SERVICE_URL: 'http://payment' }, clientFor: (url) => { urls.push(url); return { call: async () => ({}) }; } });
  class KeyManagementServiceClient { async encrypt() { return [{ ciphertext: Buffer.from('c') }]; } }
  const ports = await buildPorts(runtime, async () => ({ KeyManagementServiceClient }));
  const handler = createHandler(runtime, ports);
  assert.deepEqual(urls, ['http://catalogue', 'http://inventory', 'http://settlement', 'http://payment']);
  assert.equal((await handler.app.handle({ method: 'GET', path: '/v1/orders', query: {}, headers: {} })).status, 401);
  assert.equal(await handler.flush(), 0);
  assert.equal(await handler.expire(), 0);
  assert.equal(Buffer.from(await ports.cipher.encrypt('x'), 'base64').toString('utf8'), 'c');
});

test('COV-ORD-7 two deliveries of the same payment confirmation at the same time create one order', async () => {
  const r = rig();
  const { started } = await startedCheckout(r);
  const results = await Promise.all([confirmed(r, started.body.payment_id), confirmed(r, started.body.payment_id)]);
  assert.equal(results.filter(Boolean).length, 1);
  assert.equal(await r.runtime.store.count('orders', []), 1);
  assert.equal(r.runtime.publisher.published.filter((e) => e.type === 'order-placed').length, 1);
});
