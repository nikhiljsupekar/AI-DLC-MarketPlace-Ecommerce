import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPorts, createHandler } from '../../src/handler.mjs';
import { createAuditPort, createDirectoryPort, createStorageSigner } from '../../src/ports.mjs';
import { ApiError } from '../../src/kernel/errors.mjs';
import { INTERNAL, MISSING, NOW, SUB, UUID_FORM, WHO, call, memoryRuntime, problemFields, uid } from './support.mjs';

const ENV = { MARKETPLACE_CURRENCY: 'EUR', PHOTO_LINK_TTL_SECONDS: '120', IMAGE_PUBLIC_BASE_URL: 'https://images.example.test' };

function rig() {
  const state = { auditDown: false, audits: [], links: [], notUploaded: new Set() };
  const audit = { record: async (e) => { if (state.auditDown) throw new ApiError(503, 'A dependency is unavailable; retry later', {}); state.audits.push(e); } };
  const directory = { contactOf: async (id) => ({ email: `${id}@example.test`, display_name: `Seller ${id}` }) };
  const signer = { uploadUrl: async (l) => { state.links.push(l); return { url: `https://upload.example.test/${l.objectPath}`, expires_at: '2026-10-14T10:02:00.000Z' }; }, exists: async (path) => !state.notUploaded.has(path) };
  const runtime = memoryRuntime({ env: ENV, audit, directory });
  return { runtime, state, ...createHandler(runtime, { signer }) };
}
const draft = (app, body = { title: 'Desk lamp' }, who = WHO.sellerA) => call(app, 'POST', '/v1/listings', { who, body });
const photo = (app, id, over = {}, who = WHO.sellerA) => call(app, 'POST', `/v1/listings/${id}/photos`, { who, body: { file_name: 'lamp.png', content_type: 'image/png', size_bytes: 1000, alt_text: 'A desk lamp', ...over } });
async function completeListing(r, who = WHO.sellerA) {
  const created = await draft(r.app, { title: 'Desk lamp', description: 'A bright lamp', category_id: uid('k', 1), price_minor: 2500, stock_quantity: 4 }, who);
  await photo(r.app, created.body.listing_id, {}, who);
  return created.body.listing_id;
}
const publish = (app, id, version, who = WHO.sellerA) => call(app, 'PUT', `/v1/listings/${id}/publication`, { who, body: { listing_version: version } });
const types = (r) => r.runtime.publisher.published.map((e) => e.type);

test('TC-02-93 TC-04-131 Catalogue Service step 1: the caller holds the seller role for listing changes or the operator role for categories and removals', async () => {
  const r = rig();
  assert.equal((await draft(r.app)).status, 201);
  assert.equal((await draft(r.app, { title: 'x' }, WHO.operator)).status, 403);
  assert.equal((await draft(r.app, { title: 'x' }, WHO.customerA)).status, 403);
  assert.equal((await draft(r.app, { title: 'x' }, {})).status, 401);
  const category = (who) => call(r.app, 'POST', '/v1/categories', { who, body: { name: 'Lamps' } });
  assert.equal((await category(WHO.sellerA)).status, 403);
  assert.equal((await category(WHO.operator)).status, 201);
  const id = await completeListing(r);
  const removal = (who) => call(r.app, 'POST', `/v1/listings/${id}/removals`, { who, body: { reason: 'Prohibited item listed' } });
  assert.equal((await removal(WHO.sellerA)).status, 403);
  assert.equal((await removal(WHO.operator)).status, 201);
  assert.equal((await call(r.app, 'GET', `/v1/listings/${id}`, { who: WHO.sellerB })).status, 403);
  assert.equal((await call(r.app, 'GET', `/v1/listings/${id}`, { who: WHO.operator })).status, 200);
  assert.equal((await call(r.app, 'GET', `/v1/listings/${MISSING}`, { who: WHO.sellerA })).status, 404);
});

test('TC-02-94 TC-04-132 Catalogue Service step 2: a draft is saved with the required fields still missing; the extra category fields are read from the category', async () => {
  const r = rig();
  const res = await draft(r.app, { title: 'Desk lamp', description: 'Bright' });
  assert.equal(res.status, 201);
  assert.deepEqual(res.body.missing_fields, ['category_id', 'price_minor', 'stock_quantity', 'photos']);
  assert.deepEqual([res.body.status, res.body.version, res.body.currency, res.body.seller_id], ['draft', 1, 'EUR', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1']);
  assert.equal(res.headers.location, `/v1/listings/${res.body.listing_id}`);
  const created = await call(r.app, 'POST', '/v1/categories', { who: WHO.operator, body: { name: 'Gadgets', extra_fields: [{ key: 'voltage', label: 'Voltage', kind: 'number', required: true }] } });
  const listed = await call(r.app, 'GET', '/v1/categories');
  assert.deepEqual(listed.body.items[0].extra_fields, [{ key: 'voltage', label: 'Voltage', kind: 'number', required: true }]);
  assert.equal(created.body.display_order, 0);
  const updated = await call(r.app, 'PATCH', `/v1/listings/${res.body.listing_id}`, { who: WHO.sellerA, body: { listing_version: 1, category_id: created.body.category_id, price_minor: 900, stock_quantity: 0, currency: 'USD' } });
  assert.deepEqual([updated.body.version, updated.body.price_minor, updated.body.stock_quantity, updated.body.currency], [2, 900, 0, 'USD']);
  assert.deepEqual(updated.body.missing_fields, ['photos']);
  assert.equal((await call(r.app, 'PATCH', `/v1/listings/${res.body.listing_id}`, { who: WHO.sellerA, body: { listing_version: 1, price_minor: 5 } })).status, 409);
  assert.equal((await call(r.app, 'PATCH', `/v1/listings/${res.body.listing_id}`, { who: WHO.sellerB, body: { listing_version: 2 } })).status, 403);
  assert.equal((await call(r.app, 'PATCH', `/v1/listings/${res.body.listing_id}`, { who: WHO.sellerA, body: { listing_version: 2, price_minor: 0 } })).status, 400);
  assert.equal((await draft(r.app, { description: 'no title' })).status, 400);
});

test('TC-02-95 TC-04-133 Catalogue Service step 3: a time-limited signed link is returned only while the listing has fewer than 8 photos for an accepted type up to 5 MB, with the alternative text stored', async () => {
  const r = rig();
  const id = (await draft(r.app)).body.listing_id;
  const res = await photo(r.app, id, { size_bytes: 5242880 });
  assert.equal(res.status, 201);
  assert.match(res.body.photo_id, UUID_FORM);
  assert.equal(res.body.expires_at, '2026-10-14T10:02:00.000Z');
  assert.equal(r.state.links[0].maxBytes, 5242880);
  assert.equal(r.state.links[0].expiresInSeconds, 120);
  assert.equal(r.state.links[0].contentType, 'image/png');
  const stored = (await call(r.app, 'GET', `/v1/listings/${id}`, { who: WHO.sellerA })).body.photos[0];
  assert.deepEqual(stored, { photo_id: res.body.photo_id, alt_text: 'A desk lamp', content_type: 'image/png', size_bytes: 5242880, url: `https://images.example.test/listings/${id}/${res.body.photo_id}` });
  assert.equal((await photo(r.app, id, { size_bytes: 5242881 })).status, 400);
  assert.equal((await photo(r.app, id, { alt_text: '' })).status, 400);
  assert.equal((await photo(r.app, id, {}, WHO.sellerB)).status, 403);
  assert.equal(r.state.links.length, 1);
});

test('TC-04-93 Catalogue Service accepts the eighth photo and refuses the ninth naming the limit of 8', async () => {
  const r = rig();
  const id = (await draft(r.app)).body.listing_id;
  for (let i = 1; i <= 7; i += 1) assert.equal((await photo(r.app, id)).status, 201);
  assert.equal((await photo(r.app, id)).status, 201);
  const ninth = await photo(r.app, id);
  assert.equal(ninth.status, 409);
  assert.match(ninth.body.detail, /limit is 8/);
  assert.equal(r.state.links.length, 8);
});

test('TC-02-96 TC-04-134 Catalogue Service step 4: a listing is published only when no required field is missing, unpublishing keeps the listing and a price change is published at once', async () => {
  const r = rig();
  const incomplete = (await draft(r.app, { title: 'Desk lamp' })).body;
  const refused = await publish(r.app, incomplete.listing_id, 1);
  assert.equal(refused.status, 409);
  assert.deepEqual(problemFields(refused), ['description', 'category_id', 'price_minor', 'stock_quantity', 'photos']);
  assert.equal((await r.runtime.store.get('listings', incomplete.listing_id)).status, 'draft');
  assert.deepEqual(types(r), ['listing-changed']);
  const id = await completeListing(r);
  const stale = await publish(r.app, id, 99);
  assert.equal(stale.status, 409);
  const version = (await call(r.app, 'GET', `/v1/listings/${id}`, { who: WHO.sellerA })).body.version;
  const done = await publish(r.app, id, version);
  assert.equal(done.status, 200);
  assert.equal(done.body.status, 'published');
  const published = r.runtime.publisher.published.find((e) => e.type === 'listing-published');
  assert.deepEqual([published.data.seller_display_name, published.data.price_minor, published.data.photos.length], [`Seller ${SUB.sellerA}`, 2500, 1]);
  const price = await call(r.app, 'PATCH', `/v1/listings/${id}`, { who: WHO.sellerA, body: { listing_version: done.body.version, price_minor: 1999 } });
  assert.equal(price.body.price_minor, 1999);
  assert.deepEqual(r.runtime.publisher.published.filter((e) => e.type === 'listing-published').map((e) => e.data.price_minor), [2500, 1999]);
  assert.equal((await call(r.app, 'DELETE', `/v1/listings/${id}/publication`, { who: WHO.sellerA })).status, 204);
  assert.equal((await r.runtime.store.get('listings', id)).status, 'unpublished');
  assert.equal(types(r).includes('listing-unpublished'), true);
  assert.equal((await call(r.app, 'DELETE', `/v1/listings/${id}/publication`, { who: WHO.sellerA })).status, 204);
  assert.equal(types(r).filter((t) => t === 'listing-unpublished').length, 1);
  assert.equal((await call(r.app, 'DELETE', `/v1/listings/${id}/publication`, { who: WHO.sellerB })).status, 403);
});

test('TC-02-97 TC-04-135 Catalogue Service step 5: a removal needs a reason of at least 10 characters, hides the listing and publishes the removal event with the reason', async () => {
  const r = rig();
  const id = await completeListing(r);
  const short = await call(r.app, 'POST', `/v1/listings/${id}/removals`, { who: WHO.operator, body: { reason: '123456789' } });
  assert.equal(short.status, 400);
  assert.deepEqual(r.state.audits, []);
  const res = await call(r.app, 'POST', `/v1/listings/${id}/removals`, { who: WHO.operator, body: { reason: '1234567890' } });
  assert.equal(res.status, 201);
  assert.deepEqual([res.body.status, res.body.removal_reason], ['removed', '1234567890']);
  assert.deepEqual(r.state.audits, [{ action: 'listing_removed', subject_id: id, operator_id: 'cccccccc-cccc-4ccc-8ccc-ccccccccccc1', reason: '1234567890' }]);
  const event = r.runtime.publisher.published.find((e) => e.type === 'listing-removed');
  assert.deepEqual([event.data.reason, event.data.seller_id, event.data.operator_id], ['1234567890', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1', 'cccccccc-cccc-4ccc-8ccc-ccccccccccc1']);
  assert.equal((await call(r.app, 'POST', `/v1/listings/${id}/removals`, { who: WHO.operator, body: { reason: 'Second attempt at removal' } })).status, 409);
  assert.equal((await publish(r.app, id, res.body.version)).status, 409);
  assert.equal((await call(r.app, 'PATCH', `/v1/listings/${id}`, { who: WHO.sellerA, body: { listing_version: res.body.version, price_minor: 3 } })).status, 409);
  assert.equal((await call(r.app, 'POST', `/v1/listings/${MISSING}/removals`, { who: WHO.operator, body: { reason: 'Listing does not exist' } })).status, 404);
  r.state.auditDown = true;
  const other = await completeListing(r);
  const refused = await call(r.app, 'POST', `/v1/listings/${other}/removals`, { who: WHO.operator, body: { reason: 'Audit store is down now' } });
  assert.equal(refused.status, 503);
  assert.equal((await r.runtime.store.get('listings', other)).status, 'draft');
});

test('TC-02-98 TC-04-136 Catalogue Service step 6: an operator adds a category with a unique name and its extra fields so new listings can choose it', async () => {
  const r = rig();
  const first = await call(r.app, 'POST', '/v1/categories', { who: WHO.operator, body: { name: 'Gadgets', display_order: 2 } });
  assert.equal(first.status, 201);
  assert.deepEqual([first.body.name, first.body.display_order, first.body.extra_fields], ['Gadgets', 2, []]);
  assert.equal(first.headers.location, `/v1/categories/${first.body.category_id}`);
  const again = await call(r.app, 'POST', '/v1/categories', { who: WHO.operator, body: { name: ' gadgets ' } });
  assert.equal(again.status, 409);
  assert.equal(await r.runtime.store.count('categories', []), 1);
  await call(r.app, 'POST', '/v1/categories', { who: WHO.operator, body: { name: 'Books', display_order: 1 } });
  assert.deepEqual((await call(r.app, 'GET', '/v1/categories', { query: { page_size: '1' } })).body.items.map((c) => c.name), ['Books']);
  assert.equal((await call(r.app, 'POST', '/v1/categories', { who: WHO.operator, body: { name: 'Bad', extra_fields: [{ key: 'k', label: 'L', kind: 'date', required: true }] } })).status, 400);
  const create = r.runtime.store.create;
  r.runtime.store.create = async () => { throw new Error('store down'); };
  assert.equal((await call(r.app, 'POST', '/v1/categories', { who: WHO.operator, body: { name: 'Toys' } })).status, 500);
  r.runtime.store.create = create;
});

test('TC-02-99 TC-04-137 Catalogue Service failure handling: when an event cannot be published the change is kept and the event is retried until it is accepted', async () => {
  const r = rig();
  const id = await completeListing(r);
  const version = (await call(r.app, 'GET', `/v1/listings/${id}`, { who: WHO.sellerA })).body.version;
  r.runtime.publisher.failing = true;
  const res = await publish(r.app, id, version);
  assert.equal(res.status, 200);
  assert.equal((await r.runtime.store.get('listings', id)).status, 'published');
  assert.equal(r.runtime.publisher.published.filter((e) => e.type === 'listing-published').length, 0);
  assert.ok((await r.runtime.store.count('outbox', [])) >= 1);
  r.runtime.publisher.failing = false;
  assert.ok((await r.flush()) >= 1);
  assert.equal(r.runtime.publisher.published.filter((e) => e.type === 'listing-published').length, 1);
  const invalid = (await draft(r.app, { title: 'No price' })).body.listing_id;
  assert.equal((await publish(r.app, invalid, 1)).status, 409);
  assert.equal(r.runtime.publisher.published.filter((e) => e.type === 'listing-published').length, 1);
});

test('TC-04-90 Catalogue Service refuses a draft from a seller who is not approved and stores nothing', async () => {
  const r = rig();
  const pendingSeller = { 'x-apigateway-api-userinfo': Buffer.from(JSON.stringify({ sub: 'pending-seller', roles: ['customer'] })).toString('base64url') };
  const res = await draft(r.app, { title: 'Desk lamp' }, pendingSeller);
  assert.equal(res.status, 403);
  assert.equal(res.headers['content-type'], 'application/problem+json');
  assert.equal(await r.runtime.store.count('listings', []), 0);
});

test('TC-04-91 Catalogue Service lists the required fields still missing and keeps publication refused', async () => {
  const r = rig();
  const res = await draft(r.app, { title: 'Desk lamp', description: 'Bright', category_id: uid('k', 1) });
  assert.equal(res.body.status, 'draft');
  assert.ok(res.body.missing_fields.includes('price_minor'));
  assert.ok(res.body.missing_fields.includes('stock_quantity'));
  assert.equal((await publish(r.app, res.body.listing_id, 1)).status, 409);
  assert.equal((await r.runtime.store.get('listings', res.body.listing_id)).status, 'draft');
});

test('TC-04-95 Catalogue Service refuses a photo of a type that is not accepted and issues no link', async () => {
  const r = rig();
  const id = (await draft(r.app)).body.listing_id;
  const res = await photo(r.app, id, { content_type: 'image/gif' });
  assert.equal(res.status, 400);
  assert.deepEqual(problemFields(res), ['content_type']);
  assert.match(res.body.errors[0].message, /image\/jpeg, image\/png, image\/webp/);
  assert.equal(r.state.links.length, 0);
});

test('COV-CAT-1 a seller lists own listings by status and the operator lists any seller, page by page', async () => {
  const r = rig();
  const a = await completeListing(r);
  await draft(r.app, { title: 'Second' });
  await completeListing(r, WHO.sellerB);
  const mine = await call(r.app, 'GET', '/v1/listings', { who: WHO.sellerA });
  assert.equal(mine.body.items.length, 2);
  assert.ok(mine.body.items.every((l) => l.seller_id === 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1'));
  const paged = await call(r.app, 'GET', '/v1/listings', { who: WHO.sellerA, query: { page_size: '1' } });
  assert.ok(paged.body.next_page_token);
  const published = await call(r.app, 'GET', '/v1/listings', { who: WHO.sellerA, query: { status: 'published' } });
  assert.deepEqual(published.body.items, []);
  assert.equal((await call(r.app, 'GET', '/v1/listings', { who: WHO.sellerA, query: { seller_id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2' } })).status, 403);
  assert.equal((await call(r.app, 'GET', '/v1/listings', { who: WHO.sellerA, query: { seller_id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1' } })).body.items.length, 2);
  assert.equal((await call(r.app, 'GET', '/v1/listings', { who: WHO.operator })).body.items.length, 3);
  assert.deepEqual((await call(r.app, 'GET', '/v1/listings', { who: WHO.operator, query: { seller_id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2' } })).body.items.map((l) => l.seller_id), ['bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2']);
  assert.equal((await call(r.app, 'GET', '/v1/listings', { who: WHO.customerA })).status, 403);
  assert.ok(a);
});

test('COV-CAT-2 the internal snapshot returns a published listing for the Ordering Service only', async () => {
  const r = rig();
  const id = await completeListing(r);
  assert.equal((await call(r.app, 'GET', `/internal/v1/listings/${id}`, { headers: INTERNAL })).status, 404);
  await publish(r.app, id, (await r.runtime.store.get('listings', id)).version);
  const res = await call(r.app, 'GET', `/internal/v1/listings/${id}`, { headers: INTERNAL });
  assert.deepEqual(res.body, { listing_id: id, seller_id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1', seller_name: `Seller ${SUB.sellerA}`, title: 'Desk lamp', price_minor: 2500, currency: 'EUR' });
  assert.equal((await call(r.app, 'GET', `/internal/v1/listings/${MISSING}`, { headers: INTERNAL })).status, 404);
  assert.equal((await call(r.app, 'GET', `/internal/v1/listings/${id}`, { who: WHO.sellerA })).status, 401);
});

test('COV-CAT-GP a photo joins the listing only when its file has arrived; a failed upload leaves nothing once its link has run out (finding 14)', async () => {
  const r = rig();
  const id = (await draft(r.app)).body.listing_id;
  const stuck = await photo(r.app, id, { alt_text: 'never arrives' });
  r.state.notUploaded.add(`listings/${id}/${stuck.body.photo_id}`);
  const read = async () => (await call(r.app, 'GET', `/v1/listings/${id}`, { who: WHO.sellerA })).body;
  let view = await read();
  assert.deepEqual([view.photos, view.missing_fields.includes('photos')], [[], true]);
  const good = await photo(r.app, id, { alt_text: 'arrives' });
  view = await read();
  assert.deepEqual(view.photos.map((p) => p.alt_text), ['arrives']);
  assert.equal(view.photos[0].photo_id, good.body.photo_id);
  assert.equal(Object.keys((await r.runtime.store.get('listings', id)).photos[0]).includes('link_expires_at'), false);
  assert.deepEqual((await r.runtime.store.get('listings', id)).pending_photos.map((p) => p.alt_text), ['never arrives']);
  assert.equal((await read()).photos.length, 1);
  r.runtime.clock = () => new Date('2026-10-14T10:03:00.000Z');
  const later = createHandler(r.runtime, { signer: { uploadUrl: async () => ({ url: 'x', expires_at: 'x' }), exists: async (path) => !r.state.notUploaded.has(path) } });
  const afterExpiry = (await call(later.app, 'GET', `/v1/listings/${id}`, { who: WHO.sellerA })).body;
  assert.deepEqual(afterExpiry.photos.map((p) => p.alt_text), ['arrives']);
  assert.deepEqual((await r.runtime.store.get('listings', id)).pending_photos, []);
});

test('COV-CAT-GQ waiting photos count towards the limit of 8, and a listing with only a missing file cannot be published', async () => {
  const r = rig();
  const created = await draft(r.app, { title: 'Desk lamp', description: 'A bright lamp', category_id: uid('k', 1), price_minor: 2500, stock_quantity: 4 });
  const id = created.body.listing_id;
  const first = await photo(r.app, id);
  r.state.notUploaded.add(`listings/${id}/${first.body.photo_id}`);
  for (let i = 1; i < 8; i += 1) assert.equal((await photo(r.app, id)).status, 201);
  const ninth = await photo(r.app, id);
  assert.equal(ninth.status, 409);
  const only = await draft(r.app, { title: 'Chair', description: 'A chair', category_id: uid('k', 1), price_minor: 900, stock_quantity: 1 });
  const lone = await photo(r.app, only.body.listing_id);
  r.state.notUploaded.add(`listings/${only.body.listing_id}/${lone.body.photo_id}`);
  const refused = await call(r.app, 'PUT', `/v1/listings/${only.body.listing_id}/publication`, { who: WHO.sellerA, body: { listing_version: 1 } });
  assert.equal(refused.status, 409);
  assert.deepEqual(problemFields(refused), ['photos']);
});

test('COV-CAT-3 the cloud ports: signed link, account directory and audit', async () => {
  const requested = [];
  const bucket = { file: (path) => ({ getSignedUrl: async (options) => { requested.push([path, options]); return ['https://storage.example.test/signed']; }, exists: async () => [path.endsWith('/there')] }) };
  const signer = createStorageSigner({ bucket, clock: () => NOW });
  const link = await signer.uploadUrl({ objectPath: 'listings/l1/p1', contentType: 'image/png', maxBytes: 5242880, expiresInSeconds: 120 });
  assert.deepEqual(link, { url: 'https://storage.example.test/signed', expires_at: '2026-10-14T10:02:00.000Z' });
  assert.deepEqual(requested[0], ['listings/l1/p1', { version: 'v4', action: 'write', expires: new Date('2026-10-14T10:02:00.000Z'), contentType: 'image/png', extensionHeaders: { 'x-goog-content-length-range': '0,5242880' } }]);
  assert.equal(await signer.exists('listings/l1/there'), true);
  assert.equal(await signer.exists('listings/l1/missing'), false);
  assert.deepEqual(await createDirectoryPort({ call: async (m, p) => [m, p] }).contactOf('a/b'), ['GET', '/internal/v1/accounts/a%2Fb/contact']);
  assert.deepEqual(await createAuditPort({ call: async (m, p, b) => [m, p, b] }).record({ x: 1 }), ['POST', '/internal/v1/audit-entries', { x: 1 }]);
});

test('COV-CAT-4 the handler builds the audit and directory ports and the storage signer from the environment', async () => {
  const calls = [];
  const runtime = memoryRuntime({ env: { ...ENV, IMAGE_BUCKET_NAME: 'bucket-1', AUDIT_SERVICE_URL: 'http://audit', ACCOUNT_SERVICE_URL: 'http://account' }, clientFor: (url) => ({ call: async (m, p) => { calls.push([url, p]); return { display_name: 'S', email: 'e' }; } }) });
  class Storage { bucket(name) { calls.push(['bucket', name]); return { file: () => ({ getSignedUrl: async () => ['https://signed.example.test'] }) }; } }
  const ports = await buildPorts(runtime, async () => ({ Storage }));
  const handler = createHandler(runtime, ports);
  const id = (await draft(handler.app)).body.listing_id;
  assert.equal((await photo(handler.app, id)).status, 201);
  await call(handler.app, 'POST', `/v1/listings/${id}/removals`, { who: WHO.operator, body: { reason: 'Prohibited item listed' } });
  assert.deepEqual(calls.filter((c) => c[0] === 'http://audit').map((c) => c[1]), ['/internal/v1/audit-entries']);
  assert.deepEqual(calls[0], ['bucket', 'bucket-1']);
  assert.equal(await handler.flush(), 0);
  const withAccount = createHandler(memoryRuntime({ env: { ...ENV, ACCOUNT_SERVICE_URL: 'http://account' }, audit: { record: async () => {} }, clientFor: (url) => ({ call: async () => ({ display_name: url }) }) }), { signer: {} });
  const complete = await withAccount.app.handle({ method: 'GET', path: '/v1/categories', query: {}, headers: {} });
  assert.equal(complete.status, 200);
});

test('COV-CAT-5 the published event carries the category name when the category exists', async () => {
  const r = rig();
  const category = (await call(r.app, 'POST', '/v1/categories', { who: WHO.operator, body: { name: 'Lamps' } })).body;
  const created = (await draft(r.app, { title: 'Desk lamp', description: 'Bright', category_id: category.category_id, price_minor: 1000, stock_quantity: 2 })).body;
  await photo(r.app, created.listing_id);
  assert.equal((await publish(r.app, created.listing_id, 1)).status, 200);
  assert.equal(r.runtime.publisher.published.find((e) => e.type === 'listing-published').data.category_name, 'Lamps');
});
