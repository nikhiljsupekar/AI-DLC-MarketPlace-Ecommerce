import { createApp } from './kernel/app.mjs';
import { createRuntime, eventFunction, httpFunction, importModule } from './kernel/runtime.mjs';
import { flushOutbox } from './kernel/outbox.mjs';
import { createSettlementService } from './service.mjs';
import { createAuditPort } from './ports.mjs';
import { buildRoutes } from './routes.mjs';

// Entry points of the Settlement Service on Cloud Run functions: `api` (HTTP), `onEvent` (event bus push) and `flushEvents` (scheduled outbox run).
export function createHandler(runtime) {
  const env = runtime.env;
  const audit = runtime.audit || createAuditPort(runtime.clientFor(env.AUDIT_SERVICE_URL));
  const config = { defaultPercent: Number(env.DEFAULT_COMMISSION_PERCENT), payoutDelayDays: Number(env.PAYOUT_DELAY_DAYS), currency: env.MARKETPLACE_CURRENCY };
  const service = createSettlementService({ ...runtime, audit, config });
  const app = createApp({ allowedOrigins: runtime.env.CORS_ALLOWED_ORIGINS, routes: buildRoutes(service, runtime.store), store: runtime.store, log: runtime.log, clock: runtime.clock, makeId: runtime.makeId, internalCallers: runtime.internalCallers });
  return { app, service, consume: service.consume, flush: () => flushOutbox(runtime) };
}

export const buildRuntime = () => createRuntime({ env: process.env, importer: importModule, fetchImpl: fetch, sink: console.log });
export const api = httpFunction(async () => createHandler(await buildRuntime()).app);
export const onEvent = eventFunction(async () => createHandler(await buildRuntime()).consume);
export const flushEvents = eventFunction(async () => createHandler(await buildRuntime()).flush);
