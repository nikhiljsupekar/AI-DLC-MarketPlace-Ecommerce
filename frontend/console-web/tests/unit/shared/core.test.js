import { describe, expect, test, vi } from 'vitest';
import { ApiProblem, UserError, createRequester, messageOf } from '../../../src/shared/api-core.js';
import { createSession, decodeClaims, takeTokenFromFragment } from '../../../src/shared/session.js';
import { matchRoute, queryOf } from '../../../src/shared/router.js';
import { formatDate, formatDateTime, formatMoney, reasonIsValid } from '../../../src/shared/format.js';

const reply = (status, body) => ({ status, ok: status >= 200 && status < 300, text: async () => (body === undefined ? '' : JSON.stringify(body)) });
const jwt = (claims) => `h.${btoa(JSON.stringify(claims)).replace(/\+/g, '-').replace(/\//g, '_')}.s`;

describe('shared transport', () => {
  test('COV-SCO-1 sends the token, the idempotency key and the body to the configured base URL and drops empty query values', async () => {
    const fetchImpl = vi.fn(async () => reply(200, { ok: true }));
    const request = createRequester({ baseUrl: 'https://api.example.test', getToken: () => 'abc', fetchImpl, newKey: () => 'key-1' });
    expect(await request('POST', '/v1/things', { query: { a: 1, b: '', c: undefined }, body: { x: 1 }, key: true })).toEqual({ ok: true });
    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe('https://api.example.test/v1/things?a=1');
    expect(init.headers).toMatchObject({ authorization: 'Bearer abc', 'idempotency-key': 'key-1', 'content-type': 'application/json' });
    expect(init.body).toBe('{"x":1}');
  });

  test('COV-SCO-2 sends no token and no body when there is none and answers null for 204', async () => {
    const fetchImpl = vi.fn(async () => reply(204));
    const request = createRequester({ baseUrl: 'https://api.example.test', getToken: () => null, fetchImpl, newKey: () => 'k' });
    expect(await request('DELETE', '/v1/things/1', {})).toBeNull();
    const init = fetchImpl.mock.calls[0][1];
    expect(init.headers.authorization).toBeUndefined();
    expect(init.body).toBeUndefined();
  });

  test('COV-SCO-3 an empty success body is an empty object and a refusal becomes an ApiProblem', async () => {
    const request = (fetchImpl) => createRequester({ baseUrl: 'u', getToken: () => null, fetchImpl, newKey: () => 'k' });
    expect(await request(async () => reply(200))('GET', '/x', {})).toEqual({});
    const refused = request(async () => reply(409, { title: 'Conflict', detail: 'Too many', errors: [{ field: 'q', message: 'bad' }], max_available_quantity: 3 }))('GET', '/x', {});
    await expect(refused).rejects.toMatchObject({ status: 409, title: 'Conflict', message: 'Too many', errors: [{ field: 'q', message: 'bad' }], maxAvailable: 3 });
    await expect(request(async () => reply(404, { title: 'Not found' }))('GET', '/x', {})).rejects.toMatchObject({ message: 'Not found', errors: [] });
    await expect(request(async () => reply(500, {}))('GET', '/x', {})).rejects.toMatchObject({ message: 'The request failed with 500' });
    await expect(request(async () => { throw new Error('offline'); })('GET', '/x', {})).rejects.toMatchObject({ status: 0, title: 'The service could not be reached' });
  });

  test('COV-SCO-4 a screen shows what happened for a refusal and a neutral text for a failure or an unknown error', () => {
    expect(messageOf(new ApiProblem(409, { detail: 'The quantity exceeds the stock available' }))).toBe('The quantity exceeds the stock available');
    expect(messageOf(new ApiProblem(503, { detail: 'internal detail' }))).toBe('Something went wrong. Try again.');
    expect(messageOf(new ApiProblem(0, { title: 'x' }))).toBe('Something went wrong. Try again.');
    expect(messageOf(new Error('boom'))).toBe('Something went wrong. Try again.');
    expect(messageOf(new UserError('Use a JPEG, PNG or WebP picture.'))).toBe('Use a JPEG, PNG or WebP picture.');
  });
});

describe('shared session', () => {
  const memory = () => {
    const data = new Map();
    return { getItem: (k) => (data.has(k) ? data.get(k) : null), setItem: (k, v) => data.set(k, v), removeItem: (k) => data.delete(k) };
  };

  test('COV-SCO-5 decodes claims, tells the roles and treats an expired or broken token as no session', () => {
    expect(decodeClaims(jwt({ sub: 'u1' }))).toEqual({ sub: 'u1' });
    expect(decodeClaims('garbage')).toBeNull();
    const session = createSession(memory(), () => 1000 * 1000);
    expect(session.token).toBeNull();
    expect(session.claims()).toBeNull();
    expect(session.roles()).toEqual([]);
    session.set(jwt({ sub: 'u1', roles: ['seller'], exp: 2000 }));
    expect(session.roles()).toEqual(['seller']);
    expect(session.claims().sub).toBe('u1');
    session.set(jwt({ sub: 'u1', roles: ['seller'], exp: 10 }));
    expect(session.claims()).toBeNull();
    session.set(jwt({ sub: 'u1', exp: 2000 }));
    expect(session.roles()).toEqual([]);
    session.clear();
    expect(session.token).toBeNull();
  });

  test('COV-SCO-6 takes a token from the address fragment into the session and removes it from the address', () => {
    const session = createSession(memory(), () => 0);
    const history = { replaceState: vi.fn() };
    expect(takeTokenFromFragment({ hash: '#/orders', pathname: '/', search: '' }, history, session)).toBe(false);
    expect(takeTokenFromFragment({ hash: '#token=a%2Eb&x=1', pathname: '/app', search: '?q=1' }, history, session)).toBe(true);
    expect(session.token).toBe('a.b');
    expect(history.replaceState).toHaveBeenCalledWith(null, '', '/app?q=1');
  });
});

describe('shared router and format', () => {
  test('COV-SCO-7 matches routes with parameters and reads the query of an address', () => {
    const routes = [{ path: '/' }, { path: '/orders/:id/return' }, { path: '/orders/:id' }];
    expect(matchRoute(routes, '/orders/o%201/return').params).toEqual({ id: 'o 1' });
    expect(matchRoute(routes, '/orders/o1?x=1').route.path).toBe('/orders/:id');
    expect(matchRoute(routes, '/').params).toEqual({});
    expect(matchRoute(routes, '/nope')).toBeNull();
    expect(queryOf('/checkout/return?payment=p1&x=2')).toEqual({ payment: 'p1', x: '2' });
    expect(queryOf('/checkout')).toEqual({});
  });

  test('COV-SCO-8 formats money in minor units, dates and checks the reason of an operator action', () => {
    expect(formatMoney(4500, 'EUR')).toBe('€45.00');
    expect(formatMoney(149900, 'INR')).toBe('₹1,499.00');
    expect(formatMoney(12345600, 'INR')).toBe('₹1,23,456.00');
    expect(formatMoney(12345600, 'USD')).toBe('$123,456.00');
    expect(formatDate('2026-10-14T10:20:30Z')).toBe('2026-10-14');
    expect(formatDateTime('2026-10-14T10:20:30Z')).toBe('2026-10-14 10:20');
    expect(reasonIsValid('123456789')).toBe(false);
    expect(reasonIsValid('  1234567890 ')).toBe(true);
  });
});
