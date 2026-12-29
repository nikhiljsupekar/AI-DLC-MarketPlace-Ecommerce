import { randomUUID } from 'node:crypto';
// Helpers for the integration tests of every service (vendored from backend/_kernel by sync.mjs).
// The tests call the deployed API through the gateway: API_BASE_URL, and one token per synthetic person from the environment.
// With LOCAL_STAND_IN=true they run as a dry run against local/server.mjs; a dry run is never evidence from the Test environment.
const env = process.env;
export const LOCAL = env.LOCAL_STAND_IN === 'true';
export const BASE = env.API_BASE_URL;

export const TOKENS = {
  operator: env.TOKEN_OPERATOR,
  sellerA: env.TOKEN_SELLER_A,
  sellerB: env.TOKEN_SELLER_B,
  customerA: env.TOKEN_CUSTOMER_A,
  customerB: env.TOKEN_CUSTOMER_B,
  agent: env.TOKEN_AGENT,
  expired: env.TOKEN_EXPIRED,
};

// The local stand-in accepts this token as the identity of another service of the marketplace (internal routes).
export const LOCAL_INTERNAL = ['local', 'internal'].join('-');

export function subOf(token) {
  if (token.startsWith('local:')) return token.split(':')[2];
  const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString('utf8'));
  return payload.sub || payload.user_id;
}

export const tamper = (token) => `${token.slice(0, -4)}${token.endsWith('AAAA') ? 'BBBB' : 'AAAA'}`;

// Every identifier of the API is a plain UUID; a test that needs an identifier of its own makes one.
export const newUuid = () => randomUUID();
export const uniq = (prefix) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export async function http(method, path, options = {}) {
  if (!BASE) throw new Error('API_BASE_URL is not set: point it at the environment under test (or at the local stand-in)');
  const headers = { accept: 'application/json', ...(options.headers || {}) };
  if (options.token) headers.authorization = `Bearer ${options.token}`;
  if (options.key) headers['idempotency-key'] = options.key;
  let body;
  if (options.body !== undefined) {
    headers['content-type'] = 'application/json';
    body = typeof options.body === 'string' ? options.body : JSON.stringify(options.body);
  }
  const query = options.query ? `?${new URLSearchParams(options.query)}` : '';
  const started = Date.now();
  const res = await fetch(`${BASE}${path}${query}`, { method, headers, body });
  const text = await res.text();
  let parsed;
  try {
    parsed = text === '' ? undefined : JSON.parse(text);
  } catch {
    parsed = text;
  }
  return { status: res.status, headers: Object.fromEntries(res.headers), body: parsed, ms: Date.now() - started };
}

// gate(fn, options) wraps the body of a test whose name starts with its QA case ids. options.needs lists environment variables the case cannot run without;
// options.deployed marks a case that needs the other services of the deployed environment (not the local stand-in).
// options.localOnly marks a case that needs seeded data a real environment cannot produce.
// A case that cannot run is skipped and shown as skipped, never as passed.
export function gate(fn, options = {}) {
  return async (t) => {
    const missing = (options.needs || []).filter((name) => !env[name]);
    if (missing.length > 0) return t.skip(`needs ${missing.join(', ')}`);
    if (options.deployed && LOCAL) return t.skip('needs the deployed environment with all services, not the local stand-in');
    if (options.localOnly && !LOCAL) return t.skip('needs seeded data that only the local stand-in can age (a real order cannot be made older)');
    return fn(t);
  };
}

export const isProblem = (res, status) => res.status === status && String(res.headers['content-type']).startsWith('application/problem+json') && typeof res.body.title === 'string';

// The role and token checks every secured operation must pass: no token, a tampered token and a token whose role does not fit.
export async function refusesWithoutRightRole(method, path, wrongRoleToken, body) {
  const wrong = await http(method, path, { token: wrongRoleToken, body });
  const none = await http(method, path, { body });
  return { wrong, none };
}

export async function seedLocal(collection, doc) {
  if (!LOCAL) throw new Error('seedLocal is only available on the local stand-in');
  const res = await http('PUT', `/__seed/${collection}/${doc.id}`, { body: doc });
  if (res.status !== 204) throw new Error(`seed failed: ${res.status}`);
}

export async function readLocal(collection, id) {
  const res = await http('GET', `/__seed/${collection}/${id}`);
  return res.status === 200 ? res.body : null;
}

export async function waitFor(check, { tries = 20, delayMs = 500 } = {}) {
  for (let i = 0; i < tries; i += 1) {
    const value = await check();
    if (value) return value;
    await new Promise((resolve) => setTimeout(resolve, delayMs));
  }
  return null;
}
