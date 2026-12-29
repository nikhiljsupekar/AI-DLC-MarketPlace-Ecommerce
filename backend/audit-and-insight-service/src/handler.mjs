import { createApp } from './kernel/app.mjs';
import { createRuntime, eventFunction, httpFunction, importModule } from './kernel/runtime.mjs';
import { flushOutbox } from './kernel/outbox.mjs';
import { createAuditService } from './service.mjs';
import { buildRoutes } from './routes.mjs';

// Entry points of the Audit and Insight Service on Cloud Run functions: `api` (HTTP), `onEvent` (event bus push),
// `flushEvents` (scheduled outbox run) and `purgeAudit` (scheduled run that removes entries older than 12 months).
export function createHandler(runtime) {
  const service = createAuditService(runtime);
  const app = createApp({ allowedOrigins: runtime.env.CORS_ALLOWED_ORIGINS, routes: buildRoutes(service, runtime.store), store: runtime.store, log: runtime.log, clock: runtime.clock, makeId: runtime.makeId, internalCallers: runtime.internalCallers });
  return { app, service, consume: service.consume, flush: () => flushOutbox(runtime), purge: service.purgeExpired };
}

export const buildRuntime = () => createRuntime({ env: process.env, importer: importModule, fetchImpl: fetch, sink: console.log });
export const api = httpFunction(async () => createHandler(await buildRuntime()).app);
export const onEvent = eventFunction(async () => createHandler(await buildRuntime()).consume);
export const flushEvents = eventFunction(async () => createHandler(await buildRuntime()).flush);
export const purgeAudit = eventFunction(async () => createHandler(await buildRuntime()).purge);
