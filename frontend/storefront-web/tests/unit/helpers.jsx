import { vi } from 'vitest';
import { ApiProblem } from '../../src/shared/api-core.js';
import { createApi } from '../../src/api.js';

export const jwt = (claims) => `h.${btoa(JSON.stringify(claims)).replace(/\+/g, '-').replace(/\//g, '_')}.s`;
export const FUTURE = Math.floor(Date.now() / 1000) + 3600;

export function memoryStorage() {
  const data = new Map();
  return { getItem: (k) => (data.has(k) ? data.get(k) : null), setItem: (k, v) => data.set(k, v), removeItem: (k) => data.delete(k) };
}

// The services of the application with test doubles: every operation of the API is a mock that answers `{}` until a test sets it.
export function makeServices({ roles = ['customer'], signedIn = true, api = {} } = {}) {
  const storage = memoryStorage();
  const names = Object.keys(createApi(() => null));
  const empty = { listCategories: { items: [] }, listProducts: { items: [], total_count: 0 }, listOrders: { items: [] }, listRequests: { items: [] } };
  const doubles = Object.fromEntries(names.map((n) => [n, vi.fn(async () => empty[n] || {})]));
  const token = jwt({ sub: 'customer-a', roles, exp: FUTURE });
  if (signedIn) storage.setItem('marketplace.token', token);
  const session = {
    get token() { return storage.getItem('marketplace.token'); },
    set: (t) => storage.setItem('marketplace.token', t),
    clear: () => storage.removeItem('marketplace.token'),
    claims: () => (storage.getItem('marketplace.token') === null ? null : { sub: 'customer-a', roles, exp: FUTURE }),
    roles: () => (storage.getItem('marketplace.token') === null ? [] : roles),
  };
  return {
    config: { currency: 'EUR' },
    session,
    storage,
    api: { ...doubles, ...api },
    identity: { signIn: vi.fn(async () => jwt({ sub: 'customer-a', roles: ['customer'], exp: FUTURE })) },
    navigate: vi.fn(),
    origin: 'https://shop.example.test',
  };
}

export const problem = (status, detail, extra = {}) => new ApiProblem(status, { title: detail, detail, ...extra });
export const product = (id, over = {}) => ({
  product_id: id, title: `Lamp ${id}`, description: 'A bright lamp', category_id: 'c1', category_name: 'Lamps', price_minor: 2500, currency: 'EUR', available_quantity: 5,
  seller: { seller_id: 's1', display_name: 'Ada Lamps' }, photos: [{ url: `https://images.example.test/${id}.png`, alt_text: `Photo of ${id}` }], published_at: '2026-10-14T09:00:00Z', ...over,
});
export const cartWith = (lines) => ({
  cart_id: 'cart1', customer_id: 'customer-a', currency: 'EUR', updated_at: '2026-10-14T09:00:00Z',
  groups: lines.length === 0 ? [] : [{ seller_id: 's1', seller_name: 'Ada Lamps', lines, subtotal_minor: lines.reduce((s, l) => s + l.line_total_minor, 0) }],
  total_minor: lines.reduce((s, l) => s + l.line_total_minor, 0),
});
export const line = (id, quantity = 2) => ({ item_id: `i-${id}`, listing_id: id, title: `Lamp ${id}`, quantity, unit_price_minor: 2500, line_total_minor: 2500 * quantity });
export const order = (over = {}) => ({
  order_id: 'o1', order_number: 'ORD-00000001', customer_id: 'customer-a', status: 'shipped', total_minor: 5000, currency: 'EUR', placed_at: '2026-10-10T09:00:00Z',
  lines: [{ seller_id: 's1', listing_id: 'l1', title: 'Lamp l1', quantity: 2, unit_price_minor: 2500, line_total_minor: 5000 }],
  delivery_address: { recipient_name: 'Cy', line1: '1 Test Street', city: 'Testville', postal_code: '1000 AA', country: 'NL' },
  shipments: [{ seller_order_id: 'so1', carrier: 'PostCo', tracking_reference: 'PC123', shipped_at: '2026-10-11T09:00:00Z' }],
  history: [{ status: 'paid', at: '2026-10-10T09:00:00Z' }, { status: 'shipped', at: '2026-10-11T09:00:00Z' }], ...over,
});
