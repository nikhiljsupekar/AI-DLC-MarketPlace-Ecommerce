import test from 'node:test';
import assert from 'node:assert/strict';
import { LOCAL, TOKENS, gate, http, isProblem, seedLocal, subOf, uniq, waitFor, newUuid } from './support.mjs';
import * as flows from './flows.mjs';

// Seeds a listing with a stock level: through the Catalogue API on the deployed environment, directly into the store on the local stand-in.
async function seedStock(quantity) {
  if (LOCAL) {
    const id = newUuid();
    await seedLocal('stocks', { id, listing_id: id, seller_id: subOf(TOKENS.sellerA), stock_quantity: quantity, reserved_quantity: 0, updated_at: new Date().toISOString() });
    return id;
  }
  return flows.seedPublishedListing({ token: TOKENS.sellerA, stock: quantity, awaitStock: true });
}

test('TC-01-30 TC-02-124 Inventory Service works with its real dependencies on dev: a stock change is stored and the availability follows', gate(async () => {
  const id = await seedStock(5);
  const changed = await http('PUT', `/v1/stocks/${id}`, { token: TOKENS.sellerA, body: { stock_quantity: 7 } });
  assert.equal(changed.status, 200);
  const read = await waitFor(async () => {
    const res = await http('GET', `/v1/stocks/${id}`, { token: TOKENS.sellerA });
    return res.body.stock_quantity === 7 ? res : null;
  });
  assert.equal(read.body.available_quantity, 7 - read.body.reserved_quantity);
  const tooMuch = await http('PUT', `/v1/stocks/${id}`, { token: TOKENS.sellerA, body: { stock_quantity: -1 } });
  assert.ok(isProblem(tooMuch, 400));
}));

test('TC-03-88 Only one of 100 simultaneous orders for the last unit succeeds', gate(async () => {
  const pool = process.env.TOKEN_CUSTOMER_POOL.split(',');
  assert.ok(pool.length >= 100, 'TOKEN_CUSTOMER_POOL needs 100 tokens');
  const id = await flows.seedPublishedListing({ token: TOKENS.sellerA, stock: 1 });
  const results = await Promise.all(pool.slice(0, 100).map((token) => flows.placeOrder({ token, listing_id: id, quantity: 1 })));
  assert.equal(results.filter((r) => r.status === 202).length, 1);
  const refused = results.filter((r) => r.status === 409);
  assert.equal(refused.length, 99);
  assert.ok(refused.every((r) => r.body.max_available_quantity === 0));
}, { needs: ['TOKEN_CUSTOMER_POOL'], deployed: true }));

test('TC-04-23 Inventory Service handles getStock on dev', gate(async () => {
  const id = await seedStock(4);
  const res = await http('GET', `/v1/stocks/${id}`, { token: TOKENS.sellerA });
  assert.equal(res.status, 200);
  assert.deepEqual(Object.keys(res.body).sort(), ['available_quantity', 'listing_id', 'reserved_quantity', 'stock_quantity', 'updated_at']);
  assert.equal(res.body.stock_quantity, 4);
}));

test('TC-04-24 Inventory Service refuses getStock without the right role or token', gate(async () => {
  const id = await seedStock(4);
  const wrongRole = await http('GET', `/v1/stocks/${id}`, { token: TOKENS.customerA });
  const otherSeller = await http('GET', `/v1/stocks/${id}`, { token: TOKENS.sellerB });
  const noToken = await http('GET', `/v1/stocks/${id}`);
  assert.ok(isProblem(wrongRole, 403));
  assert.ok(isProblem(otherSeller, 403));
  assert.ok(isProblem(noToken, 401));
  for (const res of [wrongRole, otherSeller, noToken]) assert.equal(res.body.stock_quantity, undefined);
}));

test('TC-04-25 Inventory Service handles updateStock on dev', gate(async () => {
  const id = await seedStock(4);
  const res = await http('PUT', `/v1/stocks/${id}`, { token: TOKENS.sellerA, body: { stock_quantity: 11 } });
  assert.equal(res.status, 200);
  assert.equal(res.body.stock_quantity, 11);
  assert.equal(res.body.available_quantity, 11 - res.body.reserved_quantity);
}));

test('TC-04-26 Inventory Service refuses updateStock without the right role or token', gate(async () => {
  const id = await seedStock(4);
  const wrongRole = await http('PUT', `/v1/stocks/${id}`, { token: TOKENS.customerA, body: { stock_quantity: 99 } });
  const noToken = await http('PUT', `/v1/stocks/${id}`, { body: { stock_quantity: 99 } });
  assert.ok(isProblem(wrongRole, 403));
  assert.ok(isProblem(noToken, 401));
  const unchanged = await http('GET', `/v1/stocks/${id}`, { token: TOKENS.sellerA });
  assert.equal(unchanged.body.stock_quantity, 4);
}));

test('TC-04-100 Stock of zero blocks ordering', gate(async () => {
  const id = await flows.seedPublishedListing({ token: TOKENS.sellerA, stock: 3 });
  const zeroed = await http('PUT', `/v1/stocks/${id}`, { token: TOKENS.sellerA, body: { stock_quantity: 0 } });
  assert.equal(zeroed.status, 200);
  const stock = await http('GET', `/v1/stocks/${id}`, { token: TOKENS.sellerA });
  assert.equal(stock.body.available_quantity, 0);
  const cart = await flows.addToCart({ token: TOKENS.customerA, listing_id: id, quantity: 1 });
  assert.equal(cart.status, 409);
  assert.equal(cart.body.max_available_quantity, 0);
}, { deployed: true }));

test('TC-04-101 Stock is never set below the reserved units', gate(async () => {
  const id = await flows.seedPublishedListing({ token: TOKENS.sellerA, stock: 5 });
  const order = await flows.placeOrder({ token: TOKENS.customerA, listing_id: id, quantity: 3 });
  assert.equal(order.status, 202);
  const below = await http('PUT', `/v1/stocks/${id}`, { token: TOKENS.sellerA, body: { stock_quantity: 2 } });
  assert.ok(isProblem(below, 409));
  const stock = await http('GET', `/v1/stocks/${id}`, { token: TOKENS.sellerA });
  assert.ok(stock.body.stock_quantity >= stock.body.reserved_quantity);
}, { deployed: true }));
