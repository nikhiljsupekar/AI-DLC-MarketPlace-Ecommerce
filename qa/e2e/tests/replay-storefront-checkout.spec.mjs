// Contract replay of the account, checkout and order screens (SCR-05, SCR-06, SCR-07). Ids RP-<operationId>-<n>.
import { expect, test } from '@playwright/test';
import { config } from '../helpers/env.mjs';
import { fixture, serve, serveExternal } from '../helpers/replay.mjs';
import { screen, signIn, unsignedToken } from '../helpers/ui.mjs';

const c = config();
const customer = () => unsignedToken(['customer']);

// The refusal the API gives to an empty registration (see RP-createAccount-2: the screen sends one when the person only switches to the registration form).
const EMPTY_REGISTRATION = { status: 400, body: { type: 'about:blank', title: 'The request is invalid', status: 400 } };

// Register, confirm the code and sign in; the answers of the three account operations are the recorded ones.
async function register(page) {
  const api = await serve(page, [{ op: 'createAccount', first: EMPTY_REGISTRATION }, 'confirmEmailVerification', 'getAccount'], { idToken: customer() });
  await page.goto(`${c.storefront}/#/sign-in`);
  const view = screen(page, 'SCR-05');
  await view.getByRole('button', { name: 'Create an account' }).click();
  await expect(view.getByLabel('Name')).toBeVisible();
  await view.getByLabel('Email address').fill(fixture('createAccount').request.body.email);
  await view.getByLabel('Password').fill('a synthetic password');
  await view.getByLabel('Name').fill(fixture('createAccount').request.body.display_name);
  await view.getByRole('button', { name: 'Create account' }).click();
  return { api, view };
}

test('RP-createAccount-1 The sign-in screen asks for the confirmation code after the recorded account was created', async ({ page }) => {
  const { api, view } = await register(page);
  await expect(view.getByLabel('Confirmation code')).toBeVisible();
  await expect(view.getByRole('button', { name: 'Confirm and sign in' })).toBeVisible();
  expect(JSON.parse(api.last('createAccount').body).display_name).toBe(fixture('createAccount').request.body.display_name);
});

test('RP-createAccount-2 Switching to the registration form sends no registration', async ({ page }) => {
  const api = await serve(page, ['createAccount']);
  await page.goto(`${c.storefront}/#/sign-in`);
  await screen(page, 'SCR-05').getByRole('button', { name: 'Create an account' }).click();
  await expect(screen(page, 'SCR-05').getByLabel('Name'), 'the registration form (with the name field) stays open until the person submits it').toBeVisible();
  expect(api.count('createAccount'), 'the switch alone must not post a registration').toBe(0);
});

test('RP-confirmEmailVerification-1 The sign-in screen signs the person in after the recorded confirmation', async ({ page }) => {
  const { api, view } = await register(page);
  await view.getByLabel('Confirmation code').fill(fixture('confirmEmailVerification').request.body.code);
  await view.getByRole('button', { name: 'Confirm and sign in' }).click();
  await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible();
  expect(JSON.parse(api.last('confirmEmailVerification').body)).toEqual({ code: fixture('confirmEmailVerification').request.body.code });
});

test('RP-getAccount-1 The sign-in screen lets the person in when the recorded account is verified and refuses it when it is not', async ({ page }) => {
  const { view } = await register(page);
  await page.unroute('**/v1/**');
  const api = await serve(page, ['confirmEmailVerification', { op: 'getAccount', body: { ...fixture('getAccount').response.body, email_verified: false } }], { idToken: customer() });
  await view.getByLabel('Confirmation code').fill('123456');
  await view.getByRole('button', { name: 'Confirm and sign in' }).click();
  await expect(view.getByRole('alert')).toContainText('The email address is not confirmed yet.');
  expect(api.count('getAccount')).toBe(1);
});

test('RP-createOrder-1 The checkout screen sends the address and the total and goes to the recorded payment page', async ({ page }) => {
  const started = fixture('createOrder').response.body;
  await signIn(page, customer());
  await serveExternal(page, started.hosted_payment_url);
  const api = await serve(page, [{ op: 'createCart', body: fixture('createCartItem').response.body }, 'createOrder']);
  await page.goto(`${c.storefront}/#/checkout`);
  const view = screen(page, 'SCR-06');
  const address = fixture('createOrder').request.body.delivery_address;
  await view.getByLabel('Recipient name').fill(address.recipient_name);
  await view.getByLabel('Address line 1').fill(address.line1);
  await view.getByLabel('City').fill(address.city);
  await view.getByLabel('Postal code').fill(address.postal_code);
  await view.getByLabel('Country code').fill(address.country);
  await view.getByRole('button', { name: 'Pay now' }).click();
  await expect(page).toHaveURL(started.hosted_payment_url);
  const sent = JSON.parse(api.last('createOrder').body);
  expect(sent.expected_total_minor).toBe(5000);
  expect(sent.delivery_address).toEqual(address);
});

test('RP-getPayment-1 The return screen shows the waiting state for the recorded pending payment', async ({ page }) => {
  const payment = fixture('getPayment').response.body;
  await signIn(page, customer());
  await page.addInitScript((id) => sessionStorage.setItem('marketplace.pendingPayment', id), payment.payment_id);
  await serve(page, ['getPayment']);
  await page.goto(`${c.storefront}/#/checkout/return`);
  await expect(screen(page, 'SCR-06').getByRole('alert')).toContainText('waiting for the payment provider');
});
