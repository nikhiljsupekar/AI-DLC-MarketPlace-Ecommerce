import { createApp } from './kernel/app.mjs';
import { createRuntime, eventFunction, httpFunction, importModule } from './kernel/runtime.mjs';
import { flushOutbox } from './kernel/outbox.mjs';
import { sleep } from './kernel/util.mjs';
import { createReturnsService } from './service.mjs';
import { createAuditPort, createOrderingPort, createPaymentsPort } from './ports.mjs';
import { buildRoutes } from './routes.mjs';

// Entry points of the Returns and Disputes Service on Cloud Run functions: `api` (HTTP) and `flushEvents` (scheduled outbox run).
export function createHandler(runtime) {
  const env = runtime.env;
  const ports = runtime.services || {
    ordering: createOrderingPort(runtime.clientFor(env.ORDERING_SERVICE_URL)),
    payments: createPaymentsPort(runtime.clientFor(env.PAYMENT_SERVICE_URL)),
    audit: createAuditPort(runtime.clientFor(env.AUDIT_SERVICE_URL)),
  };
  const service = createReturnsService({ ...runtime, ...ports, sleeper: sleep, config: { agentRefundLimitMinor: Number(env.AGENT_REFUND_LIMIT_MINOR) } });
  const app = createApp({ allowedOrigins: runtime.env.CORS_ALLOWED_ORIGINS, routes: buildRoutes(service, runtime.store), store: runtime.store, log: runtime.log, clock: runtime.clock, makeId: runtime.makeId, internalCallers: runtime.internalCallers });
  return { app, service, flush: () => flushOutbox(runtime) };
}

export const buildRuntime = () => createRuntime({ env: process.env, importer: importModule, fetchImpl: fetch, sink: console.log });
export const api = httpFunction(async () => createHandler(await buildRuntime()).app);
export const flushEvents = eventFunction(async () => createHandler(await buildRuntime()).flush);
