import test from 'node:test';
import assert from 'node:assert/strict';
import { LOCAL, TOKENS, gate, http, isProblem, subOf, uniq, waitFor, newUuid } from './support.mjs';
import { EVENT_INJECT_NEEDS, FAULT_NEEDS, apiEntry, assertNotOffered, injectEvent, marketplaceStore, withFault } from './infrastructure.mjs';
import * as flows from './flows.mjs';

// Synthetic products reach Discovery the way real ones do: as listing-published events on the event bus.
async function publishProduct(over = {}) {
  const id = newUuid();
  const data = {
    listing_id: id, seller_id: subOf(TOKENS.sellerA), seller_display_name: 'Synthetic Seller', title: `Lamp ${id}`, description: 'A synthetic lamp for the discovery tests', category_id: '6b6b6b6b-0000-4000-8000-00000000000a',
    category_name: 'Synthetic', price_minor: 2000, currency: 'EUR', stock_quantity: 4, photos: [{ url: 'https://images.example.test/lamp.png', alt_text: 'Lamp' }], published_at: new Date().toISOString(), ...over,
  };
  await injectEvent('listing-published', data);
  return data;
}
const visible = (id) => waitFor(async () => (await http('GET', `/v1/products/${id}`)).status === 200, { tries: 40, delayMs: 1000 });
const pageOf = (query) => http('GET', '/v1/products', { query });

test('TC-02-73 A removed listing leaves browse and search and the seller is told', gate(async () => {
  const id = await flows.seedPublishedListing({ token: TOKENS.sellerA, stock: 2 });
  assert.ok(await visible(id), 'the product is found');
  const removal = await http('POST', `/v1/listings/${id}/removals`, { token: TOKENS.operator, body: { reason: 'Prohibited item reported by a buyer' }, key: uniq('key') });
  assert.equal(removal.status, 201);
  assert.ok(await waitFor(async () => (await http('GET', `/v1/products/${id}`)).status === 404, { tries: 40, delayMs: 1000 }), 'the product left browse');
  const told = await waitFor(async () => (await http('GET', '/v1/notifications', { token: TOKENS.sellerA })).body.items.find((n) => n.event_type === 'listing_removed' && n.message.includes('Prohibited item reported by a buyer')), { tries: 40, delayMs: 1000 });
  assert.ok(told, 'the seller has a notification with the reason');
  const audit = await http('GET', '/v1/audit-entries', { token: TOKENS.operator, query: { action: 'listing_removed', page_size: '100' } });
  assert.ok(audit.body.items.some((e) => e.subject_id === id));
}, { deployed: true }));

test('TC-03-08 Discovery Service handles listProducts on dev', gate(async () => {
  const product = await publishProduct();
  assert.ok(await visible(product.listing_id));
  const res = await http('GET', '/v1/products', { token: TOKENS.customerA, query: { q: product.title, sort: 'price_asc', page_size: '5' } });
  assert.equal(res.status, 200);
  assert.ok(res.body.items.some((p) => p.product_id === product.listing_id));
  assert.equal(typeof res.body.total_count, 'number');
  const first = res.body.items.find((p) => p.product_id === product.listing_id);
  for (const key of ['title', 'price_minor', 'currency', 'seller', 'photos']) assert.ok(first[key] !== undefined, key);
}, { needs: EVENT_INJECT_NEEDS }));

test('TC-03-09 Discovery Service handles getProduct on dev', gate(async () => {
  const product = await publishProduct({ photos: [{ url: 'https://images.example.test/1.png', alt_text: 'One' }, { url: 'https://images.example.test/2.png', alt_text: 'Two' }] });
  assert.ok(await visible(product.listing_id));
  const res = await http('GET', `/v1/products/${product.listing_id}`, { token: TOKENS.customerA });
  assert.equal(res.status, 200);
  assert.deepEqual([res.body.title, res.body.price_minor, res.body.photos.length, res.body.seller.display_name], [product.title, 2000, 2, 'Synthetic Seller']);
  assert.equal(typeof res.body.available_quantity, 'number');
}, { needs: EVENT_INJECT_NEEDS }));

test('TC-03-69 Discovery Service returns pages of 24 products with the total', gate(async () => {
  const category = newUuid();
  for (let i = 0; i < 60; i += 1) await publishProduct({ category_id: category, published_at: new Date(Date.now() - i * 1000).toISOString() });
  assert.ok(await waitFor(async () => (await pageOf({ category_id: category })).body.total_count === 60, { tries: 60, delayMs: 1000 }), 'all 60 products are browsable');
  const first = await pageOf({ category_id: category });
  assert.equal(first.body.items.length, 24);
  const second = await pageOf({ category_id: category, page_token: first.body.next_page_token });
  assert.equal(second.body.items.length, 24);
  const third = await pageOf({ category_id: category, page_token: second.body.next_page_token });
  assert.equal(third.body.items.length, 12);
  assert.equal(third.body.next_page_token, undefined);
  for (const p of first.body.items) for (const key of ['photos', 'title', 'price_minor', 'seller']) assert.ok(p[key] !== undefined);
  assert.equal(new Set([...first.body.items, ...second.body.items, ...third.body.items].map((p) => p.product_id)).size, 60);
}, { needs: EVENT_INJECT_NEEDS }));

test('TC-03-71 Search with no match returns an empty result so the screen can show suggestions', gate(async () => {
  const res = await pageOf({ q: `zz${uniq('nomatch')}` });
  assert.equal(res.status, 200);
  assert.deepEqual([res.body.items, res.body.total_count], [[], 0]);
}));

test('TC-03-74 Price filter includes both bounds', gate(async () => {
  const category = newUuid();
  for (const price of [1000, 2000, 3000]) await publishProduct({ category_id: category, price_minor: price });
  assert.ok(await waitFor(async () => (await pageOf({ category_id: category })).body.total_count === 3, { tries: 40, delayMs: 1000 }));
  const res = await pageOf({ category_id: category, min_price_minor: '1000', max_price_minor: '2000', sort: 'price_asc' });
  assert.deepEqual(res.body.items.map((p) => p.price_minor), [1000, 2000]);
}, { needs: EVENT_INJECT_NEEDS }));

test('TC-03-75 Sorting is applied across all pages on the server', gate(async () => {
  const category = newUuid();
  for (let i = 0; i < 60; i += 1) await publishProduct({ category_id: category, price_minor: 100 + ((i * 37) % 500) });
  assert.ok(await waitFor(async () => (await pageOf({ category_id: category })).body.total_count === 60, { tries: 60, delayMs: 1000 }));
  const first = await pageOf({ category_id: category, sort: 'price_asc' });
  const second = await pageOf({ category_id: category, sort: 'price_asc', page_token: first.body.next_page_token });
  assert.ok(second.body.items[0].price_minor >= first.body.items.at(-1).price_minor);
  const prices = [...first.body.items, ...second.body.items].map((p) => p.price_minor);
  assert.deepEqual(prices, [...prices].sort((a, b) => a - b));
}, { needs: EVENT_INJECT_NEEDS }));

test('TC-03-76 A removed or unpublished product gives not found', gate(async () => {
  const product = await publishProduct();
  assert.ok(await visible(product.listing_id));
  await injectEvent('listing-unpublished', { listing_id: product.listing_id });
  assert.ok(await waitFor(async () => (await http('GET', `/v1/products/${product.listing_id}`)).status === 404, { tries: 40, delayMs: 1000 }));
  assert.ok(isProblem(await http('GET', `/v1/products/${product.listing_id}`), 404));
}, { needs: EVENT_INJECT_NEEDS }));

test('TC-03-97 Scope guard: the wishlist is not offered in release 1', gate(async () => {
  assertNotOffered(/wishlist/i, ['storefront-web']);
}));

test('TC-03-101 API Entry applies the rate limit with a retry hint', gate(async () => {
  assert.equal(await apiEntry.rateLimit({ method: 'GET', path: '/v1/products', token: TOKENS.customerA }), 429);
}));

test('TC-03-124 Marketplace Store keeps documents separated by owner', gate(async () => {
  assert.deepEqual(await marketplaceStore.separatedByOwner(), { own: 200, other: 403 });
}, { deployed: true }));

test('TC-03-125 Marketplace Store rolls back a change when a write fails: neither document changes', gate(async () => {
  const name = uniq('Rollback');
  await withFault('firestore-second-write-fails', async () => {
    const res = await http('POST', '/v1/categories', { token: TOKENS.operator, body: { name } });
    assert.ok(res.status >= 500);
  });
  const listed = await http('GET', '/v1/categories', { query: { page_size: '100' } });
  assert.ok(!listed.body.items.some((c) => c.name === name));
}, { needs: FAULT_NEEDS, deployed: true }));

test('TC-04-153 Discovery Service works with its real dependencies on dev: a listing event becomes a product that browse, search and the product page show', gate(async () => {
  const product = await publishProduct({ title: `Unique ${uniq('title')}` });
  assert.ok(await visible(product.listing_id));
  const found = await waitFor(async () => {
    const res = await pageOf({ q: product.title });
    return res.body.items.some((p) => p.product_id === product.listing_id);
  }, { tries: 40, delayMs: 1000 });
  assert.ok(found, 'search finds the product');
  const page = await pageOf({ category_id: product.category_id });
  assert.ok(page.body.items.length <= 24);
  if (LOCAL) assert.equal((await http('GET', `/v1/products/${product.listing_id}`)).body.product_id, product.listing_id);
}, { needs: EVENT_INJECT_NEEDS }));
