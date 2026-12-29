import assert from 'node:assert/strict';
import { http, isProblem, LOCAL, subOf, tamper, TOKENS, uniq, waitFor } from './support.mjs';

// Checks of the infrastructure-only artifacts of the architecture (API Entry, Event Bus, Identity Service) that the integration cases
// of every service share. They run against the deployed environment; what the local stand-in cannot offer is skipped by `cases`.
const env = process.env;

export const apiEntry = {
  // A valid token with the role of the persona reaches the owning service and its answer comes back unchanged.
  async routesToOwningService({ method, path, token, body, status }) {
    const res = await http(method, path, { token, body });
    assert.equal(res.status, status);
    assert.ok(status === 204 || res.body !== undefined, 'the answer of the owning service was returned');
    return res;
  },
  // An expired token, a tampered token and no token are refused as not signed in.
  async refusesBadTokens({ method, path, body, token }) {
    const calls = [
      await http(method, path, { token: TOKENS.expired, body }),
      await http(method, path, { token: tamper(token), body }),
      await http(method, path, { body }),
    ];
    for (const res of calls) assert.ok(isProblem(res, 401), `expected 401, got ${res.status}`);
    return calls.map((res) => res.status);
  },
  async refusesWrongRole({ method, path, body, token }) {
    const res = await http(method, path, { token, body });
    assert.ok(isProblem(res, 403), `expected 403, got ${res.status}`);
    return res.status;
  },
  // Calls over the configured rate are refused with 429 and a Retry-After header.
  async rateLimit({ method, path, token }) {
    const limit = Number(env.RATE_LIMIT_PROBE_CALLS || 300);
    const probe = env.TOKEN_RATE_PROBE || token;
    for (let sent = 0; sent < limit; sent += 20) {
      const batch = await Promise.all(Array.from({ length: 20 }, () => http(method, path, { token: probe })));
      const limited = batch.find((r) => r.status === 429);
      if (limited) {
        assert.ok(isProblem(limited, 429));
        assert.ok(Number(limited.headers['retry-after']) >= 0);
        return limited.status;
      }
    }
    assert.fail(`no 429 after ${limit} calls`);
  },
  // Authorisation test set of 30 cases: each role against each protected operation and the other owner's records; no access succeeds (NFR-9).
  async authorisationSet({ attempts }) {
    assert.ok(attempts.length >= 30, `the set needs 30 attempts, has ${attempts.length}`);
    for (const attempt of attempts.slice(0, 30)) {
      const res = await http(attempt.method, attempt.path, { token: attempt.token, body: attempt.body });
      assert.ok([401, 403, 404].includes(res.status), `${attempt.method} ${attempt.path} gave ${res.status}`);
    }
  },
};

export const marketplaceStore = {
  // Documents are held per owner: each customer reads only the own account through the owning service.
  async separatedByOwner() {
    const [a, b] = [subOf(TOKENS.customerA), subOf(TOKENS.customerB)];
    const own = await http('GET', `/v1/accounts/${a}`, { token: TOKENS.customerA });
    assert.equal(own.status, 200);
    assert.equal(own.body.account_id, a);
    const other = await http('GET', `/v1/accounts/${a}`, { token: TOKENS.customerB });
    assert.ok(isProblem(other, 403));
    assert.equal(other.body.account_id, undefined);
    const theirs = await http('GET', `/v1/accounts/${b}`, { token: TOKENS.customerB });
    assert.equal(theirs.body.account_id, b);
    return { own: own.status, other: other.status };
  },
};

export const IMAGE_STORE_NEEDS = ['IMAGE_BUCKET_URL'];
export const imageStore = {
  // A file sent straight to the bucket without a signed link is refused and nothing is stored.
  async refusesDirectUpload() {
    const name = uniq('direct-upload');
    const put = await fetch(`${env.IMAGE_BUCKET_URL}/${name}.png`, { method: 'PUT', headers: { 'content-type': 'image/png' }, body: 'synthetic' });
    assert.ok([401, 403].includes(put.status), `expected a refusal, got ${put.status}`);
    const read = await fetch(`${env.IMAGE_BUCKET_URL}/${name}.png`);
    assert.ok([401, 403, 404].includes(read.status));
    return put.status;
  },
};

// Google Cloud Pub/Sub over REST with an access token from the pipeline: the event bus is tested from outside, with its own subscriptions.
const PUBSUB = () => env.PUBSUB_API_BASE || 'https://pubsub.googleapis.com';
const pubsub = async (method, path, body) => {
  const res = await fetch(`${PUBSUB()}/v1/projects/${env.GCP_PROJECT_ID}/${path}`, {
    method,
    headers: { authorization: `Bearer ${env.GCP_ACCESS_TOKEN}`, 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  return { status: res.status, body: text === '' ? {} : JSON.parse(text) };
};
export const EVENT_BUS_NEEDS = ['GCP_PROJECT_ID', 'GCP_ACCESS_TOKEN', 'EVENT_TOPIC_PREFIX'];

export const eventBus = {
  async withSubscriptions(type, count, run) {
    const topic = `topics/${env.EVENT_TOPIC_PREFIX}${type}`;
    const names = Array.from({ length: count }, () => uniq('it-sub'));
    for (const name of names) {
      const made = await pubsub('PUT', `subscriptions/${name}`, { topic: `projects/${env.GCP_PROJECT_ID}/${topic}`, ackDeadlineSeconds: 10 });
      assert.equal(made.status, 200);
    }
    try {
      return await run({ topic, names });
    } finally {
      for (const name of names) await pubsub('DELETE', `subscriptions/${name}`);
    }
  },
  publish: (topic, event) => pubsub('POST', `${topic}:publish`, { messages: [{ data: Buffer.from(JSON.stringify(event)).toString('base64') }] }),
  async pull(name) {
    return waitFor(async () => {
      const res = await pubsub('POST', `subscriptions/${name}:pull`, { maxMessages: 1 });
      return res.body.receivedMessages ? res.body.receivedMessages[0] : null;
    }, { tries: 20, delayMs: 1000 });
  },
  ack: (name, ackId) => pubsub('POST', `subscriptions/${name}:acknowledge`, { ackIds: [ackId] }),
  nack: (name, ackId) => pubsub('POST', `subscriptions/${name}:modifyAckDeadline`, { ackIds: [ackId], ackDeadlineSeconds: 0 }),
  // Both subscribers receive a published event.
  async deliversToEverySubscriber(type) {
    return this.withSubscriptions(type, 2, async ({ topic, names }) => {
      const event = { event_id: uniq('evt'), type, occurred_at: new Date().toISOString(), data: { synthetic: true } };
      assert.equal((await this.publish(topic, event)).status, 200);
      for (const name of names) {
        const got = await this.pull(name);
        assert.ok(got, `${name} received nothing`);
        assert.equal(JSON.parse(Buffer.from(got.message.data, 'base64').toString('utf8')).event_id, event.event_id);
      }
      return names.length;
    });
  },
  // A subscriber that fails the first delivery gets the event again until it accepts it.
  async redelivers(type) {
    return this.withSubscriptions(type, 1, async ({ topic, names }) => {
      const event = { event_id: uniq('evt'), type, occurred_at: new Date().toISOString(), data: { synthetic: true } };
      await this.publish(topic, event);
      const first = await this.pull(names[0]);
      assert.ok(first);
      await this.nack(names[0], first.ackId);
      const second = await this.pull(names[0]);
      assert.ok(second, 'the event was not delivered again');
      assert.equal(second.message.messageId, first.message.messageId);
      await this.ack(names[0], second.ackId);
      return second.message.messageId === first.message.messageId;
    });
  },
};

// Identity Platform over REST with the web API key of the environment and synthetic accounts.
const IDENTITY = () => env.IDENTITY_API_BASE || 'https://identitytoolkit.googleapis.com';
const identity = async (action, body) => {
  const res = await fetch(`${IDENTITY()}/v1/accounts:${action}?key=${env.IDENTITY_API_KEY}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  return { status: res.status, body: await res.json() };
};
export const IDENTITY_NEEDS = ['IDENTITY_API_KEY', 'TEST_VERIFIED_EMAIL', 'TEST_VERIFIED_PASSWORD', 'TEST_UNVERIFIED_EMAIL', 'TEST_UNVERIFIED_PASSWORD'];

export const identityService = {
  // A verified account signs in and gets a signed token with role claims and an expiry time.
  async issuesTokenWithRoles() {
    const res = await identity('signInWithPassword', { email: env.TEST_VERIFIED_EMAIL, password: env.TEST_VERIFIED_PASSWORD, returnSecureToken: true });
    assert.equal(res.status, 200);
    const claims = JSON.parse(Buffer.from(res.body.idToken.split('.')[1], 'base64url').toString('utf8'));
    assert.ok(claims.exp > Math.floor(Date.now() / 1000), 'the token has an expiry time in the future');
    assert.ok(Array.isArray(claims.roles) && claims.roles.length > 0, 'the token carries role claims');
    const tampered = await http('GET', '/v1/accounts/' + claims.sub, { token: tamper(res.body.idToken) });
    assert.ok(isProblem(tampered, 401));
    return res.status;
  },
  // The same email cannot be registered twice and an unverified account cannot sign in.
  async refusesDuplicateAndUnverified() {
    const again = await identity('signUp', { email: env.TEST_UNVERIFIED_EMAIL, password: env.TEST_UNVERIFIED_PASSWORD, returnSecureToken: true });
    assert.equal(again.status, 400);
    assert.match(JSON.stringify(again.body), /EMAIL_EXISTS/);
    const signIn = await identity('signInWithPassword', { email: env.TEST_UNVERIFIED_EMAIL, password: env.TEST_UNVERIFIED_PASSWORD, returnSecureToken: true });
    assert.notEqual(signIn.status, 200);
    return { duplicate: again.status, unverifiedSignedIn: signIn.status === 200 };
  },
};

// Fault injection of the test environment (provided by DevOps): switches a dependency off for the length of one check.
export const FAULT_NEEDS = ['FAULT_INJECTION_URL', 'FAULT_INJECTION_TOKEN'];
export async function withFault(target, run) {
  const headers = { authorization: `Bearer ${env.FAULT_INJECTION_TOKEN}`, 'content-type': 'application/json' };
  const armed = await fetch(`${env.FAULT_INJECTION_URL}/faults`, { method: 'POST', headers, body: JSON.stringify({ target, ttl_seconds: 120 }) });
  assert.equal(armed.status, 201);
  const fault = await armed.json();
  try {
    return await run();
  } finally {
    await fetch(`${env.FAULT_INJECTION_URL}/faults/${fault.fault_id}`, { method: 'DELETE', headers });
  }
}

// Puts a domain event on the event bus (Pub/Sub on the deployed environment, the stand-in's /__event route locally) the way the producing service would.
export const EVENT_INJECT_NEEDS = LOCAL ? [] : EVENT_BUS_NEEDS;
export async function injectEvent(type, data, at) {
  const event = { event_id: uniq('evt'), type, occurred_at: at || new Date().toISOString(), data };
  if (LOCAL) {
    const res = await http('POST', '/__event', { body: event });
    assert.equal(res.status, 204);
  } else {
    const res = await eventBus.publish(`topics/${env.EVENT_TOPIC_PREFIX}${type}`, event);
    assert.equal(res.status, 200);
  }
  return event;
}

// The payment provider's signed notification: the signature is the hex HMAC-SHA256 of the raw body made with the signing secret of the environment.
import { createHmac } from 'node:crypto';
export const SIGNING_NEEDS = ['PAYMENT_SIGNING_SECRET'];
export function postConfirmation(body, secret) {
  const raw = JSON.stringify(body);
  const signature = createHmac('sha256', secret === undefined ? env.PAYMENT_SIGNING_SECRET : secret).update(raw).digest('hex');
  return http('POST', '/v1/payments/confirmations', { body: raw, headers: { 'x-payment-signature': signature } });
}

// Card numbers must appear nowhere in requests, responses, stored records or logs (NFR-8): a run of 13 to 19 digits that passes the Luhn check is a card number.
export function findCardNumber(text) {
  for (const match of text.match(/(?:\d[ -]?){13,19}/g) || []) {
    const digits = match.replace(/[ -]/g, '');
    let sum = 0;
    let double = false;
    for (let i = digits.length - 1; i >= 0; i -= 1) {
      let d = digits.charCodeAt(i) - 48;
      if (double) { d *= 2; if (d > 9) d -= 9; }
      sum += d;
      double = !double;
    }
    if (digits.length >= 13 && digits.length <= 19 && sum % 10 === 0) return digits;
  }
  return null;
}

// Reads one stored document directly from the database: the local stand-in's seed route, or the Firestore REST API with the pipeline's access token.
import { readLocal } from './support.mjs';
export const STORE_READ_NEEDS = LOCAL ? [] : ['GCP_PROJECT_ID', 'GCP_ACCESS_TOKEN'];
export async function readStored(collection, id) {
  if (LOCAL) return readLocal(collection, id);
  const base = env.FIRESTORE_API_BASE || 'https://firestore.googleapis.com';
  const res = await fetch(`${base}/v1/projects/${env.GCP_PROJECT_ID}/databases/${env.FIRESTORE_DATABASE_ID || '(default)'}/documents/${collection}/${encodeURIComponent(id)}`, { headers: { authorization: `Bearer ${env.GCP_ACCESS_TOKEN}` } });
  if (res.status === 404) return null;
  const doc = await res.json();
  return Object.fromEntries(Object.entries(doc.fields).map(([k, v]) => [k, v.stringValue !== undefined ? v.stringValue : v.integerValue !== undefined ? Number(v.integerValue) : v.booleanValue !== undefined ? v.booleanValue : v]));
}

// A signed photo upload link is accepted until it expires and refused afterwards (the environment issues short links: PHOTO_LINK_TTL_SECONDS).
export const SIGNED_LINK_NEEDS = ['PHOTO_LINK_TTL_SECONDS'];
export const signedUpload = {
  async acceptsUntilExpiry({ token, listingId }) {
    const ttl = Number(env.PHOTO_LINK_TTL_SECONDS);
    assert.ok(ttl <= 180, 'the test environment must issue links that expire within 180 seconds');
    const link = await http('POST', `/v1/listings/${listingId}/photos`, { token, body: { file_name: 'synthetic.png', content_type: 'image/png', size_bytes: 8, alt_text: 'Synthetic test picture' }, key: uniq('key') });
    assert.equal(link.status, 201);
    const put = (url) => fetch(url, { method: 'PUT', headers: { 'content-type': 'image/png' }, body: Buffer.from('89504e470d0a1a0a', 'hex') });
    assert.ok((await put(link.body.upload_url)).ok, 'the first upload before the expiry is stored');
    await new Promise((resolve) => setTimeout(resolve, (ttl + 2) * 1000));
    const late = await put(link.body.upload_url);
    assert.ok([400, 401, 403].includes(late.status), `the upload after the expiry gave ${late.status}`);
    return late.status;
  },
};

// Scope guards: a deferred story has no operation in any OpenAPI document and no entry in the console or storefront sources.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
const REPO_ROOT = resolve(process.cwd(), '..', '..');
function sourceFiles(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => (statSync(join(dir, name)).isDirectory() ? sourceFiles(join(dir, name)) : [join(dir, name)]));
}
export function assertNotOffered(pattern, apps) {
  const operations = [];
  for (const file of sourceFiles(join(REPO_ROOT, 'docs', 'api', 'openapi'))) {
    const spec = JSON.parse(readFileSync(file, 'utf8'));
    for (const item of Object.values(spec.paths)) for (const op of Object.values(item)) if (op.operationId) operations.push(op.operationId);
  }
  assert.deepEqual(operations.filter((id) => pattern.test(id)), [], 'no operation of the API specifications');
  for (const app of apps) {
    for (const file of sourceFiles(join(REPO_ROOT, 'frontend', app, 'src')).filter((f) => !/tokens/.test(f))) {
      assert.doesNotMatch(readFileSync(file, 'utf8'), pattern, `${file} has an entry for the deferred story`);
    }
  }
}
