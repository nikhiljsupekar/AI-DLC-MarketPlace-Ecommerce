// DRY RUNS ONLY (TARGET_ENV=local-stand-in). Starts the 11 backend stand-ins of the Developer (backend/*/local/server.mjs), one thin gateway in front of them and the two built UIs.
// The gateway stands in for what the deployed API Gateway does: it routes each path to the service whose OpenAPI document declares it, turns the UI's token into the stand-in's identity
// form and adds the CORS headers (and answers the preflight) that the deployment must send (defect D-01). It is never used against Test, Stage or Prod and it is not evidence from them.
// Usage: node tools/local-stack.mjs   (prints one JSON line with the addresses when ready; stop it with a signal)
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import path from 'node:path';
import { setTimeout as pause } from 'node:timers/promises';

const here = import.meta.dirname;
const root = path.resolve(here, '..', '..', '..');
const GATEWAY = Number(process.env.STACK_GATEWAY_PORT || 18080);
const STOREFRONT = Number(process.env.STACK_STOREFRONT_PORT || 18081);
const CONSOLE = Number(process.env.STACK_CONSOLE_PORT || 18082);
const BASE_PORT = Number(process.env.STACK_SERVICE_PORT || 18200);
const PAYMENT_SECRET = process.env.PAYMENT_SIGNING_SECRET || 'synthetic-stand-in-signing-value';
const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS', 'access-control-expose-headers': '*' };

const services = fs.readdirSync(path.join(root, 'backend')).filter((n) => n !== '_kernel' && fs.existsSync(path.join(root, 'backend', n, 'local', 'server.mjs'))).sort();
const ports = Object.fromEntries(services.map((s, i) => [s, BASE_PORT + i]));

// The route table is read from the OpenAPI documents: one document per hosting service.
const routes = [];
for (const s of services) {
  const doc = JSON.parse(fs.readFileSync(path.join(root, 'docs', 'api', 'openapi', `${s}.json`), 'utf8'));
  for (const [p, item] of Object.entries(doc.paths)) {
    routes.push({ service: s, regex: new RegExp(`^${p.replace(/\{[^}]+\}/g, '[^/]+')}$`), methods: Object.keys(item).map((m) => m.toUpperCase()) });
  }
}
const serviceFor = (method, pathname) => routes.find((r) => r.regex.test(pathname) && r.methods.includes(method))?.service ?? routes.find((r) => r.regex.test(pathname))?.service;

// The UI keeps a token with claims (sub, roles, exp); the stand-ins accept `local:<roles>:<subject>`.
function standInToken(authorization) {
  if (!authorization || !authorization.startsWith('Bearer ')) return authorization;
  const token = authorization.slice(7);
  if (token.startsWith('local:') || token === 'local-internal') return authorization;
  const parts = token.split('.');
  if (parts.length !== 3) return authorization;
  try {
    const claims = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
    if (claims.exp * 1000 < Date.now()) return 'Bearer local:expired:00000000-0000-4000-8000-00000000000b';
    return `Bearer local:${(claims.roles || []).join('+')}:${claims.sub}`;
  } catch {
    return authorization;
  }
}

const children = [];
function startService(name) {
  const env = { ...process.env, PORT: String(ports[name]), LOCAL_STAND_IN: 'true', PAYMENT_SIGNING_SECRET: PAYMENT_SECRET, LOCAL_RATE_LIMIT_PER_MINUTE: '100000' };
  const child = spawn(process.execPath, ['local/server.mjs'], { cwd: path.join(root, 'backend', name), env, stdio: 'ignore' });
  children.push(child);
}

// Polls the port of a stand-in until it accepts a connection (readiness, not a fixed wait).
async function waitFor(port) {
  const started = Date.now();
  for (;;) {
    const open = await new Promise((resolve) => {
      const socket = net.connect(port, '127.0.0.1');
      socket.on('connect', () => { socket.destroy(); resolve(true); });
      socket.on('error', () => { socket.destroy(); resolve(false); });
    });
    if (open) return;
    if (Date.now() - started > 20000) throw new Error(`port ${port} did not open`);
    await pause(100);
  }
}

function gateway() {
  return http.createServer((req, res) => {
    if (req.method === 'OPTIONS') { res.writeHead(204, cors); return res.end(); }
    const url = new URL(req.url, 'http://127.0.0.1');
    const seed = /^\/__(seed|event)\//.test(url.pathname) || url.pathname === '/__event';
    const service = seed ? undefined : serviceFor(req.method, url.pathname);
    if (!service) { res.writeHead(404, { ...cors, 'content-type': 'application/problem+json' }); return res.end(JSON.stringify({ type: 'about:blank', title: 'No such operation', status: 404 })); }
    const headers = { ...req.headers, host: `127.0.0.1:${ports[service]}` };
    if (headers.authorization) headers.authorization = standInToken(headers.authorization);
    const up = http.request({ host: '127.0.0.1', port: ports[service], path: req.url, method: req.method, headers }, (r) => {
      res.writeHead(r.statusCode, { ...r.headers, ...cors });
      r.pipe(res);
    });
    up.on('error', (e) => { res.writeHead(502, cors); res.end(String(e)); });
    req.pipe(up);
  });
}

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json' };
function ui(dir, port) {
  const base = path.join(root, 'qa', '.dry-run', dir);
  return http.createServer((req, res) => {
    const pathname = new URL(req.url, 'http://127.0.0.1').pathname;
    if (pathname === '/config.js') {
      res.writeHead(200, { 'content-type': 'text/javascript' });
      return res.end(`window.__CONFIG__ = { apiBaseUrl: "http://127.0.0.1:${GATEWAY}", identityBaseUrl: "http://127.0.0.1:${GATEWAY}", identityApiKey: "synthetic", signInUrl: "http://127.0.0.1:${STOREFRONT}/", currency: "EUR" };`);
    }
    const file = path.join(base, pathname === '/' ? 'index.html' : pathname);
    if (!file.startsWith(base) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  }).listen(port);
}

for (const s of services) startService(s);
await Promise.all(services.map((s) => waitFor(ports[s])));
gateway().listen(GATEWAY);
ui('storefront', STOREFRONT);
ui('console', CONSOLE);
console.log(JSON.stringify({ level: 'info', message: 'local stack ready', gateway: `http://127.0.0.1:${GATEWAY}`, storefront: `http://127.0.0.1:${STOREFRONT}`, console: `http://127.0.0.1:${CONSOLE}`, services: ports }));
const stop = () => { for (const c of children) c.kill(); process.exit(0); };
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
