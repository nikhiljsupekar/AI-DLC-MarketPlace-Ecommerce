import { createApp } from './kernel/app.mjs';
import { createRuntime, eventFunction, httpFunction, importModule } from './kernel/runtime.mjs';
import { flushOutbox } from './kernel/outbox.mjs';
import { createCatalogueService } from './service.mjs';
import { createAuditPort, createDirectoryPort, createStorageSigner } from './ports.mjs';
import { buildRoutes } from './routes.mjs';

// Entry points of the Catalogue Service on Cloud Run functions: `api` (HTTP) and `flushEvents` (scheduled outbox run).
export function createHandler(runtime, ports) {
  const env = runtime.env;
  const audit = runtime.audit || createAuditPort(runtime.clientFor(env.AUDIT_SERVICE_URL));
  const directory = runtime.directory || createDirectoryPort(runtime.clientFor(env.ACCOUNT_SERVICE_URL));
  const config = { currency: env.MARKETPLACE_CURRENCY, photoLinkSeconds: Number(env.PHOTO_LINK_TTL_SECONDS), imageBaseUrl: env.IMAGE_PUBLIC_BASE_URL };
  const service = createCatalogueService({ ...runtime, ...ports, audit, directory, config });
  const app = createApp({ allowedOrigins: runtime.env.CORS_ALLOWED_ORIGINS, routes: buildRoutes(service, runtime.store), store: runtime.store, log: runtime.log, clock: runtime.clock, makeId: runtime.makeId, internalCallers: runtime.internalCallers });
  return { app, service, flush: () => flushOutbox(runtime) };
}

// The signed-link port is built from the Cloud Storage client and the bucket of the environment on the first request.
export async function buildPorts(runtime, importer) {
  const { Storage } = await importer('@google-cloud/storage');
  return { signer: createStorageSigner({ bucket: new Storage().bucket(runtime.env.IMAGE_BUCKET_NAME), clock: runtime.clock }) };
}

export const buildRuntime = () => createRuntime({ env: process.env, importer: importModule, fetchImpl: fetch, sink: console.log });
export const wire = async () => { const runtime = await buildRuntime(); return createHandler(runtime, await buildPorts(runtime, importModule)); };
export const api = httpFunction(async () => (await wire()).app);
export const flushEvents = eventFunction(async () => (await wire()).flush);
