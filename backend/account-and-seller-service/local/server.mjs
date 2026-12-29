// Local stand-in of the account-and-seller-service: the real handler with in-memory stores. Dry runs only (never evidence from Test or Perf).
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
  log: createLogger('account-and-seller-service', () => {}),
  clock: systemClock,
  makeId: newId,
  internalCallers: ['caller@marketplace.test'],
  env: {},
};
// Identity Platform, the email channel, Cloud KMS and the audit service are replaced by in-memory fakes; the verification code is always 123456.
runtime.env = { EXPECTED_DECISION_DAYS: '3' };
runtime.randomCode = () => '123456';
runtime.audit = { record: async () => ({}) };
const ports = {
  identity: { createUser: async () => {}, markVerified: async () => {}, deleteUser: async () => {} },
  mailer: { send: async (message) => { await store.set('sent_fake', `${Date.now()}-${Math.random()}`, message); } },
  cipher: { encrypt: async (text) => `enc:${Buffer.from(text).toString('hex')}` },
};

const port = Number(process.env.PORT || 8080);
const handler = createHandler(runtime, ports);


await startStandIn({ app: handler.app, consume: handler.consume, store, port, rateLimitPerMinute: Number(process.env.LOCAL_RATE_LIMIT_PER_MINUTE || 100000) });
console.log(`account-and-seller-service stand-in listening on ${port}`);
