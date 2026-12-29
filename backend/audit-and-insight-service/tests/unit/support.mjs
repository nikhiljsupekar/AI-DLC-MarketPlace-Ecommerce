import { USERINFO_HEADER } from '../../src/kernel/claims.mjs';
import { createMemoryStore } from '../../src/kernel/memory-store.mjs';
import { createMemoryPublisher } from '../../src/kernel/events.mjs';
import { createLogger } from '../../src/kernel/log.mjs';

// Helpers shared by the unit tests of every service (vendored from backend/_kernel by sync.mjs).
export const claims = (sub, roles) => ({ [USERINFO_HEADER]: Buffer.from(JSON.stringify({ sub, roles })).toString('base64url') });

// The subjects of the signed-in people are UUIDs, as the identifiers of the API are.
export const SUB = {
  operator: 'cccccccc-cccc-4ccc-8ccc-ccccccccccc1',
  sellerA: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1',
  sellerB: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2',
  customerA: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1',
  customerB: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2',
  agent: 'dddddddd-dddd-4ddd-8ddd-ddddddddddd1',
};
// A well-formed identifier that no document has, and the form every identifier takes.
export const MISSING = '00000000-0000-4000-8000-00000000dead';
export const UUID_FORM = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
// The nth fixed identifier of a kind, for fixtures: uid('l', 1) is always the same UUID.
export const uid = (kind, n) => `${kind.charCodeAt(0).toString(16).padStart(2, '0').repeat(4)}-0000-4000-8000-${String(n).padStart(12, '0')}`;

export const WHO = {
  operator: claims(SUB.operator, ['operator']),
  sellerA: claims(SUB.sellerA, ['seller']),
  sellerB: claims(SUB.sellerB, ['seller']),
  customerA: claims(SUB.customerA, ['customer']),
  customerB: claims(SUB.customerB, ['customer']),
  agent: claims(SUB.agent, ['support-agent']),
};

export const NOW = new Date('2026-10-14T10:00:00.000Z');
export const fixedClock = () => new Date(NOW.getTime());

export function sequence() {
  let n = 0;
  return () => `00000000-0000-4000-8000-${String((n += 1)).padStart(12, '0')}`;
}

export function call(app, method, path, options = {}) {
  const headers = { ...(options.who || {}), ...(options.headers || {}) };
  if (options.key) headers['idempotency-key'] = options.key;
  const rawBody = options.body === undefined ? undefined : JSON.stringify(options.body);
  return app.handle({ method, path, query: options.query || {}, headers, rawBody });
}

export const problemFields = (res) => (res.body.errors || []).map((e) => e.field);

// Calls from another service of the marketplace carry an identity token of a named service account.
export const INTERNAL = { authorization: `Bearer h.${Buffer.from(JSON.stringify({ email: 'caller@marketplace.test' })).toString('base64url')}.s` };

// Runtime made of test doubles: memory store, recording publisher, captured log lines, fixed clock.
export function memoryRuntime(extra = {}) {
  const makeId = sequence();
  const lines = [];
  return {
    store: createMemoryStore(),
    publisher: createMemoryPublisher({ clock: fixedClock, makeId }),
    log: createLogger('test', (l) => lines.push(JSON.parse(l))),
    lines,
    clock: fixedClock,
    makeId,
    internalCallers: ['caller@marketplace.test'],
    env: {},
    ...extra,
  };
}
