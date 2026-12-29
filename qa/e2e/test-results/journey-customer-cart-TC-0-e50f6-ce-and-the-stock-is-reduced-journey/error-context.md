# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: journey-customer-cart.spec.mjs >> TC-03-55 TC-03-56 Customer pays at checkout and sees the confirmation with the order number; the payment is taken once and the stock is reduced
- Location: tests\journey-customer-cart.spec.mjs:44:1

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 404

Call Log:
- Timeout 3000ms exceeded while waiting on the predicate
```

# Test source

```ts
  1  | // Business flows through the public API that several journeys start from. They use the operations of the OpenAPI documents, the signed payment notification of the
  2  | // payment double and polling with retrying assertions (never a fixed wait). Data is synthetic and carries a unique prefix.
  3  | import { expect } from '@playwright/test';
  4  | import { Api, signedConfirmation, uniq } from './api.mjs';
  5  | import { settle } from './env.mjs';
  6  | 
  7  | export const ADDRESS = { recipient_name: 'Synthetic Customer', line1: '1 Test Street', city: 'Testville', postal_code: '1000 AA', country: 'NL' };
  8  | 
  9  | export const apis = (request, c) => ({
  10 |   customer: new Api(request, c.api, c.tokens.customer),
  11 |   customerB: new Api(request, c.api, c.tokens.customerB),
  12 |   seller: new Api(request, c.api, c.tokens.seller),
  13 |   sellerB: new Api(request, c.api, c.tokens.sellerB),
  14 |   operator: new Api(request, c.api, c.tokens.operator),
  15 |   applicant: new Api(request, c.api, c.tokens.applicant),
  16 |   applicantB: new Api(request, c.api, c.tokens.applicantB),
  17 |   applicantC: new Api(request, c.api, c.tokens.applicantC),
  18 |   applicantD: new Api(request, c.api, c.tokens.applicantD),
  19 |   anonymous: new Api(request, c.api, undefined),
  20 | });
  21 | 
  22 | export async function ensureCategory(operator, extra) {
  23 |   const listed = await operator.get('/v1/categories', { page_size: '100' });
  24 |   if (!extra && listed.status === 200 && listed.body.items.length > 0) return listed.body.items[0].category_id;
  25 |   const created = await operator.post('/v1/categories', { name: uniq('Synthetic category') });
  26 |   expect(created.status).toBe(201);
  27 |   return created.body.category_id;
  28 | }
  29 | 
  30 | export async function createDraft(seller, over = {}) {
  31 |   const res = await seller.post('/v1/listings', { title: uniq('Synthetic lamp'), description: 'A synthetic listing for the end-to-end journeys', price_minor: 2500, stock_quantity: 3, ...over });
  32 |   expect(res.status).toBe(201);
  33 |   return res.body;
  34 | }
  35 | 
  36 | // A complete listing of the seller, published; the call returns once the stock is known to the Inventory Service.
  37 | export async function publishedListing({ seller, operator }, { stock = 3, price = 2500, title } = {}) {
  38 |   const category = await ensureCategory(operator);
  39 |   const draft = await createDraft(seller, { category_id: category, stock_quantity: stock, price_minor: price, ...(title ? { title } : {}) });
  40 |   const photo = await seller.post(`/v1/listings/${draft.listing_id}/photos`, { file_name: 'lamp.png', content_type: 'image/png', size_bytes: 1000, alt_text: 'A synthetic lamp' });
  41 |   expect(photo.status).toBe(201);
  42 |   const published = await seller.put(`/v1/listings/${draft.listing_id}/publication`, { listing_version: draft.version });
  43 |   expect(published.status).toBe(200);
> 44 |   await expect.poll(async () => (await seller.get(`/v1/stocks/${draft.listing_id}`)).status, { timeout: settle }).toBe(200);
     |                                                                                                                   ^ Error: expect(received).toBe(expected) // Object.is equality
  45 |   return { ...published.body, listing_id: draft.listing_id };
  46 | }
  47 | 
  48 | export async function emptyCart(customer) {
  49 |   const cart = await customer.post('/v1/carts', {});
  50 |   expect(cart.status).toBe(201);
  51 |   for (const line of cart.body.groups.flatMap((g) => g.lines)) expect((await customer.del(`/v1/carts/${cart.body.cart_id}/items/${line.item_id}`)).status).toBe(204);
  52 |   return cart.body;
  53 | }
  54 | 
  55 | export async function addToCart(customer, listingId, quantity = 1) {
  56 |   const cart = await emptyCart(customer);
  57 |   const added = await customer.post(`/v1/carts/${cart.cart_id}/items`, { listing_id: listingId, quantity });
  58 |   expect(added.status).toBe(201);
  59 |   return added.body;
  60 | }
  61 | 
  62 | export async function startOrder(customer, listingId, quantity = 1, returnUrl = 'https://example.invalid/return') {
  63 |   const cart = await addToCart(customer, listingId, quantity);
  64 |   const started = await customer.post('/v1/orders', { cart_id: cart.cart_id, delivery_address: ADDRESS, expected_total_minor: cart.total_minor, return_url: returnUrl });
  65 |   expect(started.status).toBe(202);
  66 |   return started.body;
  67 | }
  68 | 
  69 | // The payment double confirms the payment with the signed notification; the order exists once the payment is confirmed.
  70 | export async function confirmPayment(c, payments, paymentId, customer) {
  71 |   const { raw, signature } = signedConfirmation(c.secret, paymentId);
  72 |   const confirmed = await payments.call('POST', '/v1/payments/confirmations', { raw, headers: { 'x-payment-signature': signature } });
  73 |   expect(confirmed.status).toBe(200);
  74 |   let orderId;
  75 |   await expect.poll(async () => {
  76 |     orderId = (await customer.get(`/v1/payments/${paymentId}`)).body?.order_id;
  77 |     return orderId;
  78 |   }, { timeout: settle }).toBeTruthy();
  79 |   return orderId;
  80 | }
  81 | 
  82 | export async function paidOrder(c, { customer, seller, operator, anonymous }, opts = {}) {
  83 |   const listing = await publishedListing({ seller, operator }, opts);
  84 |   const started = await startOrder(customer, listing.listing_id, opts.quantity ?? 1, `${c.storefront}/#/checkout/return`);
  85 |   const orderId = await confirmPayment(c, anonymous, started.payment_id, customer);
  86 |   const order = await customer.get(`/v1/orders/${orderId}`);
  87 |   expect(order.status).toBe(200);
  88 |   return { listing, order: order.body, payment_id: started.payment_id };
  89 | }
  90 | 
  91 | // A seller application that waits for the operator's decision, created through the API by a synthetic applicant who has none yet.
  92 | export async function pendingApplication(applicant) {
  93 |   const sent = { seller_name: uniq('Shop'), contact_email: `${uniq('applicant').replace(/\s/g, '-')}@example.test`, contact_phone: '+31 20 123 4567', payout_account_holder: 'Synthetic Holder', payout_reference: 'SYNTH-REF-1', accepted_seller_terms: true };
  94 |   const created = await applicant.post('/v1/seller-applications', sent);
  95 |   expect(created.status).toBe(201);
  96 |   return created.body;
  97 | }
  98 | 
```