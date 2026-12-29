import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp, parseOrigins } from '../../../src/kernel/app.mjs';
import { createMemoryStore } from '../../../src/kernel/memory-store.mjs';
import { createFirestoreStore } from '../../../src/kernel/firestore-store.mjs';
import { createMemoryPublisher, createPublisher, decodeEvent } from '../../../src/kernel/events.mjs';
import { createClient, metadataTokenSource } from '../../../src/kernel/client.mjs';
import { createRuntime, eventFunction, httpFunction, importModule } from '../../../src/kernel/runtime.mjs';
import { createLogger } from '../../../src/kernel/log.mjs';
import { USERINFO_HEADER } from '../../../src/kernel/claims.mjs';
import { ApiError, conflict } from '../../../src/kernel/errors.mjs';

const claims = (sub, roles) => ({ [USERINFO_HEADER]: Buffer.from(JSON.stringify({ sub, roles })).toString('base64url') });
const jwt = (email) => `Bearer h.${Buffer.from(JSON.stringify({ email })).toString('base64url')}.s`;
const fixed = () => new Date('2026-10-14T10:00:00Z');
let counter = 0;
const ids = (prefix) => `${prefix}_${(counter += 1)}`;

function build(extraRoutes, allowedOrigins) {
  const store = createMemoryStore();
  const lines = [];
  let created = 0;
  const routes = [
    { op: 'listThings', method: 'GET', path: '/v1/things', public: true, query: { page_size: { type: 'integer', min: 1, max: 5, default: 2 } }, handler: async ({ query, caller }) => ({ status: 200, body: { size: query.page_size, anonymous: caller === null } }) },
    { op: 'numThing', method: 'GET', path: '/v1/numbers/{n}', public: true, params: { n: { type: 'integer', required: true, min: 1 } }, handler: async ({ params }) => ({ status: 200, body: { n: params.n } }) },
    { op: 'getThing', method: 'GET', path: '/v1/things/{thing_id}', roles: ['seller'], params: { thing_id: { type: 'string', required: true } }, handler: async ({ params, caller }) => ({ status: 200, body: { id: params.thing_id, by: caller.id }, headers: { etag: 'e1' } }) },
    { op: 'createThing', method: 'POST', path: '/v1/things', roles: ['seller'], idempotent: true, body: { name: { type: 'string', required: true, max: 5 } }, handler: async ({ body }) => { created += 1; return { status: 201, body: { name: body.name, n: created } }; } },
    { op: 'signUp', method: 'POST', path: '/v1/sign-ups', public: true, idempotent: true, body: { name: { type: 'string', required: true } }, handler: async ({ body }) => { created += 1; return { status: 201, body: { name: body.name, n: created } }; } },
    { op: 'failThing', method: 'POST', path: '/v1/fail', roles: ['seller'], idempotent: true, body: {}, handler: async () => { throw conflict('nope'); } },
    { op: 'crashThing', method: 'GET', path: '/v1/crash', roles: ['seller'], handler: async () => { throw new Error('secret stack detail'); } },
    { op: 'removeThing', method: 'DELETE', path: '/v1/things/{thing_id}', roles: ['seller'], handler: async () => undefined },
    { op: 'internalThing', method: 'POST', path: '/internal/v1/things', internal: true, body: {}, handler: async ({ caller }) => ({ status: 200, body: { caller: caller.id } }) },
    ...(extraRoutes || []),
  ];
  const app = createApp({ routes, store, log: createLogger('svc', (l) => lines.push(JSON.parse(l))), clock: fixed, makeId: ids, internalCallers: ['orders@x'], allowedOrigins });
  return { app, store, lines };
}
const call = (app, method, path, over) => app.handle({ method, path, query: {}, headers: {}, rawBody: undefined, ...over });

test('COV-KAP-1 kernel app routes, validates and answers errors as problem+json', async () => {
  const { app, lines } = build();
  const ok = await call(app, 'GET', '/v1/things');
  assert.equal(ok.status, 200);
  assert.deepEqual(ok.body, { size: 2, anonymous: true });
  assert.equal(ok.headers['content-type'], 'application/json');
  assert.match(ok.headers['x-request-id'], /^req_/);
  assert.equal((await call(app, 'GET', '/v1/things', { query: { page_size: '4' } })).body.size, 4);
  assert.equal((await call(app, 'GET', '/v1/things', { query: { page_size: '9' } })).status, 400);
  const found = await call(app, 'GET', '/v1/things/a%20b', { headers: claims('u1', ['seller']) });
  assert.deepEqual(found.body, { id: 'a b', by: 'u1' });
  assert.equal(found.headers.etag, 'e1');
  assert.deepEqual((await call(app, 'GET', '/v1/numbers/42')).body, { n: 42 });
  assert.equal((await call(app, 'GET', '/v1/numbers/zero')).status, 400);
  assert.equal((await call(app, 'GET', '/v1/missing')).status, 404);
  assert.equal((await call(app, 'PUT', '/v1/things')).status, 404);
  const noToken = await call(app, 'GET', '/v1/things/x');
  assert.equal(noToken.status, 401);
  assert.equal(noToken.headers['content-type'], 'application/problem+json');
  assert.equal((await call(app, 'GET', '/v1/things/x', { headers: claims('u1', ['customer']) })).status, 403);
  assert.equal((await call(app, 'DELETE', '/v1/things/x', { headers: claims('u1', ['seller']) })).status, 204);
  assert.equal((await call(app, 'DELETE', '/v1/things/x', { headers: claims('u1', ['seller']) })).body, undefined);
  const bad = await call(app, 'POST', '/v1/things', { headers: claims('u1', ['seller']), rawBody: '{"name":"toolong"}' });
  assert.equal(bad.status, 400);
  assert.deepEqual(bad.body.errors, [{ field: 'name', message: 'must have at most 5 characters' }]);
  assert.equal((await call(app, 'POST', '/v1/things', { headers: claims('u1', ['seller']), rawBody: '{oops' })).status, 400);
  assert.equal((await call(app, 'POST', '/v1/things', { headers: claims('u1', ['seller']) })).status, 400);
  const card = await call(app, 'POST', '/v1/things', { headers: claims('u1', ['seller']), rawBody: '{"name":"4111111111111111"}' });
  assert.equal(card.status, 400);
  assert.deepEqual(card.body.errors, [{ field: 'body', message: 'must not contain a card number' }]);
  const crash = await call(app, 'GET', '/v1/crash', { headers: claims('u1', ['seller']) });
  assert.equal(crash.status, 500);
  assert.equal(JSON.stringify(crash.body).includes('secret stack detail'), false);
  assert.equal(lines.some((l) => l.severity === 'ERROR' && l.operation === 'crashThing'), true);
  assert.equal(lines.some((l) => l.operation === 'unknown' && l.status === 404), true);
});

test('COV-KAP-1b D-01 CORS: an allowed browser origin gets its preflight answered and its responses marked; any other origin gets no CORS header', async () => {
  const { app } = build(undefined, ' https://shop.example.test, https://console.example.test ');
  const preflight = await call(app, 'OPTIONS', '/v1/things', { headers: { origin: 'https://shop.example.test', 'access-control-request-method': 'POST' } });
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers['access-control-allow-origin'], 'https://shop.example.test');
  assert.match(preflight.headers['access-control-allow-headers'], /Authorization/);
  assert.match(preflight.headers['access-control-allow-headers'], /Idempotency-Key/);
  assert.match(preflight.headers['access-control-allow-methods'], /DELETE/);
  assert.equal(preflight.headers.vary, 'Origin');
  const real = await call(app, 'GET', '/v1/things', { headers: { origin: 'https://console.example.test' } });
  assert.equal(real.status, 200);
  assert.equal(real.headers['access-control-allow-origin'], 'https://console.example.test');
  assert.match(real.headers['access-control-expose-headers'], /X-Request-Id/);
  const failed = await call(app, 'GET', '/v1/things/x', { headers: { origin: 'https://shop.example.test' } });
  assert.equal(failed.status, 401);
  assert.equal(failed.headers['access-control-allow-origin'], 'https://shop.example.test');
  const stranger = await call(app, 'OPTIONS', '/v1/things', { headers: { origin: 'https://evil.example.test', 'access-control-request-method': 'POST' } });
  assert.equal(stranger.status, 204);
  assert.deepEqual(stranger.headers, {});
  assert.equal((await call(app, 'GET', '/v1/things', { headers: { origin: 'https://evil.example.test' } })).headers['access-control-allow-origin'], undefined);
  const plain = await call(app, 'OPTIONS', '/v1/things', { headers: { origin: 'https://shop.example.test' } });
  assert.equal(plain.headers['access-control-allow-methods'], undefined);
});

test('COV-KAP-1c D-01 CORS: with no allowed origins configured no browser origin is allowed', async () => {
  const { app } = build();
  assert.equal((await call(app, 'GET', '/v1/things', { headers: { origin: 'https://shop.example.test' } })).headers['access-control-allow-origin'], undefined);
  assert.equal(parseOrigins(undefined).size, 0);
  assert.equal(parseOrigins('a, ,b').size, 2);
});

test('COV-KAP-2 kernel app: internal routes accept only the named service accounts', async () => {
  const { app } = build();
  assert.equal((await call(app, 'POST', '/internal/v1/things')).status, 401);
  assert.equal((await call(app, 'POST', '/internal/v1/things', { headers: { authorization: jwt('other@x') } })).status, 401);
  const ok = await call(app, 'POST', '/internal/v1/things', { headers: { authorization: jwt('orders@x') } });
  assert.deepEqual(ok.body, { caller: 'orders@x' });
});

test('COV-KAP-3 kernel app: a retried create with the same Idempotency-Key creates nothing twice', async () => {
  const { app, store } = build();
  const headers = { ...claims('u1', ['seller']), 'idempotency-key': 'k1' };
  const first = await call(app, 'POST', '/v1/things', { headers, rawBody: '{"name":"a"}' });
  const second = await call(app, 'POST', '/v1/things', { headers, rawBody: '{"name":"a"}' });
  assert.equal(first.body.n, 1);
  assert.equal(second.body.n, 1);
  assert.equal(second.headers['idempotent-replay'], 'true');
  const other = await call(app, 'POST', '/v1/things', { headers: { ...headers, 'idempotency-key': 'k2' }, rawBody: '{"name":"a"}' });
  assert.equal(other.body.n, 2);
  const noKey = await call(app, 'POST', '/v1/things', { headers: claims('u1', ['seller']), rawBody: '{"name":"a"}' });
  assert.equal(noKey.body.n, 3);
  const stored = await store.get('idempotency', 'createThing:u1:k1');
  assert.equal(stored.expires_at, '2026-10-15T10:00:00.000Z');
  const anonymous = { 'idempotency-key': 'k9' };
  const signUp1 = await call(app, 'POST', '/v1/sign-ups', { headers: anonymous, rawBody: '{"name":"a"}' });
  const signUp2 = await call(app, 'POST', '/v1/sign-ups', { headers: anonymous, rawBody: '{"name":"a"}' });
  assert.equal(signUp2.body.n, signUp1.body.n);
  assert.notEqual(await store.get('idempotency', 'signUp:anonymous:k9'), null);
  const failed = await call(app, 'POST', '/v1/fail', { headers, rawBody: '{}' });
  assert.equal(failed.status, 409);
  assert.equal(await store.get('idempotency', 'failThing:u1:k1'), null);
});

function fakeFirestore() {
  const docs = new Map();
  const calls = [];
  const snap = (data) => ({ exists: data !== undefined, data: () => data });
  const docRef = (col, id) => ({
    get: async () => snap(docs.get(`${col}/${id}`)),
    create: async (doc) => { if (docs.has(`${col}/${id}`)) { const e = new Error('exists'); e.code = 6; throw e; } docs.set(`${col}/${id}`, doc); },
    set: async (doc) => { docs.set(`${col}/${id}`, doc); },
    delete: async () => { docs.delete(`${col}/${id}`); },
    key: `${col}/${id}`,
  });
  const queryOf = (col, state) => ({
    where: (f, op, v) => queryOf(col, { ...state, where: [...state.where, [f, op, v]] }),
    orderBy: (f, d) => queryOf(col, { ...state, order: [...state.order, [f, d]] }),
    offset: (n) => queryOf(col, { ...state, offset: n }),
    limit: (n) => queryOf(col, { ...state, limit: n }),
    get: async () => { calls.push(state); return { docs: [...docs.entries()].filter(([k]) => k.startsWith(`${col}/`)).map(([, v]) => ({ data: () => v })) }; },
    count: () => ({ get: async () => ({ data: () => ({ count: 7 }) }) }),
  });
  return {
    calls,
    docs,
    collection: (col) => ({ doc: (id) => docRef(col, id), ...queryOf(col, { where: [], order: [] }) }),
    // Like Firestore: a read after a write in one transaction is refused.
    runTransaction: async (fn) => {
      let wrote = false;
      return fn({
        get: (ref) => { if (wrote) throw new Error('Firestore transactions require all reads to be executed before all writes.'); return ref.get(); },
        create: (ref, doc) => { wrote = true; return ref.create(doc); },
        set: (ref, doc) => { wrote = true; return ref.set(doc); },
        delete: (ref) => { wrote = true; return ref.delete(); },
      });
    },
  };
}

test('COV-KAP-4 kernel firestore adapter maps the store interface to the Firestore client', async () => {
  const db = fakeFirestore();
  const store = createFirestoreStore(db);
  assert.equal(await store.get('c', 'a'), null);
  await store.create('c', 'a', { id: 'a', n: 1 });
  await assert.rejects(store.create('c', 'a', { id: 'a' }), (e) => e.constructor.name === 'AlreadyExists');
  await store.set('c', 'b', { id: 'b' });
  assert.deepEqual(await store.get('c', 'a'), { id: 'a', n: 1 });
  const listed = await store.list('c', { where: [['n', '==', 1]], orderBy: [['n', 'desc']], limit: 5, offset: 2 });
  assert.equal(listed.length, 2);
  assert.deepEqual(db.calls[0], { where: [['n', '==', 1]], order: [['n', 'desc']], offset: 2, limit: 5 });
  await store.list('c', { where: [], orderBy: [] });
  assert.deepEqual(db.calls[1], { where: [], order: [] });
  assert.equal(await store.count('c', [['n', '==', 1]]), 7);
  await store.delete('c', 'b');
  assert.equal(db.docs.has('c/b'), false);
  const got = await store.transaction(async (tx) => {
    const a = await tx.get('c', 'a');
    const missing = await tx.get('c', 'zzz');
    tx.set('c', 'a', { ...a, n: 2 });
    tx.create('c', 'n', { id: 'n' });
    tx.delete('c', 'n');
    return missing;
  });
  assert.equal(got, null);
  assert.equal(db.docs.get('c/a').n, 2);
  const lateRead = await store.transaction(async (tx) => {
    tx.set('c', 'a', { id: 'a', n: 3 });
    const after = await tx.get('c', 'a');
    return after.n;
  });
  assert.equal(lateRead, 2);
  assert.equal(db.docs.get('c/a').n, 3);
  const aborted = { runTransaction: async () => { const e = new Error('contention'); e.code = 10; throw e; } };
  await assert.rejects(createFirestoreStore(aborted).transaction(async () => {}), (e) => e.constructor.name === 'TxConflict');
  const broken = { runTransaction: async () => { throw new Error('other'); } };
  await assert.rejects(createFirestoreStore(broken).transaction(async () => {}), /other/);
});

test('COV-KAP-5 kernel events: publish, record, fail and decode', async () => {
  const sent = [];
  const pubsub = { topic: (name) => ({ publishMessage: async (m) => sent.push([name, m]) }) };
  const publisher = createPublisher({ pubsub, prefix: 'mkt-', clock: fixed, makeId: ids });
  const event = await publisher.publish('listing-published', { listing_id: 'l1' });
  assert.equal(sent[0][0], 'mkt-listing-published');
  assert.deepEqual(sent[0][1].json.data, { listing_id: 'l1' });
  assert.equal(event.occurred_at, '2026-10-14T10:00:00.000Z');
  const broken = createPublisher({ pubsub: { topic: () => ({ publishMessage: async () => { throw new Error('down'); } }) }, prefix: '', clock: fixed, makeId: ids });
  await assert.rejects(broken.publish('x', {}), (e) => e.status === 503);
  const memory = createMemoryPublisher({ clock: fixed, makeId: ids });
  await memory.publish('a', { n: 1 });
  assert.equal(memory.published.length, 1);
  memory.failing = true;
  await assert.rejects(memory.publish('a', {}), (e) => e.status === 503);
  assert.equal(memory.published.length, 1);
  const message = { data: { message: { data: Buffer.from(JSON.stringify(event)).toString('base64') } } };
  assert.deepEqual(decodeEvent(message), event);
});

test('COV-KAP-6 kernel client: calls another service with an identity token and maps its refusals', async () => {
  const seen = [];
  const reply = (status, body) => async (url, init) => { seen.push([url, init]); return { status, ok: status < 400, text: async () => (body === undefined ? '' : JSON.stringify(body)) }; };
  const tokens = async (audience) => `token-for-${audience}`;
  const okClient = createClient({ baseUrl: 'http://inventory', fetchImpl: reply(200, { fine: true }), tokenSource: tokens });
  assert.deepEqual(await okClient.call('POST', '/internal/v1/x', { a: 1 }), { fine: true });
  assert.equal(seen[0][1].headers.authorization, 'Bearer token-for-http://inventory');
  assert.equal(seen[0][1].body, '{"a":1}');
  assert.deepEqual(await createClient({ baseUrl: 'http://i', fetchImpl: reply(204), tokenSource: tokens }).call('GET', '/y'), {});
  assert.equal(seen[1][1].body, undefined);
  const refused = createClient({ baseUrl: 'http://i', fetchImpl: reply(409, { title: 'No stock', detail: 'd', max_available_quantity: 1 }), tokenSource: tokens });
  await assert.rejects(refused.call('POST', '/z', {}), (e) => e instanceof ApiError && e.status === 409 && e.extra.max_available_quantity === 1);
  await assert.rejects(createClient({ baseUrl: 'http://i', fetchImpl: reply(500, {}), tokenSource: tokens }).call('GET', '/z'), (e) => e.status === 503);
  await assert.rejects(createClient({ baseUrl: 'http://i', fetchImpl: async () => { throw new Error('refused'); }, tokenSource: tokens }).call('GET', '/z'), (e) => e.status === 503);
  const source = metadataTokenSource(async (url, init) => ({ ok: true, text: async () => `id-token ${url} ${init.headers['Metadata-Flavor']}` }));
  assert.match(await source('http://a b'), /audience=http%3A%2F%2Fa%20b Google$/);
  await assert.rejects(metadataTokenSource(async () => ({ ok: false }))('x'), (e) => e.status === 503);
});

test('COV-KAP-7 kernel runtime wires Firestore and Pub/Sub from the environment and adapts HTTP and CloudEvent functions', async () => {
  const made = [];
  class Firestore { constructor(o) { made.push(['firestore', o]); } }
  class PubSub { constructor(o) { made.push(['pubsub', o]); } }
  const importer = async (name) => (name === '@google-cloud/firestore' ? { Firestore } : { PubSub });
  const env = { GCP_PROJECT_ID: 'p', FIRESTORE_DATABASE_ID: 'db1', EVENT_TOPIC_PREFIX: 'mkt-', SERVICE_NAME: 'svc', INTERNAL_CALLER_EMAILS: 'a@x,b@x' };
  const lines = [];
  const runtime = await createRuntime({ env, importer, fetchImpl: async () => ({}), sink: (l) => lines.push(l) });
  assert.deepEqual(made, [['firestore', { projectId: 'p', databaseId: 'db1' }], ['pubsub', { projectId: 'p' }]]);
  assert.deepEqual(runtime.internalCallers, ['a@x', 'b@x']);
  assert.equal(typeof runtime.store.get, 'function');
  assert.equal(typeof runtime.publisher.publish, 'function');
  assert.equal(typeof runtime.clientFor('http://x').call, 'function');
  assert.equal(runtime.env, env);
  assert.equal(typeof runtime.fetchImpl, 'function');
  runtime.log.info('started', {});
  assert.equal(JSON.parse(lines[0]).service, 'svc');
  assert.equal(await (await importModule('node:path')).sep.length, 1);

  let builds = 0;
  const fn = httpFunction(async () => { builds += 1; return { handle: async (r) => (r.method === 'GET' ? { status: 200, headers: { a: 'b' }, body: { echoed: r.rawBody } } : { status: 204, headers: {} }) }; });
  const sent = [];
  const res = { status(s) { sent.push(['status', s]); return this; }, set(h) { sent.push(['set', h]); return this; }, send(b) { sent.push(['send', b]); }, end() { sent.push(['end']); } };
  await fn({ method: 'GET', path: '/x', query: {}, headers: {}, rawBody: Buffer.from('hi') }, res);
  await fn({ method: 'POST', path: '/x', query: {}, headers: {} }, res);
  assert.equal(builds, 1);
  assert.deepEqual(sent.filter((s) => s[0] === 'send'), [['send', '{"echoed":"hi"}']]);
  assert.deepEqual(sent.filter((s) => s[0] === 'end'), [['end']]);

  const got = [];
  const consume = eventFunction(async () => (event) => { got.push(event); });
  const push = (event) => ({ rawBody: Buffer.from(JSON.stringify({ message: { data: Buffer.from(JSON.stringify(event)).toString('base64') }, subscription: 's' })) });
  const answers = [];
  const answer = { status(s) { answers.push(s); return this; }, end() { answers.push('end'); } };
  await consume(push({ type: 't' }), answer);
  await consume(push({ type: 'u' }), answer);
  assert.deepEqual(answers, [204, 'end', 204, 'end']);
  assert.deepEqual(got, [{ type: 't' }, { type: 'u' }]);
});
