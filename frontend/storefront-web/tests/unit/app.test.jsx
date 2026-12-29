import { readFileSync } from 'node:fs';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { App, ROUTES } from '../../src/App.jsx';
import { NotAllowed } from '../../src/components.jsx';
import { createApi } from '../../src/api.js';
import { buildServices, createIdentity, readConfig } from '../../src/services.js';
import { cartWith, jwt, FUTURE, makeServices, product } from './helpers.jsx';

beforeEach(() => { window.location.hash = ''; });
afterEach(() => { window.location.hash = ''; });

const go = async (path) => { await act(async () => { window.location.hash = path; }); };

describe('Storefront Web algorithm', () => {
  test('TC-03-162 step 1: the address resolves to a storefront screen and a screen that needs a customer sends a visitor to sign in and brings them back', async () => {
    expect(ROUTES.length).toBe(12);
    const visitor = makeServices({ signedIn: false, api: { listCategories: vi.fn(async () => ({ items: [] })), listProducts: vi.fn(async () => ({ items: [], total_count: 0 })) } });
    render(<App services={visitor} />);
    expect((await screen.findAllByRole('main'))[0].getAttribute('data-screen')).toBe('SCR-01');
    await go('/orders/o1');
    await waitFor(() => expect(window.location.hash).toBe(`#/sign-in?return=${encodeURIComponent('/orders/o1')}`));
    expect((await screen.findByRole('main')).getAttribute('data-screen')).toBe('SCR-05');
    await go('/search?q=lamp');
    expect((await screen.findByRole('main')).getAttribute('data-screen')).toBe('SCR-02');
    visitor.api.getProduct.mockResolvedValue(product('p1'));
    await go('/product/p1');
    await waitFor(() => expect(screen.getByRole('main').getAttribute('data-screen')).toBe('SCR-03'));
  });

  test('TC-03-162 step 1: an unknown address shows the page not found state and a role without access is shown the not-allowed screen', async () => {
    const services = makeServices({ roles: ['operator'] });
    render(<App services={services} />);
    await go('/nowhere');
    expect(await screen.findByText('Page not found')).toBeTruthy();
    await go('/cart');
    expect(await screen.findByText('You cannot open this page')).toBeTruthy();
    render(<NotAllowed />);
    expect(screen.getAllByRole('link', { name: 'Back to the marketplace' }).length).toBeGreaterThan(0);
  });

  test('COV-SAP-1 the customer screens open for a signed-in customer', async () => {
    const services = makeServices({ api: { createCart: vi.fn(async () => cartWith([])), listOrders: vi.fn(async () => ({ items: [] })), getOrder: vi.fn(async () => ({})) } });
    render(<App services={services} />);
    await go('/cart');
    expect((await screen.findByRole('main')).getAttribute('data-screen')).toBe('SCR-04');
    await go('/orders');
    await waitFor(() => expect(screen.getByRole('main').getAttribute('data-screen')).toBe('SCR-07'));
  });

  test('COV-SAP-2 the header searches, shows the links of a signed-in customer and signs out', async () => {
    const services = makeServices({ api: { listCategories: vi.fn(async () => ({ items: [] })), listProducts: vi.fn(async () => ({ items: [], total_count: 0 })) } });
    render(<App services={services} />);
    expect(screen.getByRole('link', { name: 'Orders' })).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Search products'), { target: { value: 'brass lamp' } });
    fireEvent.click(screen.getAllByRole('button', { name: 'Search' })[0]);
    await waitFor(() => expect(window.location.hash).toBe('#/search?q=brass%20lamp'));
    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    await waitFor(() => expect(services.session.token).toBeNull());
    expect(screen.getByRole('link', { name: 'Sign in' })).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Orders' })).toBeNull();
  });

  test('TC-03-163 step 2: the screen asks the API with the session token and shows the loading state while waiting', async () => {
    const calls = [];
    let release;
    const fetchImpl = vi.fn((url, init) => new Promise((resolve) => { calls.push([url, init]); release = () => resolve({ status: 200, ok: true, text: async () => JSON.stringify({ items: [], total_count: 0 }) }); }));
    const win = { __CONFIG__: { apiBaseUrl: 'https://api.example.test', currency: 'EUR' }, sessionStorage: makeServices().storage, fetch: fetchImpl, crypto: { randomUUID: () => 'key-1' }, location: { origin: 'https://shop.example.test', assign: vi.fn() } };
    win.sessionStorage.setItem('marketplace.token', jwt({ sub: 'customer-a', roles: ['customer'], exp: FUTURE }));
    const services = buildServices(win, {});
    render(<App services={services} />);
    expect(screen.getByText('Loading categories')).toBeTruthy();
    await waitFor(() => expect(calls.length).toBeGreaterThan(0));
    expect(calls[0][0]).toMatch(/^https:\/\/api\.example\.test\/v1\//);
    expect(calls[0][1].headers.authorization).toMatch(/^Bearer h\./);
    await act(async () => release());
  });
});

describe('Storefront Web design system', () => {
  test('TC-03-164 step 3: the styles use the tokens of the design system, in the light theme, and no raw colour', () => {
    const css = readFileSync('src/styles/app.css', 'utf8');
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/);
    expect(css).toMatch(/var\(--color-surface-default\)/);
    const tokens = readFileSync('src/styles/tokens.css', 'utf8');
    expect(tokens).toMatch(/--color-surface-default:/);
    expect(readFileSync('index.html', 'utf8')).toContain('data-theme="light"');
  });

  test('TC-03-166 step 5: the empty state shows when the data set is empty and the error state when a request fails', async () => {
    const services = makeServices({ api: { listCategories: vi.fn(async () => ({ items: [{ category_id: 'c1', name: 'Lamps' }] })), listProducts: vi.fn().mockResolvedValueOnce({ items: [], total_count: 0 }).mockRejectedValueOnce(new Error('x')) } });
    const { unmount } = render(<App services={services} />);
    expect(await screen.findByText('Nothing here yet')).toBeTruthy();
    unmount();
    render(<App services={services} />);
    expect((await screen.findByRole('alert')).textContent).toBe('Something went wrong. Try again.');
  });

  test('TC-03-167 failure handling: a failed request shows what happened with a retry control and keeps what the customer typed', async () => {
    const listProducts = vi.fn().mockRejectedValueOnce(new Error('network')).mockResolvedValue({ items: [product('p1')], total_count: 1 });
    const services = makeServices({ api: { listCategories: vi.fn(async () => ({ items: [] })), listProducts } });
    window.location.hash = '#/search?q=lamp';
    render(<App services={services} />);
    expect((await screen.findByRole('alert')).textContent).toBe('Something went wrong. Try again.');
    fireEvent.change(screen.getByLabelText('Search'), { target: { value: 'lamp shade' } });
    expect(screen.getByLabelText('Search').value).toBe('lamp shade');
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('Lamp p1')).toBeTruthy();
  });
});

describe('services and API client', () => {
  test('COV-SAP-3 the configuration comes from the environment of the container and falls back to the build settings', () => {
    expect(readConfig({ __CONFIG__: { apiBaseUrl: 'https://a.example.test', identityBaseUrl: 'https://i.example.test', identityApiKey: 'k', signInUrl: 'https://s.example.test', currency: 'USD' } }, { VITE_API_BASE_URL: 'x' })).toEqual({ apiBaseUrl: 'https://a.example.test', identityBaseUrl: 'https://i.example.test', identityApiKey: 'k', signInUrl: 'https://s.example.test', currency: 'USD' });
    expect(readConfig({}, { VITE_API_BASE_URL: 'https://b.example.test', VITE_IDENTITY_BASE_URL: 'https://j.example.test', VITE_IDENTITY_API_KEY: 'k2', VITE_SIGN_IN_URL: 'https://t.example.test' })).toEqual({ apiBaseUrl: 'https://b.example.test', identityBaseUrl: 'https://j.example.test', identityApiKey: 'k2', signInUrl: 'https://t.example.test', currency: 'INR' });
    expect(readConfig({}, { VITE_CURRENCY: 'GBP' }).currency).toBe('GBP');
  });

  test('COV-SAP-4 every operation of the storefront uses its operation id, method and path', async () => {
    const request = vi.fn(async () => ({}));
    const api = createApi(request);
    await api.listCategories({ page_size: 1 });
    await api.listProducts({ q: 'x' });
    await api.getProduct('p 1');
    await api.getReputation('s1');
    await api.createRating({ order_id: 'o1', score: 5 });
    await api.createCart();
    await api.getCart('c1');
    await api.createCartItem('c1', { listing_id: 'l1', quantity: 1 });
    await api.updateCartItem('c1', 'i1', 3);
    await api.deleteCartItem('c1', 'i1');
    await api.createOrder({ cart_id: 'c1' });
    await api.listOrders({});
    await api.getOrder('o1');
    await api.getPayment('pay1');
    await api.createAccount({ email: 'a@b.test' });
    await api.confirmEmailVerification('a1', '123456');
    await api.getAccount('a1');
    await api.createRequest({ order_id: 'o1' });
    await api.listRequests({});
    await api.getRequest('r1');
    expect(request.mock.calls.map((c) => `${c[0]} ${c[1]}`)).toEqual([
      'GET /v1/categories', 'GET /v1/products', 'GET /v1/products/p%201', 'GET /v1/reputations/s1', 'POST /v1/ratings', 'POST /v1/carts', 'GET /v1/carts/c1', 'POST /v1/carts/c1/items',
      'PATCH /v1/carts/c1/items/i1', 'DELETE /v1/carts/c1/items/i1', 'POST /v1/orders', 'GET /v1/orders', 'GET /v1/orders/o1', 'GET /v1/payments/pay1', 'POST /v1/accounts',
      'POST /v1/accounts/a1/email-verifications', 'GET /v1/accounts/a1', 'POST /v1/requests', 'GET /v1/requests', 'GET /v1/requests/r1',
    ]);
    expect(request.mock.calls.filter((c) => c[2].key).map((c) => c[1])).toContain('/v1/orders');
  });

  test('COV-SAP-5 the identity port signs in with email and password and refuses a wrong answer or an unreachable service', async () => {
    const ok = createIdentity({ baseUrl: 'https://i.example.test', apiKey: 'k', fetchImpl: vi.fn(async () => ({ ok: true, json: async () => ({ idToken: 'tok' }) })) });
    expect(await ok.signIn('a@b.test', 'pw')).toBe('tok');
    const refused = createIdentity({ baseUrl: 'u', apiKey: 'k', fetchImpl: async () => ({ ok: false }) });
    await expect(refused.signIn('a', 'b')).rejects.toThrow(/not right/);
    const down = createIdentity({ baseUrl: 'u', apiKey: 'k', fetchImpl: async () => { throw new Error('offline'); } });
    await expect(down.signIn('a', 'b')).rejects.toThrow(/could not be reached/);
  });

  test('COV-SAP-6 the services use the fetch, the crypto and the location of the window', async () => {
    const win = { __CONFIG__: { apiBaseUrl: 'https://api.example.test' }, sessionStorage: makeServices().storage, fetch: vi.fn(async () => ({ status: 200, ok: true, text: async () => '{}' })), crypto: { randomUUID: () => 'key-9' }, location: { origin: 'https://shop.example.test', assign: vi.fn() } };
    const services = buildServices(win, {});
    await services.api.createCart();
    expect(win.fetch.mock.calls[0][1].headers['idempotency-key']).toBe('key-9');
    services.navigate('https://hosted.example.test/x');
    expect(win.location.assign).toHaveBeenCalledWith('https://hosted.example.test/x');
    expect(services.origin).toBe('https://shop.example.test');
    win.fetch.mockResolvedValueOnce({ ok: true, json: async () => ({ idToken: 't' }) });
    expect(await services.identity.signIn('a', 'b')).toBe('t');
  });

  test('COV-SAP-7 the entry point mounts the application into the page', async () => {
    document.body.innerHTML = '<div id="root"></div>';
    vi.stubEnv('VITE_API_BASE_URL', 'https://api.example.test');
    await import('../../src/main.jsx');
    await waitFor(() => expect(document.querySelector('header')).not.toBeNull());
    expect(document.querySelector('header').tagName).toBe('HEADER');
    vi.unstubAllEnvs();
  });
});
