import { createApp } from './kernel/app.mjs';
import { createRuntime, eventFunction, httpFunction, importModule } from './kernel/runtime.mjs';
import { flushOutbox } from './kernel/outbox.mjs';
import { createReputationService } from './service.mjs';
import { createOrderingPort } from './ports.mjs';
import { buildRoutes } from './routes.mjs';

// Entry points of the Reputation Service on Cloud Run functions: `api` (HTTP) and `flushEvents` (scheduled outbox run).
// The service consumes no event: it asks the Ordering Service about the order when a rating arrives.
export function createHandler(runtime) {
  const ordering = runtime.ordering || createOrderingPort(runtime.clientFor(runtime.env.ORDERING_SERVICE_URL));
  const service = createReputationService({ ...runtime, ordering });
  const app = createApp({ allowedOrigins: runtime.env.CORS_ALLOWED_ORIGINS, routes: buildRoutes(service), store: runtime.store, log: runtime.log, clock: runtime.clock, makeId: runtime.makeId, internalCallers: runtime.internalCallers });
  return { app, service, flush: () => flushOutbox(runtime) };
}

export const buildRuntime = () => createRuntime({ env: process.env, importer: importModule, fetchImpl: fetch, sink: console.log });
export const api = httpFunction(async () => createHandler(await buildRuntime()).app);
export const flushEvents = eventFunction(async () => createHandler(await buildRuntime()).flush);
