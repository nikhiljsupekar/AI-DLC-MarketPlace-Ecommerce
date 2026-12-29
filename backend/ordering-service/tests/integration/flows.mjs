import assert from 'node:assert/strict';
import { LOCAL, TOKENS, http, subOf, uniq, waitFor } from './support.mjs';
import { injectEvent, postConfirmation } from './infrastructure.mjs';

// Business flows through the public API that several integration tests start from (vendored from backend/_kernel by sync.mjs).
// They only use the operations of the OpenAPI documents plus the signed payment notification and the event bus, as the real system does.
export async function ensureCategory(operatorToken) {
  const listed = await http('GET', '/v1/categories', { query: { page_size: '1' } });
  if (listed.status === 200 && listed.body.items.length > 0) return listed.body.items[0].category_id;
  const created = await http('POST', '/v1/categories', { token: operatorToken, body: { name: uniq('Synthetic category') }, key: uniq('key') });
  assert.equal(created.status, 201);
  return created.body.category_id;
}

export async function createDraftListing({ token, over }) {
  const res = await http('POST', '/v1/listings', { token, body: { title: uniq('Synthetic lamp'), description: 'A synthetic listing for the integration tests', price_minor: 2500, stock_quantity: 3, ...over }, key: uniq('key') });
  assert.equal(res.status, 201);
  return res.body;
}

// A complete listing of the seller, published; with awaitStock the call waits until the Inventory Service knows the stock.
export async function seedPublishedListing({ token, stock = 3, price_minor: price = 2500, awaitStock = false }) {
  const category = await ensureCategory(TOKENS.operator);
  const draft = await createDraftListing({ token, over: { category_id: category, stock_quantity: stock, price_minor: price } });
  const photo = await http('POST', `/v1/listings/${draft.listing_id}/photos`, { token, body: { file_name: 'lamp.png', content_type: 'image/png', size_bytes: 1000, alt_text: 'A synthetic lamp' }, key: uniq('key') });
  assert.equal(photo.status, 201);
  const published = await http('PUT', `/v1/listings/${draft.listing_id}/publication`, { token, body: { listing_version: draft.version } });
  assert.equal(published.status, 200);
  if (awaitStock) {
    const stocked = await waitFor(async () => (await http('GET', `/v1/stocks/${draft.listing_id}`, { token })).status === 200, { tries: 30, delayMs: 1000 });
    assert.ok(stocked, 'the Inventory Service knows the stock');
  }
  return draft.listing_id;
}

// The customer has one cart; a test starts from an empty one so that earlier lines do not take part in the checkout.
export async function emptyCart(token) {
  const cart = await http('POST', '/v1/carts', { token, body: {} });
  assert.equal(cart.status, 201);
  for (const line of cart.body.groups.flatMap((g) => g.lines)) assert.equal((await http('DELETE', `/v1/carts/${cart.body.cart_id}/items/${line.item_id}`, { token })).status, 204);
  return cart.body;
}

export async function addToCart({ token, listing_id: listingId, quantity }) {
  const cart = { status: 201, body: await emptyCart(token) };
  const added = await http('POST', `/v1/carts/${cart.body.cart_id}/items`, { token, body: { listing_id: listingId, quantity }, key: uniq('key') });
  return { ...added, cart_id: cart.body.cart_id };
}

export const ADDRESS = { recipient_name: 'Synthetic Customer', line1: '1 Test Street', city: 'Testville', postal_code: '1000 AA', country: 'NL' };

// Checkout: a cart with the listing, then createOrder, which answers 202 with the hosted payment page; the order exists once the payment is confirmed.
export async function placeOrder({ token, listing_id: listingId, quantity }) {
  const added = await addToCart({ token, listing_id: listingId, quantity });
  if (added.status !== 201) return added;
  const total = added.body.total_minor;
  return http('POST', '/v1/orders', { token, key: uniq('key'), body: { cart_id: added.cart_id, delivery_address: ADDRESS, expected_total_minor: total, return_url: 'https://shop.example.test/return' } });
}

export async function placeAndPayOrder({ customerToken, listing_id: listingId, quantity }) {
  const placed = await placeOrder({ token: customerToken, listing_id: listingId, quantity });
  assert.equal(placed.status, 202);
  const paymentId = placed.body.payment_id;
  if (LOCAL) {
    // The local stand-in has no Payment Service: the confirmation reaches the Ordering Service as the payment-confirmed event.
    await injectEvent('payment-confirmed', { payment_id: paymentId });
    const orders = await http('GET', '/v1/orders', { token: customerToken, query: { page_size: '1' } });
    return { order_id: orders.body.items[0].order_id, order_number: orders.body.items[0].order_number, payment_id: paymentId };
  }
  const confirmed = await postConfirmation({ event_id: uniq('evt'), payment_id: paymentId, outcome: 'confirmed', provider_reference: uniq('prov'), occurred_at: new Date().toISOString() });
  assert.equal(confirmed.status, 200);
  const payment = await waitFor(async () => {
    const res = await http('GET', `/v1/payments/${paymentId}`, { token: customerToken });
    return res.body.order_id ? res.body : null;
  }, { tries: 30, delayMs: 1000 });
  assert.ok(payment, 'the order exists once the payment is confirmed');
  const order = await http('GET', `/v1/orders/${payment.order_id}`, { token: customerToken });
  assert.equal(order.status, 200);
  return { order_id: order.body.order_id, order_number: order.body.order_number, payment_id: paymentId };
}

export async function ship({ sellerToken, order_id: orderId, carrier, tracking_reference: tracking }) {
  const list = await http('GET', '/v1/seller-orders', { token: sellerToken, query: { page_size: '100' } });
  const sellerOrder = list.body.items.find((o) => o.order_id === orderId);
  assert.ok(sellerOrder, 'the seller order exists');
  const res = await http('POST', `/v1/seller-orders/${sellerOrder.seller_order_id}/shipments`, { token: sellerToken, body: { carrier, tracking_reference: tracking }, key: uniq('key') });
  assert.equal(res.status, 201);
  return { status: res.body.status, shipment: res.body.shipment, seller_order_id: sellerOrder.seller_order_id };
}

// A delivered order: paid, shipped and then marked delivered by the delivery event that the carrier integration will send.
export async function deliveredOrder({ customerToken, sellerToken }) {
  const listing = await seedPublishedListing({ token: sellerToken, stock: 3 });
  const placed = await placeAndPayOrder({ customerToken, listing_id: listing, quantity: 1 });
  await ship({ sellerToken, order_id: placed.order_id, carrier: 'PostCo', tracking_reference: uniq('TRK') });
  await injectEvent('order-delivered', { order_id: placed.order_id });
  const delivered = await waitFor(async () => {
    const res = await http('GET', `/v1/orders/${placed.order_id}`, { token: customerToken });
    return res.body.status === 'delivered' ? res.body : null;
  }, { tries: 30, delayMs: 1000 });
  assert.ok(delivered, 'the order shows delivered');
  return { order_id: placed.order_id, order_number: placed.order_number, seller_ids: [subOf(sellerToken)], listing_ids: [listing], customer_id: subOf(customerToken) };
}

// The commission rate stays as it is, but a new entry is made so that an operator decision is audited.
export async function setCommissionToCurrent({ token, reason }) {
  const current = await http('GET', '/v1/commissions', { token, query: { page_size: '1' } });
  const rate = current.body.items.length > 0 ? current.body.items[0].rate_percent : 10;
  const res = await http('POST', '/v1/commissions', { token, body: { rate_percent: rate, reason }, key: uniq('key') });
  assert.equal(res.status, 201);
  return res.body;
}

export async function submitSellerApplication({ token }) {
  const res = await http('POST', '/v1/seller-applications', { token, key: uniq('key'), body: { seller_name: uniq('Shop'), contact_email: `${uniq('seller')}@example.test`, payout_account_holder: 'Synthetic Holder', payout_reference: 'SYNTH-REF-1', accepted_seller_terms: true } });
  assert.equal(res.status, 201);
  return res.body;
}

// Signs a synthetic account in again through the identity service to get a token with its current roles.
export async function signInAs(accountId) {
  if (LOCAL) return `local:seller:${accountId}`;
  const base = process.env.IDENTITY_API_BASE || 'https://identitytoolkit.googleapis.com';
  const res = await fetch(`${base}/v1/accounts:signInWithCustomToken?key=${process.env.IDENTITY_API_KEY}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ token: process.env[`CUSTOM_TOKEN_${accountId}`], returnSecureToken: true }) });
  assert.equal(res.status, 200);
  return (await res.json()).idToken;
}

// A dispute is opened when a seller declines a customer's request: the customer asks, the seller declines, the operator can then decide.
export async function openDispute({ customerToken, sellerToken }) {
  const order = await deliveredOrder({ customerToken, sellerToken });
  const request = await http('POST', '/v1/requests', { token: customerToken, body: { order_id: order.order_id, kind: 'return', reason: 'The item is not as described' }, key: uniq('key') });
  assert.equal(request.status, 201);
  const declined = await http('POST', `/v1/requests/${request.body.request_id}/decisions`, { token: sellerToken, body: { decision: 'declined', reason: 'The item was as described' }, key: uniq('key') });
  assert.equal(declined.status, 201);
  const disputes = await waitFor(async () => {
    const res = await http('GET', '/v1/disputes', { token: TOKENS.operator, query: { status: 'open', page_size: '100' } });
    return res.body.items.find((d) => d.order_id === order.order_id) || null;
  }, { tries: 30, delayMs: 1000 });
  assert.ok(disputes, 'the declined request opened a dispute');
  return { ...disputes, order };
}
