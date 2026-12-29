import { readFileSync } from 'node:fs';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { App, ROUTES, variantOf } from '../../src/App.jsx';
import { NAV, NotAllowed, SignInPrompt } from '../../src/components.jsx';
import { createApi } from '../../src/api.js';
import { buildServices, readConfig } from '../../src/services.js';
import { FUTURE, jwt, makeServices } from './helpers.jsx';

beforeEach(() => { window.location.hash = ''; });
afterEach(() => { window.location.hash = ''; });

const go = async (path) => { await act(async () => { window.location.hash = path; }); };
const navLabels = () => screen.getAllByRole('navigation', { name: 'Console' })[0].querySelectorAll('a');

describe('Console Web algorithm', () => {
  test('TC-01-14 TC-02-100 TC-04-138 Console Web step 1: the role is read from the session, only the navigation of that role is shown and any other address gets the not-allowed screen', async () => {
    const seller = makeServices({ roles: ['customer', 'seller'] });
    const { unmount } = render(<App services={seller} />);
    await waitFor(() => expect(window.location.hash).toBe('#/listings'));
    expect([...navLabels()].map((a) => a.textContent)).toEqual(['Listings', 'New listing', 'Orders', 'Returns', 'Payouts']);
    expect(document.querySelector('[data-component="console-shell"]').getAttribute('data-variant')).toBe('seller');
    await go('/disputes');
    expect(await screen.findByText('You cannot open this page')).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Disputes' })).toBeNull();
    unmount();
    window.location.hash = '';
    const op = makeServices({ roles: ['operator'] });
    render(<App services={op} />);
    await waitFor(() => expect(window.location.hash).toBe('#/applications'));
    expect([...navLabels()].map((a) => a.textContent)).toEqual(['Seller applications', 'Listings', 'Categories and commission', 'Disputes', 'Dashboard']);
    await go('/listings/new');
    expect(await screen.findByText('You cannot open this page')).toBeTruthy();
    await go('/dashboard');
    await waitFor(() => expect(screen.getByRole('main').getAttribute('data-screen')).toBe('SCR-20'));
    expect(screen.getByRole('link', { name: 'Dashboard' }).getAttribute('aria-current')).toBe('page');
  });

  test('COV-CAP-1 a customer may only register as a seller; an unknown address shows page not found; sign out returns to the sign-in prompt', async () => {
    const customer = makeServices({ roles: ['customer'] });
    render(<App services={customer} />);
    await waitFor(() => expect(window.location.hash).toBe('#/register'));
    expect([...navLabels()].map((a) => a.textContent)).toEqual(['Register as a seller']);
    expect((await screen.findByRole('main')).getAttribute('data-screen')).toBe('SCR-10');
    await go('/orders');
    expect(await screen.findByText('You cannot open this page')).toBeTruthy();
    await go('/nowhere');
    expect(await screen.findByText('Page not found')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(await screen.findByRole('link', { name: 'Sign in' })).toBeTruthy();
    expect(customer.session.token).toBeNull();
  });

  test('COV-CAP-2 without a session the console shows the sign-in prompt that leads to the storefront sign-in and back', () => {
    const visitor = makeServices({ signedIn: false });
    render(<App services={visitor} />);
    expect(screen.getByRole('link', { name: 'Sign in' }).getAttribute('href')).toBe(visitor.signInAddress());
    render(<SignInPrompt address="https://x.example.test" />);
    expect(ROUTES.length).toBe(14);
    expect(variantOf(['seller', 'operator'])).toBe('operator');
    expect(variantOf(['customer'])).toBe('customer');
    expect(Object.keys(NAV)).toEqual(['seller', 'operator', 'customer']);
  });

  test('COV-CAP-3 the seller screens open for a seller', async () => {
    const seller = makeServices({ roles: ['seller'] });
    render(<App services={seller} />);
    for (const [path, screenId] of [['/listings', 'SCR-12'], ['/orders', 'SCR-13'], ['/returns', 'SCR-14'], ['/payouts', 'SCR-15']]) {
      await go(path);
      await waitFor(() => expect(screen.getByRole('main').getAttribute('data-screen')).toBe(screenId));
    }
    render(<NotAllowed />);
  });

  test('TC-01-15 TC-02-101 TC-04-139 Console Web step 2: the data of the screen is asked from the API Entry with the token and the loading state is shown while waiting', async () => {
    const calls = [];
    let release;
    const fetchImpl = vi.fn((url, init) => new Promise((resolve) => { calls.push([url, init]); release = () => resolve({ status: 200, ok: true, text: async () => JSON.stringify({ items: [] }) }); }));
    const win = { __CONFIG__: { apiBaseUrl: 'https://api.example.test', signInUrl: 'https://shop.example.test/' }, sessionStorage: makeServices().storage, fetch: fetchImpl, crypto: { randomUUID: () => 'key-1' }, location: { origin: 'https://console.example.test' } };
    win.sessionStorage.setItem('marketplace.token', jwt({ sub: 'seller-a', roles: ['seller'], exp: FUTURE }));
    const services = buildServices(win, {});
    window.location.hash = '#/listings';
    render(<App services={services} />);
    expect(screen.getByText('Loading the list')).toBeTruthy();
    await waitFor(() => expect(calls.length).toBeGreaterThan(0));
    expect(calls[0][0]).toBe('https://api.example.test/v1/listings?page_size=20');
    expect(calls[0][1].headers.authorization).toMatch(/^Bearer h\./);
    await act(async () => release());
    expect(await screen.findByText('No listings yet')).toBeTruthy();
  });

  test('TC-01-16 TC-02-102 TC-04-140 Console Web step 3: lists are paginated tables of a stated page size and the server does the paging', async () => {
    const listListings = vi.fn(async (query) => ({ items: [{ listing_id: query.page_token === undefined ? 'l1' : 'l2', title: query.page_token === undefined ? 'First lamp' : 'Second lamp', status: 'draft', version: 1, missing_fields: [], photos: [] }], next_page_token: query.page_token === undefined ? 't1' : undefined }));
    window.location.hash = '#/listings';
    render(<App services={makeServices({ roles: ['seller'], api: { listListings } })} />);
    expect(await screen.findByText('First lamp')).toBeTruthy();
    expect(screen.getByText('20 per page')).toBeTruthy();
    expect(screen.getByRole('table', { name: 'Your listings' })).toBeTruthy();
    expect(listListings).toHaveBeenCalledWith({ page_size: 20, page_token: undefined });
    fireEvent.click(screen.getByRole('button', { name: 'Next page' }));
    expect(await screen.findByText('Second lamp')).toBeTruthy();
    expect(listListings).toHaveBeenLastCalledWith({ page_size: 20, page_token: 't1' });
    expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();
  });
});

describe('services and API client', () => {
  test('COV-CAP-4 the configuration comes from the environment of the container and falls back to the build settings', () => {
    expect(readConfig({ __CONFIG__: { apiBaseUrl: 'https://a.example.test', signInUrl: 'https://s.example.test', currency: 'USD' } }, {})).toEqual({ apiBaseUrl: 'https://a.example.test', signInUrl: 'https://s.example.test', currency: 'USD' });
    expect(readConfig({}, { VITE_API_BASE_URL: 'https://b.example.test', VITE_SIGN_IN_URL: 'https://t.example.test', VITE_CURRENCY: 'GBP' })).toEqual({ apiBaseUrl: 'https://b.example.test', signInUrl: 'https://t.example.test', currency: 'GBP' });
    expect(readConfig({}, {}).currency).toBe('INR');
  });

  test('COV-CAP-5 every operation of the console uses its operation id, method and path', async () => {
    const request = vi.fn(async () => ({}));
    const api = createApi(request);
    const calls = [
      () => api.createSellerApplication({}), () => api.getSellerApplication('a 1'), () => api.listSellerApplications({}), () => api.createSellerApplicationDecision('a1', {}), () => api.listCategories({}),
      () => api.createCategory({}), () => api.createListing({}), () => api.listListings({}), () => api.getListing('l1'), () => api.updateListing('l1', {}), () => api.createListingPhoto('l1', {}),
      () => api.publishListing('l1', 2), () => api.unpublishListing('l1'), () => api.createListingRemoval('l1', 'a reason that is long'), () => api.getStock('l1'), () => api.updateStock('l1', 4),
      () => api.listSellerOrders({}), () => api.getSellerOrder('so1'), () => api.createShipment('so1', {}), () => api.getOrder('o1'), () => api.listRequests({}), () => api.getRequest('r1'),
      () => api.createRequestDecision('r1', {}), () => api.listDisputes({}), () => api.getDispute('d1'), () => api.createDisputeDecision('d1', {}), () => api.listPayoutStatements({}),
      () => api.getPayoutStatement('2026-10'), () => api.getFeePreview(2500), () => api.listCommissions({}), () => api.createCommission({}), () => api.getTradeFigures('2026-10'),
    ];
    for (const call of calls) await call();
    expect(request.mock.calls.map((c) => `${c[0]} ${c[1]}`)).toEqual([
      'POST /v1/seller-applications', 'GET /v1/seller-applications/a%201', 'GET /v1/seller-applications', 'POST /v1/seller-applications/a1/decisions', 'GET /v1/categories', 'POST /v1/categories',
      'POST /v1/listings', 'GET /v1/listings', 'GET /v1/listings/l1', 'PATCH /v1/listings/l1', 'POST /v1/listings/l1/photos', 'PUT /v1/listings/l1/publication', 'DELETE /v1/listings/l1/publication',
      'POST /v1/listings/l1/removals', 'GET /v1/stocks/l1', 'PUT /v1/stocks/l1', 'GET /v1/seller-orders', 'GET /v1/seller-orders/so1', 'POST /v1/seller-orders/so1/shipments', 'GET /v1/orders/o1',
      'GET /v1/requests', 'GET /v1/requests/r1', 'POST /v1/requests/r1/decisions', 'GET /v1/disputes', 'GET /v1/disputes/d1', 'POST /v1/disputes/d1/decisions', 'GET /v1/payout-statements',
      'GET /v1/payout-statements/2026-10', 'GET /v1/fee-previews/2500', 'GET /v1/commissions', 'POST /v1/commissions', 'GET /v1/trade-figures/2026-10',
    ]);
    expect(request.mock.calls[11][2]).toEqual({ body: { listing_version: 2 } });
    expect(request.mock.calls[15][2]).toEqual({ body: { stock_quantity: 4 } });
  });

  test('COV-CAP-6 the services use the fetch, the crypto and the location of the window and upload a photo on the signed link without the token', async () => {
    const win = { __CONFIG__: { apiBaseUrl: 'https://api.example.test', signInUrl: 'https://shop.example.test/' }, sessionStorage: makeServices().storage, fetch: vi.fn(async () => ({ status: 200, ok: true, text: async () => '{}' })), crypto: { randomUUID: () => 'key-9' }, location: { origin: 'https://console.example.test' } };
    const services = buildServices(win, {});
    await services.api.createCategory({ name: 'x' });
    expect(win.fetch.mock.calls[0][1].headers['idempotency-key']).toBe('key-9');
    const file = new File(['x'], 'lamp.png', { type: 'image/png' });
    await services.upload('https://upload.example.test/l1/p1', file);
    expect(win.fetch.mock.calls[1]).toEqual(['https://upload.example.test/l1/p1', { method: 'PUT', headers: { 'content-type': 'image/png', 'x-goog-content-length-range': '0,5242880' }, body: file }]);
    expect(services.signInAddress()).toBe('https://shop.example.test/#/sign-in?return=https%3A%2F%2Fconsole.example.test%2F');
    expect(services.now()).toBeInstanceOf(Date);
  });

  test('TC-02-164 the console stylesheet uses the tokens of the design system and no raw colour', () => {
    const css = readFileSync('src/styles/app.css', 'utf8');
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/);
    expect(readFileSync('index.html', 'utf8')).toContain('data-theme="light"');
    expect(readFileSync('src/styles/tokens.css', 'utf8')).toMatch(/--color-action-primary:/);
  });

  test('COV-CAP-7 the entry point takes the token handed over in the address fragment and mounts the console', async () => {
    document.body.innerHTML = '<div id="root"></div>';
    const token = jwt({ sub: 'seller-a', roles: ['seller'], exp: FUTURE });
    window.history.replaceState(null, '', `/#token=${encodeURIComponent(token)}`);
    vi.stubEnv('VITE_API_BASE_URL', 'https://api.example.test');
    await import('../../src/main.jsx');
    await waitFor(() => expect(document.querySelector('[data-component="console-shell"]')).not.toBeNull());
    expect(window.sessionStorage.getItem('marketplace.token')).toBe(token);
    expect(window.location.href).not.toContain('token');
    vi.unstubAllEnvs();
  });
});
