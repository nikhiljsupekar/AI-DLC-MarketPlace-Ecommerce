import { vi } from 'vitest';
import { ApiProblem } from '../../src/shared/api-core.js';
import { createApi } from '../../src/api.js';

export const jwt = (claims) => `h.${btoa(JSON.stringify(claims)).replace(/\+/g, '-').replace(/\//g, '_')}.s`;
export const FUTURE = Math.floor(Date.now() / 1000) + 3600;


export function memoryStorage() {
  const data = new Map();
  return { getItem: (k) => (data.has(k) ? data.get(k) : null), setItem: (k, v) => data.set(k, v), removeItem: (k) => data.delete(k) };
}

const EMPTY = {
  listCategories: { items: [] }, listListings: { items: [] }, listSellerOrders: { items: [] }, listRequests: { items: [] }, listPayoutStatements: { items: [] },
  listSellerApplications: { items: [] }, listDisputes: { items: [] }, listCommissions: { items: [] },
};

// The services of the console with test doubles: every operation is a mock that answers an empty page or `{}` until a test sets it.
export function makeServices({ roles = ['seller'], signedIn = true, api = {} } = {}) {
  const storage = memoryStorage();
  const names = Object.keys(createApi(() => null));
  const doubles = Object.fromEntries(names.map((n) => [n, vi.fn(async () => EMPTY[n] || {})]));
  if (signedIn) storage.setItem('marketplace.token', jwt({ sub: 'user-1', roles, exp: FUTURE }));
  const session = {
    get token() { return storage.getItem('marketplace.token'); },
    set: (t) => storage.setItem('marketplace.token', t),
    clear: () => storage.removeItem('marketplace.token'),
    claims: () => (storage.getItem('marketplace.token') === null ? null : { sub: 'user-1', roles, exp: FUTURE }),
    roles: () => (storage.getItem('marketplace.token') === null ? [] : roles),
  };
  return {
    config: { currency: 'EUR' },
    session,
    storage,
    api: { ...doubles, ...api },
    upload: vi.fn(async () => ({ ok: true })),
    now: () => new Date('2026-10-14T10:00:00Z'),
    signInAddress: () => 'https://shop.example.test/#/sign-in?return=https%3A%2F%2Fconsole.example.test%2F',
  };
}

export const problem = (status, detail, extra = {}) => new ApiProblem(status, { title: detail, detail, ...extra });
export const listing = (id, over = {}) => ({
  listing_id: id, seller_id: 'seller-a', status: 'draft', version: 1, missing_fields: ['photos'], photos: [], created_at: '2026-10-01T09:00:00Z', updated_at: '2026-10-02T09:00:00Z',
  title: `Lamp ${id}`, description: 'A lamp', category_id: 'c1', price_minor: 2500, currency: 'EUR', stock_quantity: 3, ...over,
});
export const page = (items, extra = {}) => ({ items, ...extra });
