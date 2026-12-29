// Local stand-in of the notification-service: the real handler with in-memory stores. Dry runs only (never evidence from Test or Perf).
// Usage: npm run start:local   (PORT, default 8080; LOCAL_RATE_LIMIT_PER_MINUTE, default 100000)
import { createHandler } from '../src/handler.mjs';
import { createMemoryStore } from '../src/kernel/memory-store.mjs';
import { createMemoryPublisher } from '../src/kernel/events.mjs';
import { createLogger } from '../src/kernel/log.mjs';
import { newId, systemClock } from '../src/kernel/util.mjs';
import { startStandIn } from './stand-in.mjs';

const store = createMemoryStore();
const runtime = {
  store,
  publisher: createMemoryPublisher({ clock: systemClock, makeId: newId }),
  log: createLogger('notification-service', () => {}),
  clock: systemClock,
  makeId: newId,
  internalCallers: ['caller@marketplace.test'],
  env: {},
};
// The task queue delivers at once, the email channel and the account directory are in-memory fakes.
const ports = {
  queue: { enqueue: async (id) => { setTimeout(() => handler.service.deliver(id).catch(() => {}), 5); } },
  channel: { send: async (message) => { await store.set('sent_fake', `${Date.now()}-${Math.random()}`, message); } },
  directory: { contactOf: async (id) => ({ email: `${id}@example.test` }) },
};

const port = Number(process.env.PORT || 8080);
const handler = createHandler(runtime, ports);


await startStandIn({ app: handler.app, consume: handler.consume, store, port, rateLimitPerMinute: Number(process.env.LOCAL_RATE_LIMIT_PER_MINUTE || 100000) });
console.log(`notification-service stand-in listening on ${port}`);
