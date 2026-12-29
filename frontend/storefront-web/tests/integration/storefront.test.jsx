import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import { NotAllowed, ProductCards } from '../../src/components.jsx';
import { ApiProblem } from '../../src/shared/api-core.js';
import { buildServices } from '../../src/services.js';

// Integration tests of the storefront against the API of the environment under test (API_BASE_URL) with the token of a synthetic customer.
// A case that cannot run (no token) is skipped and shown as skipped, never as passed. A dry run against a local stand-in is never evidence from Test.
const env = process.env;
const memory = () => {
  const data = new Map();
  return { getItem: (k) => (data.has(k) ? data.get(k) : null), setItem: (k, v) => data.set(k, v), removeItem: (k) => data.delete(k) };
};
function servicesFor(token) {
  if (!env.API_BASE_URL) throw new Error('API_BASE_URL is not set: point it at the environment under test');
  const storage = memory();
  if (token) storage.setItem('marketplace.token', token);
  const win = { __CONFIG__: { apiBaseUrl: env.API_BASE_URL }, sessionStorage: storage, fetch: (...args) => fetch(...args), crypto, location: { origin: 'https://shop.example.test', assign: () => {} } };
  return buildServices(win, {});
}

describe('Storefront Web against the API', () => {
  test('TC-03-07 Storefront Web uses listCategories on dev: the categories and their extra fields are data', async (ctx) => {
    if (!env.TOKEN_CUSTOMER_A) ctx.skip();
    const { api } = servicesFor(env.TOKEN_CUSTOMER_A);
    const page = await api.listCategories({ page_size: 50 });
    expect(Array.isArray(page.items)).toBe(true);
    for (const c of page.items) {
      expect(typeof c.category_id).toBe('string');
      expect(typeof c.name).toBe('string');
    }
  });

  test('TC-03-168 Storefront Web calls the dev API with the session token and renders the response; a role without access is shown the not-allowed screen', async (ctx) => {
    if (!env.TOKEN_CUSTOMER_A || !env.TOKEN_OPERATOR) ctx.skip();
    const customer = servicesFor(env.TOKEN_CUSTOMER_A).api;
    const products = await customer.listProducts({ page_size: 24 });
    expect(typeof products.total_count).toBe('number');
    if (products.items.length > 0) {
      const html = renderToStaticMarkup(<ProductCards items={products.items} />);
      expect(html).toContain(products.items[0].title.replace(/&/g, '&amp;'));
    }
    const orders = await customer.listOrders({ page_size: 5 });
    expect(Array.isArray(orders.items)).toBe(true);
    const denied = await servicesFor(env.TOKEN_OPERATOR).api.listOrders({ page_size: 5 }).catch((error) => error);
    expect(denied).toBeInstanceOf(ApiProblem);
    expect(denied.status).toBe(403);
    expect(renderToStaticMarkup(<NotAllowed />)).toContain('You cannot open this page');
  });
});
