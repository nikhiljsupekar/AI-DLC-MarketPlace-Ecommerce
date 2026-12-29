// Local stand-in of the returns-and-disputes-service: the real handler with in-memory stores. Dry runs only (never evidence from Test or Perf).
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
  log: createLogger('returns-and-disputes-service', () => {}),
  clock: systemClock,
  makeId: newId,
  internalCallers: ['caller@marketplace.test'],
  env: {},
};
// The Ordering, Payment and Audit services are replaced by in-memory fakes; orders are seeded under /__seed/orders_fake/<id>.
import { ApiError } from '../src/kernel/errors.mjs';

runtime.env = { AGENT_REFUND_LIMIT_MINOR: '0' };
runtime.services = {
  ordering: {
    getOrder: async (id) => {
      const order = await store.get('orders_fake', id);
      if (!order) throw new ApiError(404, 'The resource does not exist', {});
      return order;
    },
  },
  payments: { refund: async () => ({}) },
  audit: { record: async () => ({}) },
};

const port = Number(process.env.PORT || 8080);
const handler = createHandler(runtime);

await startStandIn({ app: handler.app, consume: handler.consume, store, port, rateLimitPerMinute: Number(process.env.LOCAL_RATE_LIMIT_PER_MINUTE || 100000) });
console.log(`returns-and-disputes-service stand-in listening on ${port}`);
