import { createApp } from './kernel/app.mjs';
import { createRuntime, eventFunction, httpFunction, importModule } from './kernel/runtime.mjs';
import { flushOutbox } from './kernel/outbox.mjs';
import { sleep } from './kernel/util.mjs';
import { createOrderingService } from './service.mjs';
import { createCataloguePort, createInventoryPort, createKmsCipher, createPaymentsPort, createSettlementPort } from './ports.mjs';
import { buildRoutes } from './routes.mjs';

// Entry points of the Ordering Service on Cloud Run: `api` (HTTP), `onEvent` (payment, delivery and request events), `flushEvents` (scheduled outbox run)
// and `expireCheckouts` (scheduled run that releases the stock of checkouts whose payment never answered).
export function createHandler(runtime, ports) {
  const env = runtime.env;
  const clients = runtime.services || {
    catalogue: createCataloguePort(runtime.clientFor(env.CATALOGUE_SERVICE_URL)),
    inventory: createInventoryPort(runtime.clientFor(env.INVENTORY_SERVICE_URL)),
    settlement: createSettlementPort(runtime.clientFor(env.SETTLEMENT_SERVICE_URL)),
    payments: createPaymentsPort(runtime.clientFor(env.PAYMENT_SERVICE_URL)),
  };
  const service = createOrderingService({ ...runtime, ...ports, ...clients, sleeper: sleep, config: { currency: env.MARKETPLACE_CURRENCY } });
  const app = createApp({ allowedOrigins: runtime.env.CORS_ALLOWED_ORIGINS, routes: buildRoutes(service, runtime.store), store: runtime.store, log: runtime.log, clock: runtime.clock, makeId: runtime.makeId, internalCallers: runtime.internalCallers });
  return { app, service, consume: service.consume, flush: () => flushOutbox(runtime), expire: service.expireCheckouts };
}

// The key service port is built from the Cloud KMS client on the first request.
export async function buildPorts(runtime, importer) {
  const { KeyManagementServiceClient } = await importer('@google-cloud/kms');
  return { cipher: createKmsCipher({ client: new KeyManagementServiceClient(), keyName: runtime.env.KMS_KEY_NAME }) };
}

export const buildRuntime = () => createRuntime({ env: process.env, importer: importModule, fetchImpl: fetch, sink: console.log });
export const wire = async () => { const runtime = await buildRuntime(); return createHandler(runtime, await buildPorts(runtime, importModule)); };
export const api = httpFunction(async () => (await wire()).app);
export const onEvent = eventFunction(async () => (await wire()).consume);
export const flushEvents = eventFunction(async () => (await wire()).flush);
export const expireCheckouts = eventFunction(async () => (await wire()).expire);
