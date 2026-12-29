import test from 'node:test';
import assert from 'node:assert/strict';
import { ApiError, badRequest, conflict, forbidden, notFound, toProblem, unauthorized, unavailable } from '../../../src/kernel/errors.mjs';
import { addDays, addMonths, newId, retry, sleep, systemClock, uuidFrom } from '../../../src/kernel/util.mjs';
import { hasRole, internalCaller, parseCaller, parseList, USERINFO_HEADER } from '../../../src/kernel/claims.mjs';
import { validate } from '../../../src/kernel/validate.mjs';
import { decodeToken, encodeToken, listPage, pageBody, slicePage, PAGE_QUERY } from '../../../src/kernel/page.mjs';
import { createMemoryStore } from '../../../src/kernel/memory-store.mjs';
import { createLogger } from '../../../src/kernel/log.mjs';

const userinfo = (claims) => ({ [USERINFO_HEADER]: Buffer.from(JSON.stringify(claims)).toString('base64url') });
const jwt = (payload) => `Bearer h.${Buffer.from(JSON.stringify(payload)).toString('base64url')}.s`;

test('COV-KCO-1 kernel errors become problem+json without internal detail', () => {
  const p = toProblem(conflict('state', { max_available_quantity: 2 }));
  assert.equal(p.status, 409);
  assert.equal(p.headers['content-type'], 'application/problem+json');
  assert.deepEqual(p.body, { type: 'about:blank', title: 'The request conflicts with the current state of the resource', status: 409, detail: 'state', max_available_quantity: 2 });
  assert.equal(badRequest('x', []).status, 400);
  assert.equal(unauthorized().status, 401);
  assert.equal(forbidden().status, 403);
  assert.equal(notFound().status, 404);
  assert.equal(unavailable('x').status, 503);
  assert.ok(new ApiError(500, 't', {}) instanceof Error);
});

test('COV-KCO-2 kernel util: ids, clock, dates and retry', async () => {
  const UUID_FORM = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
  assert.match(newId('ord'), UUID_FORM);
  assert.notEqual(newId('ord'), newId('ord'));
  assert.match(uuidFrom('payment:cart-1'), UUID_FORM);
  assert.equal(uuidFrom('payment:cart-1'), uuidFrom('payment:cart-1'));
  assert.notEqual(uuidFrom('payment:cart-1'), uuidFrom('payment:cart-2'));
  assert.ok(systemClock() instanceof Date);
  await sleep(1);
  assert.equal(addMonths(new Date('2026-01-31T00:00:00Z'), 12).toISOString(), '2027-01-31T00:00:00.000Z');
  assert.equal(addDays(new Date('2026-01-01T00:00:00Z'), 30).toISOString(), '2026-01-31T00:00:00.000Z');
  const delays = [];
  let calls = 0;
  const value = await retry(async (n) => { calls += 1; if (n < 3) throw new Error('again'); return 'ok'; }, { attempts: 3, delayMs: 5, sleeper: async (ms) => delays.push(ms), retryable: () => true });
  assert.equal(value, 'ok');
  assert.equal(calls, 3);
  assert.deepEqual(delays, [5, 10]);
  await assert.rejects(retry(async () => { throw new Error('always'); }, { attempts: 2, delayMs: 1, sleeper: async () => {}, retryable: () => true }), /always/);
  await assert.rejects(retry(async () => { throw new Error('fatal'); }, { attempts: 3, delayMs: 1, sleeper: async () => assert.fail('no sleep'), retryable: () => false }), /fatal/);
});

test('COV-KCO-3 kernel claims: gateway claims, roles and internal callers', () => {
  assert.equal(parseCaller({}), null);
  assert.equal(parseCaller({ [USERINFO_HEADER]: 'not-json' }), null);
  assert.equal(parseCaller(userinfo({ sub: 1, roles: [] })), null);
  assert.equal(parseCaller(userinfo({ sub: 'a' })), null);
  assert.equal(parseCaller({ [USERINFO_HEADER]: Buffer.from('null').toString('base64url') }), null);
  const caller = parseCaller(userinfo({ sub: 'u1', roles: ['seller', 7] }));
  assert.deepEqual(caller, { id: 'u1', roles: ['seller'] });
  assert.equal(hasRole(caller, ['operator', 'seller']), true);
  assert.equal(hasRole(caller, ['operator']), false);
  assert.equal(internalCaller({}, ['a@x']), null);
  assert.equal(internalCaller({ authorization: 'Basic x' }, ['a@x']), null);
  assert.equal(internalCaller({ authorization: 'Bearer one.two' }, ['a@x']), null);
  assert.equal(internalCaller({ authorization: 'Bearer h.%%%.s' }, ['a@x']), null);
  assert.equal(internalCaller({ authorization: 'Bearer h.bnVsbA.s' }, ['a@x']), null);
  assert.equal(internalCaller({ authorization: jwt({ email: 'b@x' }) }, ['a@x']), null);
  assert.equal(internalCaller({ authorization: jwt({}) }, ['a@x']), null);
  assert.deepEqual(internalCaller({ authorization: jwt({ email: 'a@x' }) }, ['a@x']), { id: 'a@x', roles: ['service'] });
  assert.deepEqual(parseList('a, b ,,c'), ['a', 'b', 'c']);
  assert.deepEqual(parseList(undefined), []);
});

test('COV-KCO-4 kernel validate: strings, numbers, booleans, arrays, objects, defaults and coercion', () => {
  const specs = {
    name: { type: 'string', required: true, min: 2, max: 5, pattern: /^[a-z]+$/ },
    mail: { type: 'string', format: 'email' },
    ref: { type: 'string', format: 'uuid' },
    kind: { type: 'string', enum: ['a', 'b'] },
    qty: { type: 'integer', min: 1, max: 9, default: 3 },
    rate: { type: 'number', min: 0, max: 10 },
    ok: { type: 'boolean', enum: [true] },
    tags: { type: 'array', max: 2, items: { type: 'string' } },
    addr: { type: 'object', fields: { city: { type: 'string', required: true }, zip: { type: 'integer' } } },
  };
  const good = validate({ name: 'abc', mail: 'a@b.co', kind: 'a', qty: 4, rate: 2.5, ok: true, tags: ['x'], addr: { city: 'C', zip: 5 } }, specs, { coerce: false });
  assert.deepEqual(good.errors, []);
  assert.equal(good.value.qty, 4);
  const defaults = validate({ name: 'abc' }, specs, { coerce: false });
  assert.equal(defaults.value.qty, 3);
  assert.equal(validate({ name: 'abc', qty: '' }, specs, { coerce: false }).value.qty, 3);
  const bad = validate({ name: 'A', mail: 'x', kind: 'z', qty: 1.5, rate: -1, ok: false, tags: ['a', 'b', 'c'], addr: { zip: 'z' } }, specs, { coerce: false }).errors.map((e) => e.field);
  assert.deepEqual(bad.sort(), ['addr.city', 'addr.zip', 'kind', 'mail', 'name', 'name', 'ok', 'qty', 'rate', 'tags'].sort());
  assert.deepEqual(validate({ name: 'abc', rate: 11 }, specs, { coerce: false }).errors, [{ field: 'rate', message: 'must be at most 10' }]);
  assert.deepEqual(validate({ name: 'abc', ref: '3f2b8c1e-5d4a-4b7e-9c10-0a1b2c3d4e5f' }, specs, { coerce: false }).errors, []);
  assert.deepEqual(validate({ name: 'abc', ref: 'acc_3f2b8c1e-5d4a-4b7e-9c10-0a1b2c3d4e5f' }, specs, { coerce: false }).errors, [{ field: 'ref', message: 'must be a UUID' }]);
  assert.deepEqual(validate({ name: 'abc', ref: 'o1' }, specs, { coerce: false }).errors, [{ field: 'ref', message: 'must be a UUID' }]);
  const wrongTypes = validate({ name: 5, qty: 'x', rate: Infinity, ok: 'yes', tags: 'no', addr: [] }, specs, { coerce: false }).errors.map((e) => e.message);
  assert.deepEqual(wrongTypes, ['must be a string', 'must be a whole number', 'must be a number', 'must be true or false', 'must be a list', 'must be an object']);
  assert.deepEqual(validate({ name: 'abc', tags: [5] }, specs, { coerce: false }).errors, [{ field: 'tags[0]', message: 'must be a string' }]);
  assert.deepEqual(validate({}, specs, { coerce: false }).errors, [{ field: 'name', message: 'is required' }]);
  assert.deepEqual(validate({ name: 'abc', addr: null }, specs, { coerce: false }).errors, [{ field: 'addr', message: 'must be an object' }]);
  const coerced = validate({ name: 'abc', qty: '7', rate: '1.5', ok: 'true' }, specs, { coerce: true });
  assert.deepEqual(coerced.errors, []);
  assert.deepEqual([coerced.value.qty, coerced.value.rate, coerced.value.ok], [7, 1.5, true]);
  assert.equal(validate({ name: 'abc', ok: 'false' }, specs, { coerce: true }).errors[0].field, 'ok');
  assert.equal(validate({ name: 'abc', qty: 'seven' }, specs, { coerce: true }).errors[0].field, 'qty');
  assert.equal(validate({ name: 'abc', qty: ' ' }, specs, { coerce: true }).errors[0].field, 'qty');
  const plain = validate({ name: 'abc', mail: 'a@b.co' }, specs, { coerce: true });
  assert.equal(plain.value.mail, 'a@b.co');
});

test('COV-KCO-5 kernel page: tokens, store pages and array pages', async () => {
  assert.equal(decodeToken(undefined), 0);
  assert.equal(decodeToken(encodeToken(40)), 40);
  for (const token of ['%%%', Buffer.from('{"o":-1}').toString('base64url'), Buffer.from('{"o":1.5}').toString('base64url')]) {
    assert.throws(() => decodeToken(token), (e) => e.status === 400 && e.extra.errors[0].field === 'page_token');
  }
  const store = createMemoryStore();
  for (let i = 1; i <= 5; i += 1) await store.set('items', `i${i}`, { id: `i${i}`, n: i });
  const options = { where: [], orderBy: [['n', 'asc']] };
  const first = await listPage(store, 'items', { page_size: 2 }, options);
  assert.deepEqual(first.items.map((d) => d.n), [1, 2]);
  const second = await listPage(store, 'items', { page_size: 2, page_token: first.next }, options);
  assert.deepEqual(second.items.map((d) => d.n), [3, 4]);
  const last = await listPage(store, 'items', { page_size: 2, page_token: second.next }, options);
  assert.deepEqual(last.items.map((d) => d.n), [5]);
  assert.equal(last.next, undefined);
  assert.deepEqual(pageBody([1], undefined), { items: [1] });
  assert.deepEqual(pageBody([1], 'tok'), { items: [1], next_page_token: 'tok' });
  const sliced = slicePage([1, 2, 3], { page_size: 2 });
  assert.deepEqual(sliced.items, [1, 2]);
  assert.deepEqual(slicePage([1, 2, 3], { page_size: 2, page_token: sliced.next }), { items: [3], next: undefined });
  assert.equal(validate({}, PAGE_QUERY, { coerce: true }).value.page_size, 20);
});

test('COV-KCO-6 kernel memory store: documents, queries, counts and optimistic transactions', async () => {
  const store = createMemoryStore();
  assert.equal(await store.get('c', 'x'), null);
  await store.create('c', 'a', { id: 'a', n: 2, tags: ['t'], g: 'x' });
  await assert.rejects(store.create('c', 'a', { id: 'a' }), (e) => e.name === 'Error' || e instanceof Error);
  await store.set('c', 'b', { id: 'b', n: 1, tags: [], g: 'x' });
  await store.set('c', 'c', { id: 'c', n: 3, tags: ['t'], g: 'y' });
  const copy = await store.get('c', 'a');
  copy.n = 99;
  assert.equal((await store.get('c', 'a')).n, 2);
  assert.deepEqual((await store.list('c', { where: [['g', '==', 'x']], orderBy: [['n', 'asc']] })).map((d) => d.id), ['b', 'a']);
  assert.deepEqual((await store.list('c', { where: [], orderBy: [['n', 'desc']], limit: 2, offset: 1 })).map((d) => d.id), ['a', 'b']);
  assert.deepEqual((await store.list('c', { where: [['tags', 'array-contains', 't']], orderBy: [['n', 'asc']] })).map((d) => d.id), ['a', 'c']);
  assert.deepEqual((await store.list('c', { where: [['n', '>=', 2], ['n', '<=', 2]], orderBy: [['g', 'asc'], ['n', 'asc']] })).map((d) => d.id), ['a']);
  assert.equal(await store.count('c', [['g', '==', 'x']]), 2);
  await store.delete('c', 'b');
  assert.equal(await store.get('c', 'b'), null);
  assert.equal(await store.count('c', []), 2);

  await store.set('c', 'e', { id: 'e', n: 2, tags: [], g: 'x' });
  assert.deepEqual((await store.list('c', { where: [['n', '==', 2]], orderBy: [['n', 'asc']] })).map((d) => d.id), ['a', 'e']);
  const result = await store.transaction(async (tx) => {
    const a = await tx.get('c', 'a');
    assert.equal(await tx.get('c', 'never-written'), null);
    tx.set('c', 'a', { ...a, n: 10 });
    tx.create('c', 'd', { id: 'd' });
    tx.delete('c', 'c');
    return 'done';
  });
  assert.equal(result, 'done');
  assert.equal((await store.get('c', 'a')).n, 10);
  assert.equal(await store.get('c', 'c'), null);
  assert.deepEqual(await store.get('c', 'd'), { id: 'd' });

  await assert.rejects(store.transaction(async (tx) => {
    await tx.get('c', 'a');
    await store.set('c', 'a', { id: 'a', n: 11 });
    tx.set('c', 'a', { id: 'a', n: 12 });
  }), (e) => e.constructor.name === 'TxConflict');
  assert.equal((await store.get('c', 'a')).n, 11);
  await assert.rejects(store.transaction(async (tx) => { tx.create('c', 'a', { id: 'a' }); }), (e) => e.constructor.name === 'AlreadyExists');
  await assert.rejects(store.transaction(async () => { throw new Error('inside'); }), /inside/);
});

test('COV-KCO-7 kernel logger writes only allow-listed fields', () => {
  const lines = [];
  const log = createLogger('svc', (l) => lines.push(JSON.parse(l)));
  log.info('hello', { operation: 'op', card_number: '4111', token: 'abc' });
  log.warn('careful', {});
  log.error('boom', { status: 500 });
  assert.deepEqual(lines[0], { severity: 'INFO', service: 'svc', message: 'hello', operation: 'op' });
  assert.equal(lines[1].severity, 'WARNING');
  assert.deepEqual(lines[2], { severity: 'ERROR', service: 'svc', message: 'boom', status: 500 });
});

test('COV-KCO-8 kernel card guard: a Luhn-valid card number is found, other digit runs are not', async () => {
  const { containsCardNumber } = await import('../../../src/kernel/card.mjs');
  assert.equal(containsCardNumber('{"note":"4111 1111 1111 1111"}'), true);
  assert.equal(containsCardNumber('pay 5500-0000-0000-0004 now'), true);
  assert.equal(containsCardNumber('{"order":"1234567890123456"}'), false);
  assert.equal(containsCardNumber('{"at":"2026-10-14T10:00:00Z","n":12}'), false);
  assert.equal(containsCardNumber('no digits here'), false);
});

test('COV-KCO-9 kernel card guard: the value of a declared UUID field is an identifier, any other value is still scanned', async () => {
  const { containsCardNumber, containsCardNumberOutsideIds } = await import('../../../src/kernel/card.mjs');
  let digits;
  for (let n = 1; !digits; n += 1) {
    const candidate = `${String(n).padStart(8, '0')}-0000-4000-8000-00000000000f`;
    if (containsCardNumber(`{"x":"${candidate}"}`)) digits = candidate;
  }
  const specs = { order_id: { type: 'string', format: 'uuid' }, tags: { type: 'array', items: { type: 'string' } }, address: { type: 'object', fields: { owner_id: { type: 'string', format: 'uuid' } } }, lines: { type: 'array', items: { type: 'object', fields: { listing_id: { type: 'string', format: 'uuid' } } } }, reason: { type: 'string' } };
  assert.equal(containsCardNumberOutsideIds(`{"order_id":"${digits}"}`, specs), false);
  assert.equal(containsCardNumberOutsideIds(`{"lines":[{"listing_id":"${digits}"}]}`, specs), false);
  assert.equal(containsCardNumberOutsideIds('{"tags":["plain"]}', specs), false);
  assert.equal(containsCardNumberOutsideIds(`{"address":{"owner_id":"${digits}"}}`, specs), false);
  assert.equal(containsCardNumberOutsideIds(`{"reason":"${digits}"}`, specs), true);
  assert.equal(containsCardNumberOutsideIds('{"order_id":"4111111111111111"}', specs), true);
  assert.equal(containsCardNumberOutsideIds(`{"order_id":"${digits}","reason":"4111 1111 1111 1111"}`, specs), true);
});
