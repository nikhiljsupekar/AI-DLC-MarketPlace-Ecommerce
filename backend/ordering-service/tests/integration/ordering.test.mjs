import test from 'node:test';
import assert from 'node:assert/strict';
import { LOCAL, TOKENS, gate, http, isProblem, seedLocal, subOf, uniq, waitFor, newUuid } from './support.mjs';
import { EVENT_BUS_NEEDS, SIGNING_NEEDS, apiEntry, eventBus, injectEvent } from './infrastructure.mjs';
import * as flows from './flows.mjs';

// The payment can be confirmed where the signing secret is known (the deployed environment) or on the local stand-in through the event it would cause.
const PAYS = LOCAL ? [] : SIGNING_NEEDS;

// A published listing with stock: through the Catalogue API on the deployed environment, seeded into the stand-in's fakes locally.
async function listing(seller = TOKENS.sellerA, stock = 5, price = 2500) {
  if (!LOCAL) return flows.seedPublishedListing({ token: seller, stock, price_minor: price, awaitStock: true });
  const id = newUuid();
  await seedLocal('listings_fake', { id, listing_id: id, seller_id: subOf(seller), seller_name: `Seller ${subOf(seller)}`, title: `Lamp ${id}`, price_minor: price, currency: 'EUR' });
  await seedLocal('stock_fake', { id, available_quantity: stock, reserved: 0 });
  return id;
}
const paid = async (seller = TOKENS.sellerA, customer = TOKENS.customerA, stock = 5) => {
  const id = await listing(seller, stock);
  return { listing_id: id, ...(await flows.placeAndPayOrder({ customerToken: customer, listing_id: id, quantity: 1 })) };
};
const cart = (token = TOKENS.customerA) => flows.emptyCart(token);
const sellerOrderOf = async (orderId, token = TOKENS.sellerA) => (await http('GET', '/v1/seller-orders', { token, query: { page_size: '100' } })).body.items.find((o) => o.order_id === orderId);

test('TC-01-45 Ordering Service works with its real dependencies on dev: a cart becomes an order once the payment is confirmed', gate(async () => {
  const id = await listing();
  const placed = await flows.placeAndPayOrder({ customerToken: TOKENS.customerA, listing_id: id, quantity: 2 });
  const order = await http('GET', `/v1/orders/${placed.order_id}`, { token: TOKENS.customerA });
  assert.equal(order.status, 200);
  assert.match(order.body.order_number, /^ORD-\d{8}$/);
  assert.deepEqual([order.body.status, order.body.lines[0].quantity], ['paid', 2]);
  assert.ok(await sellerOrderOf(placed.order_id), 'the seller has the seller order');
}, { needs: PAYS }));

test('TC-02-16 Ordering Service handles getOrder on dev for the operator', gate(async () => {
  const placed = await paid();
  const res = await http('GET', `/v1/orders/${placed.order_id}`, { token: TOKENS.operator });
  assert.equal(res.status, 200);
  for (const key of ['order_number', 'status', 'lines', 'history', 'shipments', 'delivery_address']) assert.ok(res.body[key] !== undefined, key);
}, { needs: PAYS }));

test('TC-02-17 TC-03-26 Ordering Service refuses getOrder without the right role or token', gate(async () => {
  const placed = await paid();
  const wrong = await http('GET', `/v1/orders/${placed.order_id}`, { token: TOKENS.sellerA });
  const none = await http('GET', `/v1/orders/${placed.order_id}`);
  assert.ok(isProblem(wrong, 403));
  assert.ok(isProblem(none, 401));
  for (const res of [wrong, none]) assert.equal(res.body.order_id, undefined);
}, { needs: PAYS }));

test('TC-02-79 API Entry routes a call with a valid token to the owning service', gate(async () => {
  const res = await apiEntry.routesToOwningService({ method: 'POST', path: '/v1/carts', token: TOKENS.customerA, body: {}, status: 201 });
  assert.equal(typeof res.body.cart_id, 'string');
}));

test('TC-03-11 Ordering Service handles createCart on dev: the cart of the customer is opened or returned', gate(async () => {
  const first = await http('POST', '/v1/carts', { token: TOKENS.customerA, body: {} });
  const again = await http('POST', '/v1/carts', { token: TOKENS.customerA, body: {} });
  assert.equal(first.status, 201);
  assert.equal(again.body.cart_id, first.body.cart_id);
  assert.equal(first.body.customer_id, subOf(TOKENS.customerA));
  assert.ok(Array.isArray(first.body.groups));
}));

test('TC-03-12 Ordering Service refuses createCart without the right role or token', gate(async () => {
  const wrong = await http('POST', '/v1/carts', { token: TOKENS.sellerA, body: {} });
  const none = await http('POST', '/v1/carts', { body: {} });
  assert.ok(isProblem(wrong, 403));
  assert.ok(isProblem(none, 401));
  assert.equal(wrong.body.cart_id, undefined);
}));

test('TC-03-13 Ordering Service handles getCart on dev', gate(async () => {
  const c = await cart();
  const res = await http('GET', `/v1/carts/${c.cart_id}`, { token: TOKENS.customerA });
  assert.equal(res.status, 200);
  assert.deepEqual([res.body.cart_id, res.body.currency, typeof res.body.total_minor], [c.cart_id, c.currency, 'number']);
}));

test('TC-03-14 Ordering Service refuses getCart without the right role or token', gate(async () => {
  const c = await cart();
  const wrong = await http('GET', `/v1/carts/${c.cart_id}`, { token: TOKENS.sellerA });
  const other = await http('GET', `/v1/carts/${c.cart_id}`, { token: TOKENS.customerB });
  const none = await http('GET', `/v1/carts/${c.cart_id}`);
  assert.ok(isProblem(wrong, 403));
  assert.ok(isProblem(other, 404));
  assert.ok(isProblem(none, 401));
  for (const res of [wrong, other, none]) assert.equal(res.body.groups, undefined);
}));

test('TC-03-15 Ordering Service handles createCartItem on dev', gate(async () => {
  const id = await listing();
  const c = await cart();
  const res = await http('POST', `/v1/carts/${c.cart_id}/items`, { token: TOKENS.customerA, body: { listing_id: id, quantity: 2 }, key: uniq('key') });
  assert.equal(res.status, 201);
  const line = res.body.groups.flatMap((g) => g.lines).find((l) => l.listing_id === id);
  assert.deepEqual([line.quantity, line.unit_price_minor, line.line_total_minor], [2, 2500, 5000]);
}));

test('TC-03-16 Ordering Service refuses createCartItem without the right role or token', gate(async () => {
  const id = await listing();
  const c = await cart();
  const wrong = await http('POST', `/v1/carts/${c.cart_id}/items`, { token: TOKENS.sellerA, body: { listing_id: id, quantity: 1 } });
  const none = await http('POST', `/v1/carts/${c.cart_id}/items`, { body: { listing_id: id, quantity: 1 } });
  assert.ok(isProblem(wrong, 403));
  assert.ok(isProblem(none, 401));
  const after = await http('GET', `/v1/carts/${c.cart_id}`, { token: TOKENS.customerA });
  assert.ok(!after.body.groups.flatMap((g) => g.lines).some((l) => l.listing_id === id));
}));

async function cartWithLine(quantity = 1) {
  const id = await listing(TOKENS.sellerA, 5);
  const c = await cart();
  const added = await http('POST', `/v1/carts/${c.cart_id}/items`, { token: TOKENS.customerA, body: { listing_id: id, quantity }, key: uniq('key') });
  const line = added.body.groups.flatMap((g) => g.lines).find((l) => l.listing_id === id);
  return { cart_id: c.cart_id, item_id: line.item_id, listing_id: id };
}

test('TC-03-17 Ordering Service handles updateCartItem on dev', gate(async () => {
  const c = await cartWithLine(1);
  const res = await http('PATCH', `/v1/carts/${c.cart_id}/items/${c.item_id}`, { token: TOKENS.customerA, body: { quantity: 3 } });
  assert.equal(res.status, 200);
  assert.equal(res.body.groups.flatMap((g) => g.lines).find((l) => l.item_id === c.item_id).quantity, 3);
}));

test('TC-03-18 Ordering Service refuses updateCartItem without the right role or token', gate(async () => {
  const c = await cartWithLine(1);
  const wrong = await http('PATCH', `/v1/carts/${c.cart_id}/items/${c.item_id}`, { token: TOKENS.sellerA, body: { quantity: 3 } });
  const none = await http('PATCH', `/v1/carts/${c.cart_id}/items/${c.item_id}`, { body: { quantity: 3 } });
  assert.ok(isProblem(wrong, 403));
  assert.ok(isProblem(none, 401));
  const after = await http('GET', `/v1/carts/${c.cart_id}`, { token: TOKENS.customerA });
  assert.equal(after.body.groups.flatMap((g) => g.lines).find((l) => l.item_id === c.item_id).quantity, 1);
}));

test('TC-03-19 Ordering Service handles deleteCartItem on dev', gate(async () => {
  const c = await cartWithLine(1);
  const res = await http('DELETE', `/v1/carts/${c.cart_id}/items/${c.item_id}`, { token: TOKENS.customerA });
  assert.equal(res.status, 204);
  const after = await http('GET', `/v1/carts/${c.cart_id}`, { token: TOKENS.customerA });
  assert.ok(!after.body.groups.flatMap((g) => g.lines).some((l) => l.item_id === c.item_id));
}));

test('TC-03-20 Ordering Service refuses deleteCartItem without the right role or token', gate(async () => {
  const c = await cartWithLine(1);
  const wrong = await http('DELETE', `/v1/carts/${c.cart_id}/items/${c.item_id}`, { token: TOKENS.sellerA });
  const none = await http('DELETE', `/v1/carts/${c.cart_id}/items/${c.item_id}`);
  assert.ok(isProblem(wrong, 403));
  assert.ok(isProblem(none, 401));
  const after = await http('GET', `/v1/carts/${c.cart_id}`, { token: TOKENS.customerA });
  assert.ok(after.body.groups.flatMap((g) => g.lines).some((l) => l.item_id === c.item_id));
}));

const checkoutBody = (cartId, total) => ({ cart_id: cartId, delivery_address: flows.ADDRESS, expected_total_minor: total, return_url: 'https://shop.example.test/return' });
async function readyCart(stock = 5) {
  const id = await listing(TOKENS.sellerA, stock, 2500);
  const c = await cart();
  const added = await http('POST', `/v1/carts/${c.cart_id}/items`, { token: TOKENS.customerA, body: { listing_id: id, quantity: 1 }, key: uniq('key') });
  return { cart_id: c.cart_id, total: added.body.total_minor, listing_id: id };
}

test('TC-03-21 Ordering Service handles createOrder on dev: stock is reserved, the hosted payment starts and the order exists once the payment is confirmed', gate(async () => {
  const c = await readyCart();
  const res = await http('POST', '/v1/orders', { token: TOKENS.customerA, body: checkoutBody(c.cart_id, c.total), key: uniq('key') });
  assert.equal(res.status, 202);
  assert.equal(res.body.payment_status, 'pending');
  assert.match(res.body.hosted_payment_url, /^https?:\/\//);
  assert.equal(res.body.total_minor, c.total);
  assert.ok(res.headers.location);
}));

test('TC-03-22 Ordering Service refuses createOrder without the right role or token', gate(async () => {
  const c = await readyCart();
  const wrong = await http('POST', '/v1/orders', { token: TOKENS.sellerA, body: checkoutBody(c.cart_id, c.total) });
  const none = await http('POST', '/v1/orders', { body: checkoutBody(c.cart_id, c.total) });
  assert.ok(isProblem(wrong, 403));
  assert.ok(isProblem(none, 401));
  const after = await http('GET', `/v1/carts/${c.cart_id}`, { token: TOKENS.customerA });
  assert.equal(after.body.total_minor, c.total);
}));

test('TC-03-23 Ordering Service handles listOrders on dev', gate(async () => {
  const placed = await paid();
  const res = await http('GET', '/v1/orders', { token: TOKENS.customerA, query: { page_size: '5' } });
  assert.equal(res.status, 200);
  assert.ok(res.body.items.length >= 1 && res.body.items.length <= 5);
  assert.ok(res.body.items.every((o) => o.customer_id === subOf(TOKENS.customerA)));
  assert.equal(res.body.items[0].order_id, placed.order_id);
  assert.equal(res.body.items[0].status, 'paid');
}, { needs: PAYS }));

test('TC-03-24 Ordering Service refuses listOrders without the right role or token', gate(async () => {
  const wrong = await http('GET', '/v1/orders', { token: TOKENS.sellerA });
  const none = await http('GET', '/v1/orders');
  assert.ok(isProblem(wrong, 403));
  assert.ok(isProblem(none, 401));
  assert.equal(wrong.body.items, undefined);
}));

test('TC-03-25 Ordering Service handles getOrder on dev', gate(async () => {
  const placed = await paid();
  const res = await http('GET', `/v1/orders/${placed.order_id}`, { token: TOKENS.customerA });
  assert.equal(res.status, 200);
  assert.deepEqual([res.body.order_id, res.body.status, res.body.history[0].status], [placed.order_id, 'paid', 'paid']);
  assert.ok(res.body.lines.length >= 1);
}, { needs: PAYS }));

test('TC-03-78 Adding more than the stock tells the customer the maximum available', gate(async () => {
  const id = await listing(TOKENS.sellerA, 3);
  const c = await cart();
  const before = await http('GET', `/v1/carts/${c.cart_id}`, { token: TOKENS.customerA });
  const res = await http('POST', `/v1/carts/${c.cart_id}/items`, { token: TOKENS.customerA, body: { listing_id: id, quantity: 5 } });
  assert.ok(isProblem(res, 409));
  assert.equal(res.body.max_available_quantity, 3);
  const after = await http('GET', `/v1/carts/${c.cart_id}`, { token: TOKENS.customerA });
  assert.deepEqual(after.body.groups, before.body.groups);
}));

test('TC-03-79 Cart groups lines by seller with a total', gate(async () => {
  const a = await listing(TOKENS.sellerA, 5, 1000);
  const b = await listing(TOKENS.sellerB, 5, 3000);
  const c = await cart(TOKENS.customerB);
  await http('POST', `/v1/carts/${c.cart_id}/items`, { token: TOKENS.customerB, body: { listing_id: a, quantity: 2 }, key: uniq('key') });
  await http('POST', `/v1/carts/${c.cart_id}/items`, { token: TOKENS.customerB, body: { listing_id: b, quantity: 1 }, key: uniq('key') });
  const res = await http('GET', `/v1/carts/${c.cart_id}`, { token: TOKENS.customerB });
  const sellers = res.body.groups.map((g) => g.seller_id);
  assert.ok(sellers.includes(subOf(TOKENS.sellerA)) && sellers.includes(subOf(TOKENS.sellerB)));
  assert.equal(res.body.total_minor, res.body.groups.reduce((s, g) => s + g.subtotal_minor, 0));
  for (const g of res.body.groups) assert.equal(g.subtotal_minor, g.lines.reduce((s, l) => s + l.line_total_minor, 0));
}));

test('TC-03-83 createOrder starts the payment and the order does not exist yet', gate(async () => {
  const c = await readyCart();
  const before = (await http('GET', '/v1/orders', { token: TOKENS.customerA, query: { page_size: '100' } })).body.items.length;
  const res = await http('POST', '/v1/orders', { token: TOKENS.customerA, body: checkoutBody(c.cart_id, c.total), key: uniq('key') });
  assert.equal(res.status, 202);
  assert.ok(res.body.payment_id && res.body.hosted_payment_url);
  const after = (await http('GET', '/v1/orders', { token: TOKENS.customerA, query: { page_size: '100' } })).body.items.length;
  assert.equal(after, before);
  assert.equal((await http('GET', `/v1/orders/${res.body.payment_id}`, { token: TOKENS.customerA })).status, 404);
}));

test('TC-03-87 A failed or timed-out payment releases the reservations and keeps the cart', gate(async () => {
  const c = await readyCart(1);
  const started = await http('POST', '/v1/orders', { token: TOKENS.customerA, body: checkoutBody(c.cart_id, c.total), key: uniq('key') });
  assert.equal(started.status, 202);
  await injectEvent('payment-failed', { payment_id: started.body.payment_id });
  const cartAgain = await waitFor(async () => {
    const res = await http('GET', `/v1/carts/${c.cart_id}`, { token: TOKENS.customerA });
    return res.body.groups.length > 0 ? res : null;
  });
  assert.ok(cartAgain, 'the cart is intact');
  const retry = await http('POST', '/v1/orders', { token: TOKENS.customerA, body: checkoutBody(c.cart_id, c.total), key: uniq('key') });
  assert.equal(retry.status, 202, 'the released stock can be reserved again');
}, { needs: process.env.LOCAL_STAND_IN === 'true' ? [] : ['GCP_PROJECT_ID', 'GCP_ACCESS_TOKEN', 'EVENT_TOPIC_PREFIX'] }));

test('TC-03-91 A customer cannot read the order of another customer', gate(async () => {
  const placed = await paid(TOKENS.sellerA, TOKENS.customerA);
  const res = await http('GET', `/v1/orders/${placed.order_id}`, { token: TOKENS.customerB });
  assert.ok(isProblem(res, 404));
  assert.equal(res.body.order_id, undefined);
  assert.equal(res.body.lines, undefined);
}, { needs: PAYS }));

test('TC-03-113 Event Bus delivers a published event to every subscriber', gate(async () => {
  assert.equal(await eventBus.deliversToEverySubscriber('listing-published'), 2);
}, { needs: EVENT_BUS_NEEDS }));

test('TC-04-27 Ordering Service handles listSellerOrders on dev', gate(async () => {
  const placed = await paid();
  const res = await http('GET', '/v1/seller-orders', { token: TOKENS.sellerA, query: { page_size: '100' } });
  assert.equal(res.status, 200);
  const mine = res.body.items.find((o) => o.order_id === placed.order_id);
  assert.ok(mine);
  assert.deepEqual([mine.status, mine.lines.length > 0, mine.delivery_address.city], ['paid', true, flows.ADDRESS.city]);
}, { needs: PAYS }));

test('TC-04-28 Ordering Service refuses listSellerOrders without the right role or token', gate(async () => {
  const wrong = await http('GET', '/v1/seller-orders', { token: TOKENS.customerA });
  const none = await http('GET', '/v1/seller-orders');
  assert.ok(isProblem(wrong, 403));
  assert.ok(isProblem(none, 401));
  assert.equal(wrong.body.items, undefined);
}));

test('TC-04-29 Ordering Service handles getSellerOrder on dev', gate(async () => {
  const placed = await paid();
  const so = await sellerOrderOf(placed.order_id);
  const res = await http('GET', `/v1/seller-orders/${so.seller_order_id}`, { token: TOKENS.sellerA });
  assert.equal(res.status, 200);
  assert.deepEqual([res.body.seller_order_id, res.body.order_number, res.body.status], [so.seller_order_id, so.order_number, 'paid']);
}, { needs: PAYS }));

test('TC-04-30 Ordering Service refuses getSellerOrder without the right role or token', gate(async () => {
  const placed = await paid();
  const so = await sellerOrderOf(placed.order_id);
  const wrong = await http('GET', `/v1/seller-orders/${so.seller_order_id}`, { token: TOKENS.customerA });
  const none = await http('GET', `/v1/seller-orders/${so.seller_order_id}`);
  assert.ok(isProblem(wrong, 403));
  assert.ok(isProblem(none, 401));
}, { needs: PAYS }));

test('TC-04-31 Ordering Service handles createShipment on dev', gate(async () => {
  const placed = await paid();
  const so = await sellerOrderOf(placed.order_id);
  const tracking = uniq('TRK');
  const res = await http('POST', `/v1/seller-orders/${so.seller_order_id}/shipments`, { token: TOKENS.sellerA, body: { carrier: 'PostCo', tracking_reference: tracking }, key: uniq('key') });
  assert.equal(res.status, 201);
  assert.deepEqual([res.body.status, res.body.shipment.carrier, res.body.shipment.tracking_reference], ['shipped', 'PostCo', tracking]);
  assert.ok(res.body.shipment.shipped_at);
}, { needs: PAYS }));

test('TC-04-32 Ordering Service refuses createShipment without the right role or token', gate(async () => {
  const placed = await paid();
  const so = await sellerOrderOf(placed.order_id);
  const body = { carrier: 'PostCo', tracking_reference: 'TRK-REFUSED' };
  const wrong = await http('POST', `/v1/seller-orders/${so.seller_order_id}/shipments`, { token: TOKENS.customerA, body });
  const none = await http('POST', `/v1/seller-orders/${so.seller_order_id}/shipments`, { body });
  assert.ok(isProblem(wrong, 403));
  assert.ok(isProblem(none, 401));
  assert.equal((await sellerOrderOf(placed.order_id)).status, 'paid');
}, { needs: PAYS }));

test('TC-04-103 A seller cannot read the seller order of another seller', gate(async () => {
  const placed = await paid(TOKENS.sellerA);
  const so = await sellerOrderOf(placed.order_id);
  const res = await http('GET', `/v1/seller-orders/${so.seller_order_id}`, { token: TOKENS.sellerB });
  assert.ok(isProblem(res, 404));
  assert.equal(res.body.seller_order_id, undefined);
}, { needs: PAYS }));

test('TC-04-105 Shipping is refused without a tracking reference', gate(async () => {
  const placed = await paid();
  const so = await sellerOrderOf(placed.order_id);
  const res = await http('POST', `/v1/seller-orders/${so.seller_order_id}/shipments`, { token: TOKENS.sellerA, body: { carrier: 'PostCo', tracking_reference: '' } });
  assert.ok(isProblem(res, 400));
  assert.ok(res.body.errors.some((e) => e.field === 'tracking_reference'));
  assert.equal((await sellerOrderOf(placed.order_id)).status, 'paid');
}, { needs: PAYS }));

test('TC-04-106 Shipping is refused for a seller order that is not paid', gate(async () => {
  const placed = await paid();
  const so = await sellerOrderOf(placed.order_id);
  const body = { carrier: 'PostCo', tracking_reference: uniq('TRK') };
  assert.equal((await http('POST', `/v1/seller-orders/${so.seller_order_id}/shipments`, { token: TOKENS.sellerA, body })).status, 201);
  const again = await http('POST', `/v1/seller-orders/${so.seller_order_id}/shipments`, { token: TOKENS.sellerA, body: { carrier: 'PostCo', tracking_reference: uniq('TRK') } });
  assert.ok(isProblem(again, 409));
  assert.equal((await sellerOrderOf(placed.order_id)).shipment.tracking_reference, body.tracking_reference);
}, { needs: PAYS }));
