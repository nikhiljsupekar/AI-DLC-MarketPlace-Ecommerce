import test from 'node:test';
import assert from 'node:assert/strict';
import { createHandler } from '../../src/handler.mjs';
import { createStoreSearch, tokenize, MAX_TOKENS } from '../../src/service.mjs';
import { uuidFrom } from '../../src/kernel/util.mjs';
import { MISSING, SUB, call, memoryRuntime } from './support.mjs';

const ENV = { SEARCH_TIME_LIMIT_MS: '900' };
const ID = (label) => uuidFrom(`fixture:${label}`);
const listingEvent = (id, over = {}) => ({
  event_id: `e-${id}`, type: 'listing-published', occurred_at: '2026-10-14T09:00:00.000Z',
  data: { listing_id: ID(id), seller_id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1', seller_display_name: 'Ada Lamps', title: `Desk lamp ${id}`, description: 'A bright LED lamp for the desk', category_id: ID('cat-1'), category_name: 'Lamps', price_minor: 2500, currency: 'EUR', stock_quantity: 5, photos: [{ url: `https://images.example.test/${id}.png`, alt_text: 'Lamp' }], published_at: `2026-10-${String(10 + Number(id.replace(/\D/g, '') || 0) % 15).padStart(2, '0')}T09:00:00.000Z`, ...over },
});

function rig(extra = {}) {
  const runtime = memoryRuntime({ env: ENV, setTimer: setTimeout, clearTimer: clearTimeout, ...extra });
  return { runtime, ...createHandler(runtime) };
}
const products = (app, query) => call(app, 'GET', '/v1/products', { query });
const ids = (res) => res.body.items.map((p) => p.product_id);

test('TC-02-109 TC-03-107 TC-04-147 Discovery Service step 1: a listing event creates, changes or deletes the product document with normalised tokens and copies availability and rating figures', async () => {
  const { runtime, consume } = rig();
  assert.equal(await consume(listingEvent('l1')), true);
  const doc = await runtime.store.get('products', ID('l1'));
  assert.deepEqual(doc.tokens.sort(), ['a', 'bright', 'desk', 'for', 'l1', 'lamp', 'led', 'the']);
  assert.deepEqual(doc.title_tokens.sort(), ['desk', 'l1', 'lamp']);
  assert.deepEqual([doc.available_quantity, doc.category_name, doc.seller], [5, 'Lamps', { seller_id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1', display_name: 'Ada Lamps' }]);
  await consume({ event_id: 's1', type: 'stock-changed', data: { listing_id: ID('l1'), available_quantity: 2 } });
  await consume({ event_id: 's2', type: 'stock-changed', data: { listing_id: 'unknown', available_quantity: 2 } });
  assert.equal((await runtime.store.get('products', ID('l1'))).available_quantity, 2);
  await consume({ event_id: 'r1', type: 'rating-submitted', data: { averages: [{ subject: `product:${ID('l1')}`, average_rating: 4.5, rating_count: 2 }, { subject: `seller:${SUB.sellerA}`, average_rating: 4.5, rating_count: 2 }, { subject: `product:${ID('none')}`, average_rating: 1, rating_count: 1 }] } });
  assert.equal((await runtime.store.get('products', ID('l1'))).average_rating, 4.5);
  await consume(listingEvent('l1', { title: 'Renamed lamp', price_minor: 1999, stock_quantity: 9 }));
  const changed = await runtime.store.get('products', ID('l1'));
  assert.deepEqual([changed.title, changed.price_minor, changed.available_quantity, changed.average_rating], ['Renamed lamp', 1999, 2, 4.5]);
  await consume({ event_id: 'u1', type: 'listing-unpublished', data: { listing_id: ID('l1') } });
  assert.equal(await runtime.store.get('products', ID('l1')), null);
  await consume(listingEvent('l2', { category_name: undefined }));
  assert.equal((await runtime.store.get('products', ID('l2'))).category_name, undefined);
  await consume({ event_id: 'd1', type: 'listing-removed', data: { listing_id: ID('l2') } });
  assert.equal(await runtime.store.count('products', []), 0);
  assert.equal(await consume({ event_id: 'x', type: 'order-placed', data: {} }), false);
});

test('TC-02-110 TC-03-108 TC-04-148 Discovery Service step 2: a category request returns the published products of the category newest first in pages of 24 with the total', async () => {
  const { app, consume } = rig();
  for (let i = 1; i <= 30; i += 1) await consume(listingEvent(`p${i}`, { published_at: `2026-09-${String(i).padStart(2, '0')}T09:00:00.000Z` }));
  await consume(listingEvent('other', { category_id: ID('cat-2') }));
  const first = await products(app, { category_id: ID('cat-1') });
  assert.equal(first.status, 200);
  assert.equal(first.body.items.length, 24);
  assert.equal(first.body.total_count, 30);
  assert.equal(first.body.items[0].product_id, ID('p30'));
  assert.deepEqual(Object.keys(first.body.items[0]).sort(), ['available_quantity', 'category_id', 'category_name', 'currency', 'description', 'photos', 'price_minor', 'product_id', 'published_at', 'seller', 'title']);
  const second = await products(app, { category_id: ID('cat-1'), page_token: first.body.next_page_token });
  assert.equal(second.body.items.length, 6);
  assert.equal(second.body.next_page_token, undefined);
  assert.equal(second.body.total_count, 30);
  const everything = await products(app, {});
  assert.equal(everything.body.total_count, 31);
  assert.equal((await products(app, { page_size: '101' })).status, 400);
  assert.equal((await products(app, { page_token: '%%' })).status, 400);
});

test('TC-02-111 TC-03-109 TC-04-149 Discovery Service step 3: a keyword request matches tokens, then applies price, category and rating filters and the chosen sort on the server', async () => {
  const { app, consume } = rig();
  await consume(listingEvent('a1', { title: 'Brass desk lamp', price_minor: 1000, published_at: '2026-10-01T09:00:00.000Z' }));
  await consume(listingEvent('a2', { title: 'Steel floor lamp', description: 'Tall lamp with a brass base', price_minor: 2000, published_at: '2026-10-02T09:00:00.000Z' }));
  await consume(listingEvent('a3', { title: 'Wooden chair', description: 'A chair', price_minor: 3000, category_id: ID('cat-2'), published_at: '2026-10-03T09:00:00.000Z' }));
  await consume({ event_id: 'r', type: 'rating-submitted', data: { averages: [{ subject: `product:${ID('a1')}`, average_rating: 4, rating_count: 3 }, { subject: `product:${ID('a2')}`, average_rating: 2, rating_count: 1 }] } });
  assert.deepEqual(ids(await products(app, { q: 'brass lamp' })), [ID('a1'), ID('a2')]);
  assert.deepEqual(ids(await products(app, { q: 'brass' , sort: 'price_desc' })), [ID('a2'), ID('a1')]);
  assert.deepEqual(ids(await products(app, { q: 'lamp', sort: 'price_asc' })), [ID('a1'), ID('a2')]);
  assert.deepEqual(ids(await products(app, { q: 'lamp', sort: 'newest' })), [ID('a2'), ID('a1')]);
  assert.deepEqual(ids(await products(app, { q: 'lamp', min_price_minor: '1000', max_price_minor: '1000' })), [ID('a1')]);
  assert.deepEqual(ids(await products(app, { q: 'lamp', min_rating: '3' })), [ID('a1')]);
  assert.deepEqual(ids(await products(app, { q: 'lamp', sort: 'rating_desc' })), [ID('a1'), ID('a2')]);
  assert.deepEqual(ids(await products(app, { min_price_minor: '2500' })), [ID('a3')]);
  assert.deepEqual(ids(await products(app, { q: 'chair', category_id: ID('cat-2') })), [ID('a3')]);
  assert.deepEqual(ids(await products(app, { q: 'chair', category_id: ID('cat-1') })), []);
  assert.deepEqual(ids(await products(app, { sort: 'price_asc', page_size: '2' })), [ID('a1'), ID('a2')]);
  const noRating = await products(app, { sort: 'rating_desc' });
  assert.equal(noRating.body.items.at(-1).product_id, ID('a3'));
  assert.equal((await products(app, { sort: 'cheapest' })).status, 400);
  assert.equal((await products(app, { q: '' })).status, 200);
});

test('TC-02-112 TC-03-110 TC-04-150 Discovery Service step 4: a product page returns all photos, description, price, availability, the seller name and the seller rating', async () => {
  const { app, consume } = rig();
  await consume(listingEvent('l1', { photos: [{ url: 'https://images.example.test/1.png', alt_text: 'One' }, { url: 'https://images.example.test/2.png', alt_text: 'Two' }] }));
  const plain = await call(app, 'GET', `/v1/products/${ID('l1')}`);
  assert.equal(plain.status, 200);
  assert.deepEqual([plain.body.photos.length, plain.body.description, plain.body.price_minor, plain.body.available_quantity, plain.body.seller], [2, 'A bright LED lamp for the desk', 2500, 5, { seller_id: SUB.sellerA, display_name: 'Ada Lamps', rating_count: 0 }]);
  await consume({ event_id: 'r', type: 'rating-submitted', data: { averages: [{ subject: `seller:${SUB.sellerA}`, average_rating: 4.25, rating_count: 8 }] } });
  const rated = await call(app, 'GET', `/v1/products/${ID('l1')}`);
  assert.deepEqual(rated.body.seller, { seller_id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1', display_name: 'Ada Lamps', rating_count: 8, average_rating: 4.25 });
  await consume({ event_id: 'r2', type: 'rating-submitted', data: { averages: [{ subject: `seller:${SUB.sellerA}`, rating_count: 0 }] } });
  assert.deepEqual((await call(app, 'GET', `/v1/products/${ID('l1')}`)).body.seller, { seller_id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1', display_name: 'Ada Lamps', rating_count: 0 });
  const missing = await call(app, 'GET', `/v1/products/${MISSING}`);
  assert.equal(missing.status, 404);
  assert.equal(missing.headers['content-type'], 'application/problem+json');
});

test('TC-02-113 TC-03-111 TC-04-151 Discovery Service step 5: when nothing matches an empty result with a total of 0 is returned for the screen to show suggestions', async () => {
  const { app, consume } = rig();
  await consume(listingEvent('l1'));
  assert.deepEqual(ids(await products(app, { q: 'bright desk' })), [ID('l1')]);
  const res = await products(app, { q: 'zeppelin' });
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { items: [], total_count: 0 });
  const noCategory = await products(app, { category_id: ID('cat-none') });
  assert.deepEqual(noCategory.body, { items: [], total_count: 0 });
});

test('TC-02-114 TC-03-112 TC-04-152 Discovery Service failure handling: a query over its time limit is a failure, never a partial page, and a missed event is repaired by a rebuild from the listing documents', async () => {
  const slow = { query: () => new Promise(() => {}) };
  const timers = [];
  const { app } = rig({ search: slow, setTimer: (fn) => { timers.push(fn); return timers.length; }, clearTimer: () => {} });
  const pending = products(app, { q: 'lamp' });
  await new Promise((resolve) => setImmediate(resolve));
  timers[0]();
  const res = await pending;
  assert.equal(res.status, 503);
  assert.equal(res.body.items, undefined);
  assert.match(res.body.detail, /took too long/);
  const failing = rig({ search: { query: async () => { throw new Error('store down'); } } });
  assert.equal((await products(failing.app, { q: 'lamp' })).status, 500);
  const { runtime, service, consume } = rig();
  await consume(listingEvent('old'));
  const rebuilt = await service.rebuild([listingEvent('n1').data, listingEvent('n2').data]);
  assert.equal(rebuilt, 2);
  assert.equal(await runtime.store.get('products', ID('old')), null);
  assert.notEqual(await runtime.store.get('products', ID('n2')), null);
});

test('TC-03-72 Search treats special characters as plain text: quotes, angle brackets and 300 characters raise no error', async () => {
  const hostile = `"'<script>alert(1)</script>';--${'x'.repeat(300)} lamp`;
  const tokens = tokenize(hostile);
  assert.ok(tokens.includes('script'));
  assert.ok(tokens.includes('lamp'));
  assert.ok(tokens.every((t) => /^[a-z0-9]+$/.test(t)));
  assert.equal(tokenize('Ünïcode Café').join(' '), 'unicode cafe');
  assert.equal(tokenize('!!! ???').length, 0);
  assert.equal(tokenize(Array.from({ length: 50 }, (_, i) => `w${i}`).join(' ')).length, MAX_TOKENS);
  const { app, consume } = rig();
  await consume(listingEvent('l1'));
  const res = await products(app, { q: `"'<>;--` });
  assert.equal(res.status, 200);
  assert.equal((await products(app, { q: 'x'.repeat(101) })).status, 400);
});

test('TC-03-73 Search over the time limit returns a failure the screen can show and no partial page is sent', async () => {
  const hung = rig({ search: { query: () => new Promise(() => {}) }, setTimer: (fn) => { setImmediate(fn); return 1; }, clearTimer: () => {} });
  const res = await products(hung.app, { q: 'lamp' });
  assert.equal(res.status, 503);
  assert.deepEqual(Object.keys(res.body).sort(), ['detail', 'status', 'title', 'type']);
});

test('COV-DIS-1 the default search is the store search and can be replaced through the runtime', async () => {
  const { runtime, app, consume } = rig();
  await consume(listingEvent('l1'));
  assert.equal((await products(app, { q: 'lamp' })).body.total_count, 1);
  const replaced = rig({ search: { query: async () => ({ items: [], next: undefined, total: 0 }) } });
  assert.equal((await products(replaced.app, { q: 'lamp' })).body.total_count, 0);
  const search = createStoreSearch(runtime.store);
  const direct = await search.query({ tokens: [], sort: 'newest', pageQuery: { page_size: 24 } });
  assert.equal(direct.total, 1);
  const defaults = createHandler(memoryRuntime({ env: ENV }));
  assert.equal((await defaults.app.handle({ method: 'GET', path: '/v1/products', query: {}, headers: {} })).status, 200);
});

test('COV-DIS-2 products with the same price keep a stable order by id', async () => {
  const { app, consume } = rig();
  await consume(listingEvent('b2', { price_minor: 700 }));
  await consume(listingEvent('b1', { price_minor: 700 }));
  assert.deepEqual(ids(await products(app, { sort: 'price_asc' })), [ID('b1'), ID('b2')].sort());
  assert.deepEqual(ids(await products(app, { sort: 'price_desc' })), [ID('b1'), ID('b2')].sort());
});
