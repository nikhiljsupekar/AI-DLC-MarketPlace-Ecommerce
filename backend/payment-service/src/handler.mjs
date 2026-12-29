import { createApp } from './kernel/app.mjs';
import { createRuntime, eventFunction, httpFunction, importModule } from './kernel/runtime.mjs';
import { flushOutbox } from './kernel/outbox.mjs';
import { createPaymentService } from './service.mjs';
import { createProviderGateway } from './ports.mjs';
import { buildRoutes } from './routes.mjs';

// Entry points of the Payment Service on Cloud Run functions: `api` (HTTP), `onEvent` (event bus push), `flushEvents` (scheduled outbox run)
// and `reconcilePayments` (scheduled run: asks the provider for unknown outcomes and repeats refunds kept for repair).
export function createHandler(runtime) {
  const env = runtime.env;
  const provider = runtime.provider || createProviderGateway({ fetchImpl: runtime.fetchImpl, baseUrl: env.PAYMENT_PROVIDER_URL, apiKey: env.PAYMENT_PROVIDER_API_KEY, timeoutMs: Number(env.PROVIDER_TIMEOUT_MS) });
  const service = createPaymentService({ ...runtime, provider, signingSecret: env.PAYMENT_SIGNING_SECRET });
  const app = createApp({ allowedOrigins: runtime.env.CORS_ALLOWED_ORIGINS, routes: buildRoutes(service), store: runtime.store, log: runtime.log, clock: runtime.clock, makeId: runtime.makeId, internalCallers: runtime.internalCallers });
  return { app, service, consume: service.consume, flush: () => flushOutbox(runtime), reconcile: service.reconcile };
}

export const buildRuntime = () => createRuntime({ env: process.env, importer: importModule, fetchImpl: fetch, sink: console.log });
export const api = httpFunction(async () => createHandler(await buildRuntime()).app);
export const onEvent = eventFunction(async () => createHandler(await buildRuntime()).consume);
export const flushEvents = eventFunction(async () => createHandler(await buildRuntime()).flush);
export const reconcilePayments = eventFunction(async () => createHandler(await buildRuntime()).reconcile);
