// Local stand-in of the settlement-service: the real handler with in-memory stores. Dry runs only (never evidence from Test or Perf).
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
  log: createLogger('settlement-service', () => {}),
  clock: systemClock,
  makeId: newId,
  internalCallers: ['caller@marketplace.test'],
  env: {},
};
// The audit service is replaced by a fake that accepts every entry; the settings are the documented assumptions.
runtime.env = { DEFAULT_COMMISSION_PERCENT: '10', PAYOUT_DELAY_DAYS: '14', MARKETPLACE_CURRENCY: 'EUR' };
runtime.audit = { record: async () => ({}) };

const port = Number(process.env.PORT || 8080);
const handler = createHandler(runtime);

await startStandIn({ app: handler.app, consume: handler.consume, store, port, rateLimitPerMinute: Number(process.env.LOCAL_RATE_LIMIT_PER_MINUTE || 100000) });
console.log(`settlement-service stand-in listening on ${port}`);
