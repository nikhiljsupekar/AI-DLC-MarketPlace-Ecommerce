import { createApp } from './kernel/app.mjs';
import { createRuntime, eventFunction, httpFunction, importModule } from './kernel/runtime.mjs';
import { createDiscoveryService, createStoreSearch } from './service.mjs';
import { buildRoutes } from './routes.mjs';

// Entry points of the Discovery Service on Cloud Run: `api` (HTTP) and `onEvent` (event bus push: listing, stock and rating events).
// `runtime.search` replaces the keyword matching with a search product when NFR-2 is not met (ADR-0005, decision rule of the QA strategy).
export function createHandler(runtime) {
  const env = runtime.env;
  const config = { searchLimitMs: Number(env.SEARCH_TIME_LIMIT_MS) };
  const search = runtime.search || createStoreSearch(runtime.store);
  const service = createDiscoveryService({ ...runtime, search, config, setTimer: runtime.setTimer || setTimeout, clearTimer: runtime.clearTimer || clearTimeout });
  const app = createApp({ allowedOrigins: runtime.env.CORS_ALLOWED_ORIGINS, routes: buildRoutes(service), store: runtime.store, log: runtime.log, clock: runtime.clock, makeId: runtime.makeId, internalCallers: runtime.internalCallers });
  return { app, service, consume: service.consume };
}

export const buildRuntime = () => createRuntime({ env: process.env, importer: importModule, fetchImpl: fetch, sink: console.log });
export const api = httpFunction(async () => createHandler(await buildRuntime()).app);
export const onEvent = eventFunction(async () => createHandler(await buildRuntime()).consume);
