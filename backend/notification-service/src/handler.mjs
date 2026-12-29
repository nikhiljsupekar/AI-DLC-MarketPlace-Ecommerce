import { createApp } from './kernel/app.mjs';
import { createRuntime, eventFunction, httpFunction, importModule } from './kernel/runtime.mjs';
import { createNotificationService } from './service.mjs';
import { createDirectoryPort, createEmailChannel, createTaskQueue } from './ports.mjs';
import { buildRoutes } from './routes.mjs';

// Entry points of the Notification Service on Cloud Run functions: `api` (HTTP, including the internal delivery route),
// `onEvent` (event bus push) and `sweepNotifications` (scheduled run that queues notifications whose task was never created).
export function createHandler(runtime, ports) {
  const service = createNotificationService({ ...runtime, ...ports });
  const app = createApp({ allowedOrigins: runtime.env.CORS_ALLOWED_ORIGINS, routes: buildRoutes(service, runtime.store), store: runtime.store, log: runtime.log, clock: runtime.clock, makeId: runtime.makeId, internalCallers: runtime.internalCallers });
  return { app, service, consume: service.consume, sweep: service.sweepQueued };
}

// The cloud ports are built from the environment and the Cloud Tasks client on the first request.
export async function buildPorts(runtime, importer) {
  const { CloudTasksClient } = await importer('@google-cloud/tasks');
  const env = runtime.env;
  return {
    queue: createTaskQueue({ client: new CloudTasksClient(), queuePath: env.TASKS_QUEUE_PATH, targetUrl: env.SELF_BASE_URL, serviceAccountEmail: env.TASKS_INVOKER_EMAIL }),
    channel: createEmailChannel({ fetchImpl: runtime.fetchImpl, gatewayUrl: env.EMAIL_GATEWAY_URL }),
    directory: createDirectoryPort(runtime.clientFor(env.ACCOUNT_SERVICE_URL)),
  };
}

export const buildRuntime = () => createRuntime({ env: process.env, importer: importModule, fetchImpl: fetch, sink: console.log });
export const wire = async () => { const runtime = await buildRuntime(); return createHandler(runtime, await buildPorts(runtime, importModule)); };
export const api = httpFunction(async () => (await wire()).app);
export const onEvent = eventFunction(async () => (await wire()).consume);
export const sweepNotifications = eventFunction(async () => (await wire()).sweep);
