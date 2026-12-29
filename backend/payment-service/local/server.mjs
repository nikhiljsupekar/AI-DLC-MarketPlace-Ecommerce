// Local stand-in of the payment-service: the real handler with in-memory stores. Dry runs only (never evidence from Test or Perf).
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
  log: createLogger('payment-service', () => {}),
  clock: systemClock,
  makeId: newId,
  internalCallers: ['caller@marketplace.test'],
  env: {},
};
// The payment provider is replaced by a fake that issues hosted-page addresses and accepts refunds.
runtime.env = { PAYMENT_SIGNING_SECRET: process.env.PAYMENT_SIGNING_SECRET || 'local-signing-secret' };
runtime.provider = {
  startSession: async (r) => ({ provider_reference: `prov_${r.reference}`, hosted_url: `https://hosted.example.test/pay/${r.reference}`, expires_at: new Date(Date.now() + 1800000).toISOString() }),
  lookup: async () => ({ found: false }),
  refund: async () => {},
};

const port = Number(process.env.PORT || 8080);
const handler = createHandler(runtime);

await startStandIn({ app: handler.app, consume: handler.consume, store, port, rateLimitPerMinute: Number(process.env.LOCAL_RATE_LIMIT_PER_MINUTE || 100000) });
console.log(`payment-service stand-in listening on ${port}`);
