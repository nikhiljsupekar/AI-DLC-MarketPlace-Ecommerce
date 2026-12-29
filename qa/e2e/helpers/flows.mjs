// Business flows through the public API that several journeys start from. They use the operations of the OpenAPI documents, the signed payment notification of the
// payment double and polling with retrying assertions (never a fixed wait). Data is synthetic and carries a unique prefix.
import { expect } from '@playwright/test';
import { Api, signedConfirmation, uniq } from './api.mjs';
import { settle } from './env.mjs';

export const ADDRESS = { recipient_name: 'Synthetic Customer', line1: '1 Test Street', city: 'Testville', postal_code: '1000 AA', country: 'NL' };

export const apis = (request, c) => ({
  customer: new Api(request, c.api, c.tokens.customer),
  customerB: new Api(request, c.api, c.tokens.customerB),
  seller: new Api(request, c.api, c.tokens.seller),
  sellerB: new Api(request, c.api, c.tokens.sellerB),
  operator: new Api(request, c.api, c.tokens.operator),
  applicant: new Api(request, c.api, c.tokens.applicant),
  applicantB: new Api(request, c.api, c.tokens.applicantB),
  applicantC: new Api(request, c.api, c.tokens.applicantC),
  applicantD: new Api(request, c.api, c.tokens.applicantD),
  anonymous: new Api(request, c.api, undefined),
});

export async function ensureCategory(operator, extra) {
  const listed = await operator.get('/v1/categories', { page_size: '100' });
  if (!extra && listed.status === 200 && listed.body.items.length > 0) return listed.body.items[0].category_id;
  const created = await operator.post('/v1/categories', { name: uniq('Synthetic category') });
  expect(created.status).toBe(201);
  return created.body.category_id;
}

export async function createDraft(seller, over = {}) {
  const res = await seller.post('/v1/listings', { title: uniq('Synthetic lamp'), description: 'A synthetic listing for the end-to-end journeys', price_minor: 2500, stock_quantity: 3, ...over });
  expect(res.status).toBe(201);
  return res.body;
}

// A complete listing of the seller, published; the call returns once the stock is known to the Inventory Service.
export async function publishedListing({ seller, operator }, { stock = 3, price = 2500, title } = {}) {
  const category = await ensureCategory(operator);
  const draft = await createDraft(seller, { category_id: category, stock_quantity: stock, price_minor: price, ...(title ? { title } : {}) });
  const photo = await seller.post(`/v1/listings/${draft.listing_id}/photos`, { file_name: 'lamp.png', content_type: 'image/png', size_bytes: 1000, alt_text: 'A synthetic lamp' });
  expect(photo.status).toBe(201);
  const published = await seller.put(`/v1/listings/${draft.listing_id}/publication`, { listing_version: draft.version });
  expect(published.status).toBe(200);
  await expect.poll(async () => (await seller.get(`/v1/stocks/${draft.listing_id}`)).status, { timeout: settle }).toBe(200);
  return { ...published.body, listing_id: draft.listing_id };
}

export async function emptyCart(customer) {
  const cart = await customer.post('/v1/carts', {});
  expect(cart.status).toBe(201);
  for (const line of cart.body.groups.flatMap((g) => g.lines)) expect((await customer.del(`/v1/carts/${cart.body.cart_id}/items/${line.item_id}`)).status).toBe(204);
  return cart.body;
}

export async function addToCart(customer, listingId, quantity = 1) {
  const cart = await emptyCart(customer);
  const added = await customer.post(`/v1/carts/${cart.cart_id}/items`, { listing_id: listingId, quantity });
  expect(added.status).toBe(201);
  return added.body;
}

export async function startOrder(customer, listingId, quantity = 1, returnUrl = 'https://example.invalid/return') {
  const cart = await addToCart(customer, listingId, quantity);
  const started = await customer.post('/v1/orders', { cart_id: cart.cart_id, delivery_address: ADDRESS, expected_total_minor: cart.total_minor, return_url: returnUrl });
  expect(started.status).toBe(202);
  return started.body;
}

// The payment double confirms the payment with the signed notification; the order exists once the payment is confirmed.
export async function confirmPayment(c, payments, paymentId, customer) {
  const { raw, signature } = signedConfirmation(c.secret, paymentId);
  const confirmed = await payments.call('POST', '/v1/payments/confirmations', { raw, headers: { 'x-payment-signature': signature } });
  expect(confirmed.status).toBe(200);
  let orderId;
  await expect.poll(async () => {
    orderId = (await customer.get(`/v1/payments/${paymentId}`)).body?.order_id;
    return orderId;
  }, { timeout: settle }).toBeTruthy();
  return orderId;
}

export async function paidOrder(c, { customer, seller, operator, anonymous }, opts = {}) {
  const listing = await publishedListing({ seller, operator }, opts);
  const started = await startOrder(customer, listing.listing_id, opts.quantity ?? 1, `${c.storefront}/#/checkout/return`);
  const orderId = await confirmPayment(c, anonymous, started.payment_id, customer);
  const order = await customer.get(`/v1/orders/${orderId}`);
  expect(order.status).toBe(200);
  return { listing, order: order.body, payment_id: started.payment_id };
}

// A seller application that waits for the operator's decision, created through the API by a synthetic applicant who has none yet.
export async function pendingApplication(applicant) {
  const sent = { seller_name: uniq('Shop'), contact_email: `${uniq('applicant').replace(/\s/g, '-')}@example.test`, contact_phone: '+31 20 123 4567', payout_account_holder: 'Synthetic Holder', payout_reference: 'SYNTH-REF-1', accepted_seller_terms: true };
  const created = await applicant.post('/v1/seller-applications', sent);
  expect(created.status).toBe(201);
  return created.body;
}
