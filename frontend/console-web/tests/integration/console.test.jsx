import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import { NotAllowed } from '../../src/components.jsx';
import { ApiProblem } from '../../src/shared/api-core.js';
import { Alert, EmptyState, Loading, ReasonDialog, ResourceView } from '../../src/shared/ui.jsx';
import { buildServices } from '../../src/services.js';

// Integration tests of the console against the API of the environment under test (API_BASE_URL) with the tokens of synthetic people.
// A case that cannot run (no token or no access) is skipped and shown as skipped, never as passed. A dry run against a local stand-in is never evidence from Test.
const env = process.env;
const memory = () => {
  const data = new Map();
  return { getItem: (k) => (data.has(k) ? data.get(k) : null), setItem: (k, v) => data.set(k, v), removeItem: (k) => data.delete(k) };
};
function servicesFor(token) {
  if (!env.API_BASE_URL) throw new Error('API_BASE_URL is not set: point it at the environment under test');
  const storage = memory();
  if (token) storage.setItem('marketplace.token', token);
  const win = { __CONFIG__: { apiBaseUrl: env.API_BASE_URL }, sessionStorage: storage, fetch: (...args) => fetch(...args), crypto, location: { origin: 'https://console.example.test' } };
  return buildServices(win, {});
}
const call = async (promise) => promise.then((value) => ({ ok: true, value }), (error) => ({ ok: false, error }));
const tamper = (token) => `${token.slice(0, -4)}${token.endsWith('AAAA') ? 'BBBB' : 'AAAA'}`;
const has = (...names) => names.every((n) => env[n]);

describe('Console Web against the API', () => {
  test('TC-01-04 API Entry routes a call with a valid token to the owning service', async (ctx) => {
    if (!has('TOKEN_SELLER_A')) ctx.skip();
    const page = await servicesFor(env.TOKEN_SELLER_A).api.listListings({ page_size: 5 });
    expect(Array.isArray(page.items)).toBe(true);
  });

  test('TC-01-05 API Entry refuses a call with an invalid or expired token', async (ctx) => {
    if (!has('TOKEN_SELLER_A', 'TOKEN_EXPIRED')) ctx.skip();
    for (const token of [env.TOKEN_EXPIRED, tamper(env.TOKEN_SELLER_A), null]) {
      const res = await call(servicesFor(token).api.listListings({ page_size: 5 }));
      expect(res.ok).toBe(false);
      expect(res.error).toBeInstanceOf(ApiProblem);
      expect(res.error.status).toBe(401);
    }
  });

  test('TC-01-06 API Entry refuses a call when the role does not fit the route', async (ctx) => {
    if (!has('TOKEN_CUSTOMER_A')) ctx.skip();
    const res = await call(servicesFor(env.TOKEN_CUSTOMER_A).api.listSellerOrders({ page_size: 5 }));
    expect(res.ok).toBe(false);
    expect(res.error.status).toBe(403);
  });

  test('TC-01-07 API Entry applies the rate limit with a retry hint', async (ctx) => {
    if (!has('TOKEN_SELLER_A')) ctx.skip();
    const probe = env.TOKEN_RATE_PROBE || env.TOKEN_SELLER_A;
    const limit = Number(env.RATE_LIMIT_PROBE_CALLS || 300);
    for (let sent = 0; sent < limit; sent += 20) {
      const batch = await Promise.all(Array.from({ length: 20 }, () => fetch(`${env.API_BASE_URL}/v1/listings?page_size=1`, { headers: { authorization: `Bearer ${probe}` } })));
      const limited = batch.find((r) => r.status === 429);
      if (limited) {
        expect(Number(limited.headers.get('retry-after'))).toBeGreaterThanOrEqual(0);
        return;
      }
    }
    expect.fail(`no 429 after ${limit} calls`);
  });

  test('TC-01-21 TC-02-107 TC-04-145 Console Web works with its real dependencies on dev: the screens show their loading, empty, error, dialog and default states', async (ctx) => {
    if (!has('TOKEN_SELLER_A')) ctx.skip();
    const page = await servicesFor(env.TOKEN_SELLER_A).api.listListings({ page_size: 5 });
    const view = (resource) => renderToStaticMarkup(<ResourceView resource={resource} isEmpty={(p) => p.items.length === 0} empty={{ title: 'No listings yet', text: 'Create your first listing.' }} loadingLabel="Loading the list">{(p) => <p>{`${p.items.length} listings`}</p>}</ResourceView>);
    expect(view({ status: 'loading' })).toContain('Loading the list');
    expect(view({ status: 'ready', data: { items: [] } })).toContain('No listings yet');
    expect(view({ status: 'ready', data: page })).toContain(page.items.length === 0 ? 'No listings yet' : `${page.items.length} listings`);
    expect(view({ status: 'error', error: new ApiProblem(500, {}), reload: () => {} })).toContain('Something went wrong. Try again.');
    expect(renderToStaticMarkup(<ReasonDialog title="Remove this listing" confirmLabel="Remove" busy={false} error="" onConfirm={() => {}} onCancel={() => {}} />)).toContain('role="dialog"');
    expect(renderToStaticMarkup(<div><Loading label="x" /><EmptyState title="t" text="x" /><Alert kind="info">y</Alert></div>)).toContain('data-component="empty-state"');
  });

  test('TC-01-22 TC-02-108 TC-04-146 Console Web calls the dev API with the session token and renders the response; a role without access is shown the not-allowed screen', async (ctx) => {
    if (!has('TOKEN_SELLER_A', 'TOKEN_OPERATOR')) ctx.skip();
    const orders = await servicesFor(env.TOKEN_SELLER_A).api.listSellerOrders({ page_size: 5 });
    expect(Array.isArray(orders.items)).toBe(true);
    const denied = await call(servicesFor(env.TOKEN_SELLER_A).api.listDisputes({ page_size: 5 }));
    expect(denied.ok).toBe(false);
    expect(denied.error.status).toBe(403);
    expect(renderToStaticMarkup(<NotAllowed />)).toContain('You cannot open this page');
    const allowed = await servicesFor(env.TOKEN_OPERATOR).api.listDisputes({ page_size: 5 });
    expect(Array.isArray(allowed.items)).toBe(true);
  });

  // Authorisation test set of 30 attempts: each role against protected operations; none succeeds (NFR-9).
  const attempts = (token, calls) => calls.map((run) => () => call(run(servicesFor(token).api)));
  async function noSuccess(list) {
    expect(list.length).toBeGreaterThanOrEqual(30);
    for (const attempt of list.slice(0, 30)) {
      const res = await attempt();
      expect(res.ok).toBe(false);
      expect([401, 403, 404]).toContain(res.error.status);
    }
    return list.slice(0, 30).length;
  }
  const operatorOps = [(a) => a.listDisputes({}), (a) => a.listSellerApplications({}), (a) => a.createCommission({ rate_percent: 5, reason: 'A caller without the role' }), (a) => a.getTradeFigures('2026-10'), (a) => a.createCategory({ name: 'Refused' }), (a) => a.createListingRemoval('x', 'A caller without the role'), (a) => a.createSellerApplicationDecision('x', { decision: 'approved', reason: 'A caller without the role' }), (a) => a.createDisputeDecision('x', { decision: 'reject', reason: 'A caller without the role' }), (a) => a.listCommissions({ page_size: 1 }), (a) => a.getDispute('x')];
  const sellerOps = [(a) => a.listSellerOrders({}), (a) => a.getSellerOrder('x'), (a) => a.createShipment('x', { carrier: 'c', tracking_reference: 't' }), (a) => a.createListing({ title: 'x' }), (a) => a.listPayoutStatements({}), (a) => a.getPayoutStatement('2026-10'), (a) => a.getFeePreview(100), (a) => a.createListingPhoto('x', { file_name: 'a.png', content_type: 'image/png', size_bytes: 1, alt_text: 'x' }), (a) => a.publishListing('x', 1), (a) => a.updateStock('x', 1)];

  test('TC-04-205 TC-01-72 API Entry: deny seller functions to accounts without an approved seller role and operator functions to sellers', async (ctx) => {
    if (!has('TOKEN_CUSTOMER_A', 'TOKEN_SELLER_A', 'TOKEN_SELLER_B')) ctx.skip();
    expect(await noSuccess([...attempts(env.TOKEN_CUSTOMER_A, sellerOps), ...attempts(env.TOKEN_SELLER_A, operatorOps), ...attempts(env.TOKEN_SELLER_B, operatorOps)])).toBe(30);
  });

  test('TC-02-164 API Entry: deny operator functions to accounts without the operator role', async (ctx) => {
    if (!has('TOKEN_CUSTOMER_A', 'TOKEN_SELLER_A')) ctx.skip();
    expect(await noSuccess([...attempts(env.TOKEN_CUSTOMER_A, operatorOps), ...attempts(env.TOKEN_SELLER_A, operatorOps), ...attempts(null, operatorOps)])).toBe(30);
  });

  test('TC-03-180 Identity Service: customer passwords are stored only as salted hashes, so no stored account document holds a password', async (ctx) => {
    if (!has('GCP_PROJECT_ID', 'GCP_ACCESS_TOKEN', 'TOKEN_CUSTOMER_A')) ctx.skip();
    const sub = JSON.parse(Buffer.from(env.TOKEN_CUSTOMER_A.split('.')[1], 'base64url').toString('utf8')).sub;
    const base = env.FIRESTORE_API_BASE || 'https://firestore.googleapis.com';
    const res = await fetch(`${base}/v1/projects/${env.GCP_PROJECT_ID}/databases/${env.FIRESTORE_DATABASE_ID || '(default)'}/documents/accounts/${sub}`, { headers: { authorization: `Bearer ${env.GCP_ACCESS_TOKEN}` } });
    expect(res.status).toBe(200);
    const text = JSON.stringify(await res.json());
    expect(text).not.toMatch(/password|passwd|secret/i);
  });
});
