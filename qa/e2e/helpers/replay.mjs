// Contract replay: the responses that passed the contract check (fixtures/recorded) are served to the UI through network routes.
// The route also answers the CORS preflight the way the deployed API must (defect D-01); nothing here talks to a backend.
import fs from 'node:fs';
import path from 'node:path';

export const fixture = (operationId) => JSON.parse(fs.readFileSync(path.join(import.meta.dirname, '..', 'fixtures', 'recorded', `${operationId}.json`), 'utf8'));

const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS', 'access-control-expose-headers': '*' };
const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g;
const pattern = (f) => new RegExp(`^${f.path.replace(UUID, '[^/]+').replace(/\/[0-9-]+$/, '/[^/]+')}$`);

// entries: an operation id (its recorded response) or { op, status, body } to replay a different recorded body for the state the screen needs (the body is taken from another fixture).
// { op, first: { status, body } } answers the first call of the operation with that refusal (a problem+json answer) and the following calls with the recorded response.
// options.idToken: the token the sign-in service answers with.
export async function serve(page, entries, options = {}) {
  const table = entries.map((entry) => {
    const e = typeof entry === 'string' ? { op: entry } : entry;
    const f = fixture(e.op);
    return { op: e.op, method: f.method, re: pattern(f), status: e.status ?? f.status, headers: f.response.headers, body: 'body' in e ? e.body : f.response.body, first: e.first };
  });
  const calls = [];
  await page.route('**/v1/**', async (route) => {
    const req = route.request();
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    const url = new URL(req.url());
    if (url.pathname.endsWith(':signInWithPassword')) return route.fulfill({ status: 200, headers: { ...cors, 'content-type': 'application/json' }, body: JSON.stringify({ idToken: options.idToken }) });
    const hit = table.find((t) => t.method === req.method() && t.re.test(url.pathname));
    calls.push({ op: hit ? hit.op : 'unserved', method: req.method(), path: url.pathname, query: url.search, body: req.postData() });
    if (!hit) return route.fulfill({ status: 404, headers: { ...cors, 'content-type': 'application/problem+json' }, body: JSON.stringify({ type: 'about:blank', title: 'Not served by the replay', status: 404 }) });
    if (hit.first) {
      const refusal = hit.first;
      hit.first = undefined;
      return route.fulfill({ status: refusal.status, headers: { ...cors, 'content-type': 'application/problem+json' }, body: JSON.stringify(refusal.body) });
    }
    return route.fulfill({ status: hit.status, headers: { ...hit.headers, ...cors }, body: hit.body === null ? undefined : JSON.stringify(hit.body) });
  });
  return { calls, count: (op) => calls.filter((c) => c.op === op).length, last: (op) => calls.filter((c) => c.op === op).at(-1) };
}

// The address a recorded response points the browser to, answered with an empty page so that the navigation can be observed.
export async function serveExternal(page, address) {
  await page.route(`${new URL(address).origin}/**`, (route) => route.fulfill({ status: 200, headers: { 'content-type': 'text/html', ...cors }, body: '<!doctype html><title>external</title>' }));
}
