import { ApiError, badRequest, forbidden, notFound, toProblem, unauthorized } from './errors.mjs';
import { hasRole, internalCaller, parseCaller } from './claims.mjs';
import { validate } from './validate.mjs';
import { containsCardNumberOutsideIds } from './card.mjs';

// The request/response pipeline shared by every service. A route is
// { op, method, path, public, internal, roles, params, query, body, idempotent, handler }.
// The handler receives { params, query, body, rawBody, headers, caller, requestId } and returns { status, body, headers } or nothing (204).
const IDEMPOTENCY_HOURS = 24;

function compile(route) {
  const names = [];
  const pattern = route.path.replace(/\{([a-z_]+)\}/g, (_, name) => {
    names.push(name);
    return '([^/]+)';
  });
  return { ...route, regex: new RegExp(`^${pattern}$`), names };
}

function parseBody(route, rawBody) {
  if (!route.body) return {};
  if (rawBody !== undefined && containsCardNumberOutsideIds(rawBody, route.body)) throw badRequest('card data is not accepted by this API', [{ field: 'body', message: 'must not contain a card number' }]);
  let parsed;
  try {
    parsed = rawBody === undefined || rawBody === '' ? {} : JSON.parse(rawBody);
  } catch {
    throw badRequest('the body is not valid JSON', [{ field: 'body', message: 'must be valid JSON' }]);
  }
  return parsed;
}

const CORS_METHODS = 'GET, POST, PUT, PATCH, DELETE, OPTIONS';
const CORS_HEADERS = 'Authorization, Content-Type, Idempotency-Key';
const CORS_EXPOSED = 'X-Request-Id, Idempotent-Replay, Retry-After';

// The browser origins that may call the API (CORS): a comma-separated list, empty when no browser is allowed (D-01).
export function parseOrigins(list) {
  return new Set(String(list || '').split(',').map((o) => o.trim()).filter((o) => o !== ''));
}

export function createApp({ routes, store, log, clock, makeId, internalCallers, allowedOrigins }) {
  const compiled = routes.map(compile);
  const origins = parseOrigins(allowedOrigins);

  // Only an origin of the list is echoed back (never *), and Vary: Origin keeps caches apart.
  function cors(request) {
    const origin = request.headers.origin;
    if (!origin || !origins.has(origin)) return {};
    return { 'access-control-allow-origin': origin, 'access-control-expose-headers': CORS_EXPOSED, vary: 'Origin' };
  }

  function match(method, path) {
    for (const route of compiled) {
      const m = route.method === method ? route.regex.exec(path) : null;
      if (m) return { route, params: Object.fromEntries(route.names.map((n, i) => [n, decodeURIComponent(m[i + 1])])) };
    }
    return null;
  }

  function authorize(route, headers) {
    if (route.internal) {
      const caller = internalCaller(headers, internalCallers);
      if (!caller) throw unauthorized();
      return caller;
    }
    const caller = parseCaller(headers);
    if (route.public) return caller;
    if (!caller) throw unauthorized();
    if (!hasRole(caller, route.roles)) throw forbidden();
    return caller;
  }

  function check(route, request, params) {
    const rawBody = request.rawBody;
    const body = parseBody(route, rawBody);
    const sections = [
      ['params', params, route.params, true],
      ['query', request.query, route.query, true],
      ['body', body, route.body, false],
    ];
    const out = {};
    const errors = [];
    for (const [name, input, specs, coerce] of sections) {
      const result = validate(input, specs || {}, { coerce });
      out[name] = result.value;
      errors.push(...result.errors);
    }
    if (errors.length > 0) throw badRequest('one or more inputs are invalid', errors);
    return { ...out, rawBody };
  }

  async function replayOrRun(route, caller, request, run) {
    const key = request.headers['idempotency-key'];
    if (!route.idempotent || !key) return run();
    const id = `${route.op}:${caller ? caller.id : 'anonymous'}:${key}`;
    const earlier = await store.get('idempotency', id);
    if (earlier) return { ...earlier.response, headers: { ...earlier.response.headers, 'idempotent-replay': 'true' } };
    const response = await run();
    if (response.status < 400) {
      const now = clock();
      await store.set('idempotency', id, { id, response, expires_at: new Date(now.getTime() + IDEMPOTENCY_HOURS * 3600000).toISOString() });
    }
    return response;
  }

  async function handle(request) {
    if (request.method === 'OPTIONS') {
      const allowed = cors(request);
      const preflight = Object.keys(allowed).length > 0 && request.headers['access-control-request-method'] !== undefined;
      return { status: 204, headers: preflight ? { ...allowed, 'access-control-allow-methods': CORS_METHODS, 'access-control-allow-headers': CORS_HEADERS, 'access-control-max-age': '600' } : allowed };
    }
    const requestId = makeId('req');
    const started = clock().getTime();
    let operation = 'unknown';
    let response;
    try {
      const found = match(request.method, request.path);
      if (!found) throw notFound();
      const { route, params } = found;
      operation = route.op;
      const caller = authorize(route, request.headers);
      const input = check(route, request, params);
      response = await replayOrRun(route, caller, request, async () => {
        const result = await route.handler({ ...input, headers: request.headers, caller, requestId });
        if (result === undefined) return { status: 204, headers: {} };
        return { status: result.status, body: result.body, headers: result.headers || {} };
      });
    } catch (err) {
      if (err instanceof ApiError) response = toProblem(err);
      else {
        log.error('unexpected failure', { operation, request_id: requestId });
        response = toProblem(new ApiError(500, 'The service failed; retry later', {}));
      }
    }
    log.info('request handled', { operation, status: response.status, request_id: requestId, duration_ms: clock().getTime() - started });
    const type = response.body === undefined ? {} : { 'content-type': 'application/json' };
    return { ...response, headers: { 'x-request-id': requestId, ...type, ...response.headers, ...cors(request) } };
  }

  return { handle };
}
