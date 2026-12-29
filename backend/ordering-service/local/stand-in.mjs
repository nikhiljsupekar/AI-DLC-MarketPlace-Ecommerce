// Local stand-in: runs the real handler of a service with in-memory stores on a plain Node.js HTTP server.
// It emulates the API Gateway (tokens `local:<role>:<subject>` become signed claims, `local:expired` is refused, a rate limit) and
// offers /__seed/<collection>/<id> to write or read documents directly. It is for dry runs only: never evidence from Test or Perf.
import http from 'node:http';
import { USERINFO_HEADER } from '../src/kernel/claims.mjs';

export function startStandIn({ app, store, port, rateLimitPerMinute, consume }) {
  const hits = new Map();
  const limited = (ip) => {
    const minute = Math.floor(Date.now() / 60000);
    const key = `${ip}:${minute}`;
    hits.set(key, (hits.get(key) || 0) + 1);
    return hits.get(key) > rateLimitPerMinute;
  };
  const problem = (res, status, title, extra) => {
    res.writeHead(status, { 'content-type': 'application/problem+json', ...extra });
    res.end(JSON.stringify({ type: 'about:blank', title, status }));
  };
  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const raw = chunks.length > 0 ? Buffer.concat(chunks).toString('utf8') : undefined;
    const seed = /^\/__seed\/([a-z_-]+)\/(.+)$/.exec(url.pathname);
    if (seed) {
      if (req.method === 'PUT') {
        await store.set(seed[1], seed[2], JSON.parse(raw));
        res.writeHead(204).end();
      } else {
        const doc = await store.get(seed[1], seed[2]);
        res.writeHead(doc ? 200 : 404, { 'content-type': 'application/json' }).end(JSON.stringify(doc));
      }
      return;
    }
    if (url.pathname === '/__event' && consume) {
      await consume(JSON.parse(raw));
      res.writeHead(204).end();
      return;
    }
    if (limited(req.headers.authorization || req.socket.remoteAddress)) return problem(res, 429, 'Too many requests; retry after the time in Retry-After', { 'retry-after': '60' });
    const headers = { ...req.headers };
    delete headers[USERINFO_HEADER];
    const auth = req.headers.authorization;
    if (auth === 'Bearer local-internal') {
      headers.authorization = `Bearer h.${Buffer.from(JSON.stringify({ email: 'caller@marketplace.test' })).toString('base64url')}.s`;
    } else if (auth) {
      const parts = auth.slice(7).split(':');
      if (parts[0] !== 'local' || parts[1] === 'expired' || auth.endsWith('AAAA') || auth.endsWith('BBBB')) return problem(res, 401, 'Authentication is missing or invalid');
      headers[USERINFO_HEADER] = Buffer.from(JSON.stringify({ sub: parts[2], roles: parts[1].split('+') })).toString('base64url');
    }
    const query = Object.fromEntries(url.searchParams);
    const out = await app.handle({ method: req.method, path: url.pathname, query, headers, rawBody: raw });
    res.writeHead(out.status, out.headers);
    res.end(out.body === undefined ? undefined : JSON.stringify(out.body));
  });
  return new Promise((resolve) => server.listen(port, () => resolve(server)));
}
