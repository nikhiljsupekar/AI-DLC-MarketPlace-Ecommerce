// Local stand-in of the ordering-service: the real handler with in-memory stores. Dry runs only (never evidence from Test or Perf).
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
  log: createLogger('ordering-service', () => {}),
  clock: systemClock,
  makeId: newId,
  internalCallers: ['caller@marketplace.test'],
  env: {},
};
// The Catalogue, Inventory, Settlement and Payment services and Cloud KMS are replaced by in-memory fakes:
// listings are seeded under /__seed/listings_fake/<id> and stock under /__seed/stock_fake/<id>.
import { ApiError } from '../src/kernel/errors.mjs';

runtime.env = { MARKETPLACE_CURRENCY: 'EUR' };
const missing = () => new ApiError(404, 'The resource does not exist', {});
runtime.services = {
  catalogue: {
    snapshot: async (id) => {
      const listing = await store.get('listings_fake', id);
      if (!listing) throw missing();
      return listing;
    },
  },
  inventory: {
    availability: async (id) => {
      const stock = await store.get('stock_fake', id);
      if (!stock) throw missing();
      return { listing_id: id, available_quantity: stock.available_quantity };
    },
    reserve: async ({ reference, lines }) => {
      if (await store.get('reservations_fake', reference)) return { reference, status: 'reserved' };
      for (const line of lines) {
        const stock = await store.get('stock_fake', line.listing_id);
        if (!stock || stock.available_quantity < line.quantity) throw new ApiError(409, 'The request conflicts with the current state of the resource', { max_available_quantity: stock ? stock.available_quantity : 0 });
      }
      for (const line of lines) {
        const stock = await store.get('stock_fake', line.listing_id);
        await store.set('stock_fake', line.listing_id, { ...stock, available_quantity: stock.available_quantity - line.quantity });
      }
      await store.set('reservations_fake', reference, { id: reference, lines, status: 'reserved' });
      return { reference, status: 'reserved' };
    },
    release: async (reference) => {
      const reservation = await store.get('reservations_fake', reference);
      if (!reservation || reservation.status !== 'reserved') return { reference };
      for (const line of reservation.lines) {
        const stock = await store.get('stock_fake', line.listing_id);
        await store.set('stock_fake', line.listing_id, { ...stock, available_quantity: stock.available_quantity + line.quantity });
      }
      await store.set('reservations_fake', reference, { ...reservation, status: 'released' });
      return { reference };
    },
    sell: async (reference) => {
      const reservation = await store.get('reservations_fake', reference);
      await store.set('reservations_fake', reference, { ...reservation, status: 'sold' });
      return { reference };
    },
  },
  settlement: { currentRate: async () => ({ rate_percent: 10, commission_id: null, effective_from: null }) },
  payments: {
    start: async (p) => ({ payment_id: p.order_reference, payment_status: 'pending', hosted_payment_url: `https://hosted.example.test/pay/${p.order_reference}`, expires_at: new Date(Date.now() + 1800000).toISOString(), total_minor: p.amount_minor, currency: p.currency }),
  },
};
const ports = { cipher: { encrypt: async (text) => `enc:${Buffer.from(text).toString('hex')}`, decrypt: async (encoded) => Buffer.from(encoded.slice(4), 'hex').toString('utf8') } };

const port = Number(process.env.PORT || 8080);
const handler = createHandler(runtime, ports);


await startStandIn({ app: handler.app, consume: handler.consume, store, port, rateLimitPerMinute: Number(process.env.LOCAL_RATE_LIMIT_PER_MINUTE || 100000) });
console.log(`ordering-service stand-in listening on ${port}`);
