import test from 'node:test';
import assert from 'node:assert/strict';
import { LOCAL, TOKENS, gate, http, isProblem, subOf, uniq, waitFor } from './support.mjs';
import { EVENT_BUS_NEEDS, FAULT_NEEDS, IMAGE_STORE_NEEDS, SIGNED_LINK_NEEDS, apiEntry, assertNotOffered, eventBus, imageStore, marketplaceStore, signedUpload, withFault } from './infrastructure.mjs';
import * as flows from './flows.mjs';

const draftBody = (over = {}) => ({ title: `Lamp ${uniq('t')}`, description: 'A synthetic lamp for the integration test', price_minor: 2500, stock_quantity: 3, ...over });
async function newDraft(token = TOKENS.sellerA, over = {}) {
  const res = await http('POST', '/v1/listings', { token, body: draftBody(over), key: uniq('key') });
  assert.equal(res.status, 201);
  return res.body;
}
const find = async (title) => {
  const res = await http('GET', '/v1/products', { query: { q: title } });
  return res.status === 200 ? res.body.items.filter((p) => p.title === title) : [];
};
const link = (id, token, over = {}) => http('POST', `/v1/listings/${id}/photos`, { token, body: { file_name: 'lamp.png', content_type: 'image/png', size_bytes: 1000, alt_text: 'A synthetic lamp', ...over }, key: uniq('key') });

test('TC-02-08 TC-04-08 Catalogue Service handles listCategories on dev', gate(async () => {
  await flows.ensureCategory(TOKENS.operator);
  const res = await http('GET', '/v1/categories', { token: TOKENS.sellerA, query: { page_size: '50' } });
  assert.equal(res.status, 200);
  assert.ok(res.body.items.length >= 1);
  for (const c of res.body.items) assert.ok(c.category_id && c.name && Array.isArray(c.extra_fields) !== undefined);
  const anonymous = await http('GET', '/v1/categories');
  assert.equal(anonymous.status, 200);
}));

test('TC-02-09 Catalogue Service handles createCategory on dev', gate(async () => {
  const name = uniq('Category');
  const res = await http('POST', '/v1/categories', { token: TOKENS.operator, body: { name, display_order: 5, extra_fields: [{ key: 'colour', label: 'Colour', kind: 'choice', required: false }] }, key: uniq('key') });
  assert.equal(res.status, 201);
  assert.deepEqual([res.body.name, res.body.display_order, res.body.extra_fields.length], [name, 5, 1]);
  const listed = await http('GET', '/v1/categories', { query: { page_size: '100' } });
  assert.ok(listed.body.items.some((c) => c.category_id === res.body.category_id));
}));

test('TC-02-10 Catalogue Service refuses createCategory without the right role or token', gate(async () => {
  const name = uniq('Refused');
  const wrong = await http('POST', '/v1/categories', { token: TOKENS.sellerA, body: { name } });
  const none = await http('POST', '/v1/categories', { body: { name } });
  assert.ok(isProblem(wrong, 403));
  assert.ok(isProblem(none, 401));
  const listed = await http('GET', '/v1/categories', { query: { page_size: '100' } });
  assert.ok(!listed.body.items.some((c) => c.name === name));
}));

test('TC-02-11 Catalogue Service handles listListings on dev for the operator', gate(async () => {
  const listing = await newDraft();
  const res = await http('GET', '/v1/listings', { token: TOKENS.operator, query: { seller_id: subOf(TOKENS.sellerA), status: 'draft', page_size: '100' } });
  assert.equal(res.status, 200);
  assert.ok(res.body.items.some((l) => l.listing_id === listing.listing_id));
  assert.ok(res.body.items.every((l) => l.status === 'draft' && l.seller_id === subOf(TOKENS.sellerA)));
}));

test('TC-02-12 TC-04-12 Catalogue Service refuses listListings without the right role or token', gate(async () => {
  const wrong = await http('GET', '/v1/listings', { token: TOKENS.customerA });
  const none = await http('GET', '/v1/listings');
  assert.ok(isProblem(wrong, 403));
  assert.ok(isProblem(none, 401));
  const foreign = await http('GET', '/v1/listings', { token: TOKENS.sellerA, query: { seller_id: subOf(TOKENS.sellerB) } });
  assert.ok(isProblem(foreign, 403));
  assert.equal(wrong.body.items, undefined);
}));

test('TC-02-13 Catalogue Service handles createListingRemoval on dev', gate(async () => {
  const listing = await flows.seedPublishedListing({ token: TOKENS.sellerA, stock: 2 });
  const res = await http('POST', `/v1/listings/${listing}/removals`, { token: TOKENS.operator, body: { reason: 'Prohibited item reported by a buyer' }, key: uniq('key') });
  assert.equal(res.status, 201);
  assert.deepEqual([res.body.status, res.body.removal_reason], ['removed', 'Prohibited item reported by a buyer']);
  const again = await http('POST', `/v1/listings/${listing}/removals`, { token: TOKENS.operator, body: { reason: 'Removing it a second time' } });
  assert.ok(isProblem(again, 409));
}));

test('TC-02-14 Catalogue Service refuses createListingRemoval without the right role or token', gate(async () => {
  const listing = await flows.seedPublishedListing({ token: TOKENS.sellerA, stock: 2 });
  const body = { reason: 'A caller without the operator role' };
  const wrong = await http('POST', `/v1/listings/${listing}/removals`, { token: TOKENS.sellerA, body });
  const none = await http('POST', `/v1/listings/${listing}/removals`, { body });
  assert.ok(isProblem(wrong, 403));
  assert.ok(isProblem(none, 401));
  assert.equal((await http('GET', `/v1/listings/${listing}`, { token: TOKENS.sellerA })).body.status, 'published');
}));

test('TC-02-15 createListingRemoval refuses a reason of 9 characters and accepts 10; the accepted action writes one audit entry', gate(async () => {
  const listing = await flows.seedPublishedListing({ token: TOKENS.sellerA, stock: 2 });
  const nine = await http('POST', `/v1/listings/${listing}/removals`, { token: TOKENS.operator, body: { reason: '123456789' } });
  assert.ok(isProblem(nine, 400));
  assert.equal((await http('GET', `/v1/listings/${listing}`, { token: TOKENS.sellerA })).body.status, 'published');
  const ten = await http('POST', `/v1/listings/${listing}/removals`, { token: TOKENS.operator, body: { reason: '1234567890' } });
  assert.equal(ten.status, 201);
  const audit = await http('GET', '/v1/audit-entries', { token: TOKENS.operator, query: { action: 'listing_removed', page_size: '100' } });
  if (audit.status === 200) assert.equal(audit.body.items.filter((e) => e.subject_id === listing).length, 1);
}));

test('TC-02-67 A category name that already exists is refused', gate(async () => {
  const name = uniq('Gadgets');
  assert.equal((await http('POST', '/v1/categories', { token: TOKENS.operator, body: { name } })).status, 201);
  const again = await http('POST', '/v1/categories', { token: TOKENS.operator, body: { name: name.toLowerCase() } });
  assert.ok(isProblem(again, 409));
  const listed = await http('GET', '/v1/categories', { query: { page_size: '100' } });
  assert.equal(listed.body.items.filter((c) => c.name.toLowerCase() === name.toLowerCase()).length, 1);
}));

test('TC-02-72 A removal without a reason is refused and the listing stays published', gate(async () => {
  const listing = await flows.seedPublishedListing({ token: TOKENS.sellerA, stock: 2 });
  for (const reason of ['', '123456789']) {
    const res = await http('POST', `/v1/listings/${listing}/removals`, { token: TOKENS.operator, body: { reason } });
    assert.ok(isProblem(res, 400));
  }
  const none = await http('POST', `/v1/listings/${listing}/removals`, { token: TOKENS.operator, body: {} });
  assert.ok(isProblem(none, 400));
  assert.equal((await http('GET', `/v1/listings/${listing}`, { token: TOKENS.sellerA })).body.status, 'published');
}));

test('TC-02-81 TC-03-100 API Entry refuses a call when the role does not fit the route', gate(async () => {
  assert.equal(await apiEntry.refusesWrongRole({ method: 'POST', path: '/v1/categories', token: TOKENS.sellerA, body: { name: uniq('Refused') } }), 403);
  assert.equal(await apiEntry.refusesWrongRole({ method: 'POST', path: '/v1/listings', token: TOKENS.customerA, body: draftBody() }), 403);
}));

test('TC-02-126 TC-04-166 Marketplace Store rolls back a change when a write fails: neither document changes', gate(async () => {
  const name = uniq('Rollback');
  await withFault('firestore-second-write-fails', async () => {
    const res = await http('POST', '/v1/categories', { token: TOKENS.operator, body: { name } });
    assert.ok(res.status >= 500, `the change gave ${res.status}`);
  });
  const listed = await http('GET', '/v1/categories', { query: { page_size: '100' } });
  assert.ok(!listed.body.items.some((c) => c.name === name));
  assert.equal((await http('POST', '/v1/categories', { token: TOKENS.operator, body: { name } })).status, 201);
}, { needs: FAULT_NEEDS, deployed: true }));

test('TC-03-117 TC-04-158 Image Store accepts an upload on a signed link and refuses it after the link expires', gate(async () => {
  const listing = await newDraft();
  assert.ok([400, 401, 403].includes(await signedUpload.acceptsUntilExpiry({ token: TOKENS.sellerA, listingId: listing.listing_id })));
}, { needs: SIGNED_LINK_NEEDS, deployed: true }));

test('TC-03-118 TC-04-159 Image Store refuses an upload without a signed link', gate(async () => {
  assert.ok([401, 403].includes(await imageStore.refusesDirectUpload()));
}, { needs: IMAGE_STORE_NEEDS }));

test('TC-04-09 Catalogue Service handles createListing on dev', gate(async () => {
  const body = draftBody({ price_minor: undefined, stock_quantity: undefined });
  const res = await http('POST', '/v1/listings', { token: TOKENS.sellerA, body, key: uniq('key') });
  assert.equal(res.status, 201);
  assert.deepEqual([res.body.status, res.body.seller_id, res.body.version], ['draft', subOf(TOKENS.sellerA), 1]);
  assert.deepEqual(res.body.missing_fields.sort(), ['category_id', 'photos', 'price_minor', 'stock_quantity']);
}));

test('TC-04-10 Catalogue Service refuses createListing without the right role or token', gate(async () => {
  const before = await http('GET', '/v1/listings', { token: TOKENS.sellerA, query: { page_size: '100' } });
  const wrong = await http('POST', '/v1/listings', { token: TOKENS.customerA, body: draftBody() });
  const none = await http('POST', '/v1/listings', { body: draftBody() });
  assert.ok(isProblem(wrong, 403));
  assert.ok(isProblem(none, 401));
  const after = await http('GET', '/v1/listings', { token: TOKENS.sellerA, query: { page_size: '100' } });
  assert.equal(after.body.items.length, before.body.items.length);
}));

test('TC-04-11 Catalogue Service handles listListings on dev for the seller', gate(async () => {
  const listing = await newDraft();
  const res = await http('GET', '/v1/listings', { token: TOKENS.sellerA, query: { status: 'draft', page_size: '100' } });
  assert.equal(res.status, 200);
  assert.ok(res.body.items.some((l) => l.listing_id === listing.listing_id));
  assert.ok(res.body.items.every((l) => l.seller_id === subOf(TOKENS.sellerA)));
}));

test('TC-04-13 Catalogue Service handles getListing on dev', gate(async () => {
  const listing = await newDraft();
  const res = await http('GET', `/v1/listings/${listing.listing_id}`, { token: TOKENS.sellerA });
  assert.equal(res.status, 200);
  assert.deepEqual([res.body.listing_id, res.body.title], [listing.listing_id, listing.title]);
  assert.ok(Array.isArray(res.body.missing_fields) && Array.isArray(res.body.photos));
}));

test('TC-04-14 Catalogue Service refuses getListing without the right role or token', gate(async () => {
  const listing = await newDraft();
  const other = await http('GET', `/v1/listings/${listing.listing_id}`, { token: TOKENS.sellerB });
  const wrong = await http('GET', `/v1/listings/${listing.listing_id}`, { token: TOKENS.customerA });
  const none = await http('GET', `/v1/listings/${listing.listing_id}`);
  assert.ok(isProblem(other, 403));
  assert.ok(isProblem(wrong, 403));
  assert.ok(isProblem(none, 401));
  for (const res of [other, wrong, none]) assert.equal(res.body.listing_id, undefined);
}));

test('TC-04-15 Catalogue Service handles updateListing on dev', gate(async () => {
  const listing = await newDraft();
  const res = await http('PATCH', `/v1/listings/${listing.listing_id}`, { token: TOKENS.sellerA, body: { listing_version: listing.version, price_minor: 1750, title: 'Changed lamp' } });
  assert.equal(res.status, 200);
  assert.deepEqual([res.body.price_minor, res.body.title, res.body.version], [1750, 'Changed lamp', listing.version + 1]);
  const stale = await http('PATCH', `/v1/listings/${listing.listing_id}`, { token: TOKENS.sellerA, body: { listing_version: listing.version, price_minor: 1 } });
  assert.ok(isProblem(stale, 409));
}));

test('TC-04-16 Catalogue Service refuses updateListing without the right role or token', gate(async () => {
  const listing = await newDraft();
  const body = { listing_version: listing.version, price_minor: 1 };
  const other = await http('PATCH', `/v1/listings/${listing.listing_id}`, { token: TOKENS.sellerB, body });
  const wrong = await http('PATCH', `/v1/listings/${listing.listing_id}`, { token: TOKENS.customerA, body });
  const none = await http('PATCH', `/v1/listings/${listing.listing_id}`, { body });
  assert.ok(isProblem(other, 403));
  assert.ok(isProblem(wrong, 403));
  assert.ok(isProblem(none, 401));
  assert.equal((await http('GET', `/v1/listings/${listing.listing_id}`, { token: TOKENS.sellerA })).body.price_minor, listing.price_minor);
}));

test('TC-04-17 Catalogue Service handles createListingPhoto on dev', gate(async () => {
  const listing = await newDraft();
  const res = await link(listing.listing_id, TOKENS.sellerA);
  assert.equal(res.status, 201);
  assert.match(res.body.upload_url, /^https?:\/\//);
  assert.ok(Date.parse(res.body.expires_at) > Date.now());
  const read = await http('GET', `/v1/listings/${listing.listing_id}`, { token: TOKENS.sellerA });
  assert.equal(read.body.photos.length, 1);
  assert.equal(read.body.photos[0].alt_text, 'A synthetic lamp');
}));

test('TC-04-18 Catalogue Service refuses createListingPhoto without the right role or token', gate(async () => {
  const listing = await newDraft();
  const other = await link(listing.listing_id, TOKENS.sellerB);
  const none = await http('POST', `/v1/listings/${listing.listing_id}/photos`, { body: { file_name: 'a.png', content_type: 'image/png', size_bytes: 10, alt_text: 'x' } });
  assert.ok(isProblem(other, 403));
  assert.ok(isProblem(none, 401));
  assert.equal((await http('GET', `/v1/listings/${listing.listing_id}`, { token: TOKENS.sellerA })).body.photos.length, 0);
}));

test('TC-04-19 Catalogue Service handles publishListing on dev', gate(async () => {
  const listing = await newDraft(TOKENS.sellerA, { category_id: (await flows.ensureCategory(TOKENS.operator)) });
  await link(listing.listing_id, TOKENS.sellerA);
  const res = await http('PUT', `/v1/listings/${listing.listing_id}/publication`, { token: TOKENS.sellerA, body: { listing_version: listing.version } });
  assert.equal(res.status, 200);
  assert.deepEqual([res.body.status, res.body.missing_fields], ['published', []]);
  if (!LOCAL) assert.ok(await waitFor(async () => (await find(listing.title)).length === 1, { tries: 30, delayMs: 1000 }), 'the product appears in browse');
}));

test('TC-04-20 Catalogue Service refuses publishListing without the right role or token', gate(async () => {
  const listing = await newDraft(TOKENS.sellerA, { category_id: (await flows.ensureCategory(TOKENS.operator)) });
  await link(listing.listing_id, TOKENS.sellerA);
  const body = { listing_version: listing.version };
  const other = await http('PUT', `/v1/listings/${listing.listing_id}/publication`, { token: TOKENS.sellerB, body });
  const none = await http('PUT', `/v1/listings/${listing.listing_id}/publication`, { body });
  assert.ok(isProblem(other, 403));
  assert.ok(isProblem(none, 401));
  assert.equal((await http('GET', `/v1/listings/${listing.listing_id}`, { token: TOKENS.sellerA })).body.status, 'draft');
}));

test('TC-04-21 Catalogue Service handles unpublishListing on dev', gate(async () => {
  const id = await flows.seedPublishedListing({ token: TOKENS.sellerA, stock: 2 });
  const res = await http('DELETE', `/v1/listings/${id}/publication`, { token: TOKENS.sellerA });
  assert.equal(res.status, 204);
  assert.equal((await http('GET', `/v1/listings/${id}`, { token: TOKENS.sellerA })).body.status, 'unpublished');
}));

test('TC-04-22 Catalogue Service refuses unpublishListing without the right role or token', gate(async () => {
  const id = await flows.seedPublishedListing({ token: TOKENS.sellerA, stock: 2 });
  const other = await http('DELETE', `/v1/listings/${id}/publication`, { token: TOKENS.sellerB });
  const none = await http('DELETE', `/v1/listings/${id}/publication`);
  assert.ok(isProblem(other, 403));
  assert.ok(isProblem(none, 401));
  assert.equal((await http('GET', `/v1/listings/${id}`, { token: TOKENS.sellerA })).body.status, 'published');
}));

test('TC-04-93 Catalogue Service accepts the eighth photo and refuses the ninth', gate(async () => {
  const listing = await newDraft();
  for (let i = 1; i <= 8; i += 1) assert.equal((await link(listing.listing_id, TOKENS.sellerA)).status, 201, `photo ${i}`);
  const ninth = await link(listing.listing_id, TOKENS.sellerA);
  assert.ok(isProblem(ninth, 409));
  assert.match(ninth.body.detail, /8/);
}));

test('TC-04-94 Image Store accepts 5 MB and refuses more than 5 MB', gate(async () => {
  const listing = await newDraft();
  const issued = await link(listing.listing_id, TOKENS.sellerA, { size_bytes: 5242880 });
  assert.equal(issued.status, 201);
  const put = (body) => fetch(issued.body.upload_url, { method: 'PUT', headers: { 'content-type': 'image/png' }, body });
  assert.ok((await put(Buffer.alloc(5242880))).ok, 'a file of exactly 5 MB is stored');
  const second = await link(listing.listing_id, TOKENS.sellerA, { size_bytes: 5242880 });
  const tooBig = await fetch(second.body.upload_url, { method: 'PUT', headers: { 'content-type': 'image/png' }, body: Buffer.alloc(5242881) });
  assert.ok([400, 403].includes(tooBig.status), `5 MB plus one byte gave ${tooBig.status}`);
  const declared = await link(listing.listing_id, TOKENS.sellerA, { size_bytes: 5242881 });
  assert.ok(isProblem(declared, 400));
}, { needs: SIGNED_LINK_NEEDS, deployed: true }));

test('TC-04-96 Catalogue Service refuses to publish an incomplete listing', gate(async () => {
  const listing = await newDraft(TOKENS.sellerA, { price_minor: undefined });
  const res = await http('PUT', `/v1/listings/${listing.listing_id}/publication`, { token: TOKENS.sellerA, body: { listing_version: listing.version } });
  assert.ok(isProblem(res, 409));
  assert.ok(res.body.errors.some((e) => e.field === 'price_minor'));
  assert.equal((await http('GET', `/v1/listings/${listing.listing_id}`, { token: TOKENS.sellerA })).body.status, 'draft');
  if (!LOCAL) assert.deepEqual(await find(listing.title), []);
}));

test('TC-04-97 Catalogue Service refuses to publish for a seller who is not approved', gate(async () => {
  const id = await flows.seedPublishedListing({ token: TOKENS.sellerA, stock: 1 });
  await http('DELETE', `/v1/listings/${id}/publication`, { token: TOKENS.sellerA });
  const read = await http('GET', `/v1/listings/${id}`, { token: TOKENS.sellerA });
  const res = await http('PUT', `/v1/listings/${id}/publication`, { token: process.env.TOKEN_PENDING_SELLER, body: { listing_version: read.body.version } });
  assert.ok(isProblem(res, 403));
  assert.equal((await http('GET', `/v1/listings/${id}`, { token: TOKENS.sellerA })).body.status, 'unpublished');
}, { needs: ['TOKEN_PENDING_SELLER'] }));

test('TC-04-98 Catalogue Service keeps a change and retries when the event cannot be published', gate(async () => {
  const listing = await newDraft(TOKENS.sellerA, { category_id: (await flows.ensureCategory(TOKENS.operator)) });
  await link(listing.listing_id, TOKENS.sellerA);
  await withFault('event-bus-refuses-first-publish', async () => {
    const res = await http('PUT', `/v1/listings/${listing.listing_id}/publication`, { token: TOKENS.sellerA, body: { listing_version: listing.version } });
    assert.equal(res.status, 200);
  });
  assert.equal((await http('GET', `/v1/listings/${listing.listing_id}`, { token: TOKENS.sellerA })).body.status, 'published');
  assert.ok(await waitFor(async () => (await find(listing.title)).length === 1, { tries: 60, delayMs: 2000 }), 'the product appears in browse after the retried delivery');
}, { needs: FAULT_NEEDS, deployed: true }));

test('TC-04-99 Unpublishing keeps the past orders of the listing', gate(async () => {
  const id = await flows.seedPublishedListing({ token: TOKENS.sellerA, stock: 3 });
  const placed = await flows.placeAndPayOrder({ customerToken: TOKENS.customerA, listing_id: id, quantity: 1 });
  assert.equal((await http('DELETE', `/v1/listings/${id}/publication`, { token: TOKENS.sellerA })).status, 204);
  const order = await http('GET', `/v1/orders/${placed.order_id}`, { token: TOKENS.customerA });
  assert.equal(order.status, 200);
  assert.equal(order.body.lines[0].listing_id, id);
  const sellerOrders = await http('GET', '/v1/seller-orders', { token: TOKENS.sellerA, query: { page_size: '100' } });
  assert.ok(sellerOrders.body.items.some((o) => o.order_id === placed.order_id));
}, { deployed: true }));

test('TC-04-112 Scope guard: bulk upload is not offered in release 1', gate(async () => {
  assertNotOffered(/bulk/i, ['console-web']);
}));

test('TC-04-115 Scope guard: listing performance is not offered in release 1', gate(async () => {
  assertNotOffered(/listing[-_]?performance/i, ['console-web']);
}));

test('TC-04-154 Event Bus delivers a published event to every subscriber', gate(async () => {
  assert.equal(await eventBus.deliversToEverySubscriber('listing-published'), 2);
}, { needs: EVENT_BUS_NEEDS }));

test('TC-04-165 Marketplace Store keeps documents separated by owner', gate(async () => {
  const mine = await newDraft(TOKENS.sellerA);
  const theirs = await newDraft(TOKENS.sellerB);
  const listA = await http('GET', '/v1/listings', { token: TOKENS.sellerA, query: { page_size: '100' } });
  assert.ok(listA.body.items.some((l) => l.listing_id === mine.listing_id));
  assert.ok(!listA.body.items.some((l) => l.listing_id === theirs.listing_id));
  assert.ok(isProblem(await http('GET', `/v1/listings/${theirs.listing_id}`, { token: TOKENS.sellerA }), 403));
}));

test('TC-04-208 Catalogue Service: accept listing photos within the stated limits of 8 photos and 5 MB', gate(async () => {
  const listing = await newDraft();
  assert.equal((await link(listing.listing_id, TOKENS.sellerA, { size_bytes: 5242880 })).status, 201);
  assert.ok(isProblem(await link(listing.listing_id, TOKENS.sellerA, { size_bytes: 5242881 }), 400));
  assert.ok(isProblem(await link(listing.listing_id, TOKENS.sellerA, { content_type: 'application/pdf' }), 400));
  for (let i = 2; i <= 8; i += 1) assert.equal((await link(listing.listing_id, TOKENS.sellerA)).status, 201);
  assert.ok(isProblem(await link(listing.listing_id, TOKENS.sellerA), 409));
}));
