import { randomInt } from 'node:crypto';
import { createApp } from './kernel/app.mjs';
import { createRuntime, eventFunction, httpFunction, importModule } from './kernel/runtime.mjs';
import { flushOutbox } from './kernel/outbox.mjs';
import { createAccountService } from './service.mjs';
import { createAuditPort, createEmailChannel, createIdentityPort, createKmsCipher } from './ports.mjs';
import { buildRoutes } from './routes.mjs';

// Entry points of the Account and Seller Service on Cloud Run functions: `api` (HTTP), `flushEvents` (scheduled outbox run) and
// `processDeletions` (scheduled run that carries out verified deletion requests). The sign-in check (`/internal/v1/sign-in-checks`) is called by the
// Identity Platform blocking function before a token is issued.
export const sixDigitCode = () => String(randomInt(0, 1000000)).padStart(6, '0');

export function createHandler(runtime, ports) {
  const env = runtime.env;
  const audit = runtime.audit || createAuditPort(runtime.clientFor(env.AUDIT_SERVICE_URL));
  const config = { expectedDecisionDays: Number(env.EXPECTED_DECISION_DAYS) };
  const service = createAccountService({ ...runtime, ...ports, audit, randomCode: runtime.randomCode || sixDigitCode, config });
  const app = createApp({ allowedOrigins: runtime.env.CORS_ALLOWED_ORIGINS, routes: buildRoutes(service, runtime.store), store: runtime.store, log: runtime.log, clock: runtime.clock, makeId: runtime.makeId, internalCallers: runtime.internalCallers });
  return { app, service, flush: () => flushOutbox(runtime), deletions: service.processDeletions };
}

// The cloud ports are built from the environment, the Admin SDK and the Cloud KMS client on the first request.
export async function buildPorts(runtime, importer) {
  const { initializeApp } = await importer('firebase-admin/app');
  const { getAuth } = await importer('firebase-admin/auth');
  const { KeyManagementServiceClient } = await importer('@google-cloud/kms');
  const env = runtime.env;
  return {
    identity: createIdentityPort(getAuth(initializeApp({ projectId: env.GCP_PROJECT_ID }))),
    cipher: createKmsCipher({ client: new KeyManagementServiceClient(), keyName: env.KMS_KEY_NAME }),
    mailer: createEmailChannel({ fetchImpl: runtime.fetchImpl, gatewayUrl: env.EMAIL_GATEWAY_URL, devMailSink: env.DEV_MAIL_TO_LOG === 'true' && !env.EMAIL_GATEWAY_URL ? console.log : undefined }),
  };
}

export const buildRuntime = () => createRuntime({ env: process.env, importer: importModule, fetchImpl: fetch, sink: console.log });
export const wire = async () => { const runtime = await buildRuntime(); return createHandler(runtime, await buildPorts(runtime, importModule)); };
export const api = httpFunction(async () => (await wire()).app);
export const flushEvents = eventFunction(async () => (await wire()).flush);
export const processDeletions = eventFunction(async () => (await wire()).deletions);
