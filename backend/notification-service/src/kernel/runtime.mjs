import { createFirestoreStore } from './firestore-store.mjs';
import { createPublisher, decodeEvent } from './events.mjs';
import { createLogger } from './log.mjs';
import { systemClock, newId } from './util.mjs';
import { createClient, metadataTokenSource } from './client.mjs';
import { parseList } from './claims.mjs';

export const importModule = (name) => import(name);

// Builds the cloud wiring from environment variables on the first request (Twelve-Factor config); nothing is read at import time.
export async function createRuntime({ env, importer, fetchImpl, sink }) {
  const { Firestore } = await importer('@google-cloud/firestore');
  const { PubSub } = await importer('@google-cloud/pubsub');
  const db = new Firestore({ projectId: env.GCP_PROJECT_ID, databaseId: env.FIRESTORE_DATABASE_ID });
  const pubsub = new PubSub({ projectId: env.GCP_PROJECT_ID });
  const clock = systemClock;
  const makeId = newId;
  return {
    store: createFirestoreStore(db),
    publisher: createPublisher({ pubsub, prefix: env.EVENT_TOPIC_PREFIX, clock, makeId }),
    log: createLogger(env.SERVICE_NAME, sink),
    clock,
    makeId,
    internalCallers: parseList(env.INTERNAL_CALLER_EMAILS),
    clientFor: (baseUrl) => createClient({ baseUrl, fetchImpl, tokenSource: metadataTokenSource(fetchImpl) }),
    env,
    fetchImpl,
  };
}

function once(factory) {
  let pending;
  return () => {
    if (!pending) pending = factory();
    return pending;
  };
}

// Functions Framework HTTP adapter: framework-neutral request in, response out.
export function httpFunction(buildApp) {
  const getApp = once(buildApp);
  return async (req, res) => {
    const app = await getApp();
    const raw = req.rawBody === undefined ? undefined : req.rawBody.toString('utf8');
    const out = await app.handle({ method: req.method, path: req.path, query: req.query, headers: req.headers, rawBody: raw });
    res.status(out.status).set(out.headers);
    if (out.body === undefined) res.end();
    else res.send(JSON.stringify(out.body));
  };
}

// Pub/Sub push adapter: the push subscription posts { message: { data }, subscription } with an identity token; a failure answers 500 so the message is delivered
// again and goes to the dead-letter topic after the planned number of attempts.
export function eventFunction(buildConsumer) {
  const getConsumer = once(buildConsumer);
  return async (req, res) => {
    const consumer = await getConsumer();
    await consumer(decodeEvent({ data: JSON.parse(req.rawBody.toString('utf8')) }));
    res.status(204).end();
  };
}
