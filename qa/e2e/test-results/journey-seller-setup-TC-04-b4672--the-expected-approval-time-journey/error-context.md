# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: journey-seller-setup.spec.mjs >> TC-04-52 Seller submits name, contact and payout details and agrees to the terms and the application is recorded as pending with the expected approval time
- Location: tests\journey-seller-setup.spec.mjs:11:1

# Error details

```
Error: expect(locator).toHaveText(expected) failed

Locator: locator('[data-screen="SCR-10"]').getByRole('region', { name: 'Your application' }).locator('[data-component="status-badge"]')
Expected: "pending"
Timeout: 3000ms
Error: element(s) not found

Call log:
  - Expect "toHaveText" locator('[data-screen="SCR-10"]').getByRole('region', { name: 'Your application' }).locator('[data-component="status-badge"]') with timeout 3000ms
  - waiting for locator('[data-screen="SCR-10"]').getByRole('region', { name: 'Your application' }).locator('[data-component="status-badge"]')

```

```yaml
- banner:
  - link "Skip to main content":
    - /url: "#main"
  - text: Marketplace console customer
  - button "Sign out"
- navigation "Console":
  - link "Register as a seller":
    - /url: "#/register"
- main:
  - heading "Register as a seller" [level=1]
  - text: Seller name
  - textbox "Seller name": Shop mv9ky0ix-9hnx0
  - text: Contact email
  - textbox "Contact email": seller-mv9ky0l5-nxkxv@example.test
  - text: Contact phone
  - textbox "Contact phone"
  - text: Optional Account holder
  - textbox "Account holder": Synthetic Holder
  - text: The name on the account that receives your payouts Payout reference
  - textbox "Payout reference": SYNTH-REF-1
  - text: At least 6 characters; stored encrypted
  - checkbox "I accept the seller terms" [checked]
  - text: I accept the seller terms
  - alert: The caller's role or ownership does not allow this operation
  - button "Send application"
```

# Test source

```ts
  1  | // End-to-end journeys of TS-04, steps 1 to 3: register as a seller, create a listing, add photos, see the fees. Every test name starts with the QA case ids it certifies.
  2  | import { expect, test } from '@playwright/test';
  3  | import { uniq } from '../helpers/api.mjs';
  4  | import { config, settle } from '../helpers/env.mjs';
  5  | import { apis, createDraft, ensureCategory, pendingApplication } from '../helpers/flows.mjs';
  6  | import { screen, signIn } from '../helpers/ui.mjs';
  7  | 
  8  | const c = config();
  9  | const found = { timeout: settle };
  10 | 
  11 | test('TC-04-52 Seller submits name, contact and payout details and agrees to the terms and the application is recorded as pending with the expected approval time', async ({ page }) => {
  12 |   await signIn(page, c.tokens.applicant);
  13 |   await page.goto(`${c.console}/#/register`);
  14 |   const view = screen(page, 'SCR-10');
  15 |   await view.getByLabel('Seller name').fill(uniq('Shop'));
  16 |   await view.getByLabel('Contact email').fill(`${uniq('seller').replace(/\s/g, '-')}@example.test`);
  17 |   await view.getByLabel('Account holder').fill('Synthetic Holder');
  18 |   await view.getByLabel('Payout reference').fill('SYNTH-REF-1');
  19 |   await view.getByLabel('I accept the seller terms').check();
  20 |   await view.getByRole('button', { name: 'Send application' }).click();
  21 |   const status = view.getByRole('region', { name: 'Your application' });
> 22 |   await expect(status.locator('[data-component="status-badge"]')).toHaveText('pending', found);
     |                                                                   ^ Error: expect(locator).toHaveText(expected) failed
  23 |   await expect(status).toContainText(/within \d+ days/);
  24 | });
  25 | 
  26 | test('TC-04-89 The pending page says the application is pending and shows the expected approval time held in the setting', async ({ page, request }) => {
  27 |   const a = apis(request, c);
  28 |   const application = await pendingApplication(a.applicantB);
  29 |   await signIn(page, c.tokens.applicantB);
  30 |   await page.addInitScript((id) => sessionStorage.setItem('marketplace.applicationId', id), application.application_id);
  31 |   await page.goto(`${c.console}/#/register`);
  32 |   const status = screen(page, 'SCR-10').getByRole('region', { name: 'Your application' });
  33 |   await expect(status.locator('[data-component="status-badge"]')).toHaveText('pending', found);
  34 |   await expect(status).toContainText(`within ${application.expected_decision_days} days`);
  35 | });
  36 | 
  37 | test('TC-04-54 TC-04-84 Seller saves the required listing fields as a draft and sees which fields are still missing before publication', async ({ page, request }) => {
  38 |   const a = apis(request, c);
  39 |   const category = await ensureCategory(a.operator);
  40 |   const title = uniq('Draft lamp');
  41 |   await signIn(page, c.tokens.seller);
  42 |   await page.goto(`${c.console}/#/listings/new`);
  43 |   const view = screen(page, 'SCR-11');
  44 |   await view.getByLabel('Title').fill(title);
  45 |   await view.getByLabel('Description').fill('A synthetic lamp for the end-to-end journey');
  46 |   await view.getByLabel('Category').selectOption(category);
  47 |   await view.getByLabel('Price').fill('25');
  48 |   await view.getByLabel('Stock').fill('3');
  49 |   await view.getByRole('button', { name: 'Save and continue' }).click();
  50 |   await expect(screen(page, 'SCR-21')).toBeVisible(found);
  51 |   await page.goto(`${c.console}/#/listings`);
  52 |   const row = screen(page, 'SCR-12').locator('tbody tr').filter({ hasText: title });
  53 |   await expect(row.locator('[data-component="status-badge"]')).toHaveText('draft');
  54 |   await expect(row).toContainText('photos');
  55 | });
  56 | 
  57 | test('TC-04-81 Seller uploads a picture of an accepted type and size and it is attached and shown in the listing preview', async ({ page, request }) => {
  58 |   const a = apis(request, c);
  59 |   const draft = await createDraft(a.seller, { category_id: await ensureCategory(a.operator) });
  60 |   await signIn(page, c.tokens.seller);
  61 |   await page.goto(`${c.console}/#/listings/${draft.listing_id}/photos`);
  62 |   const view = screen(page, 'SCR-21');
  63 |   await view.getByLabel('Picture').setInputFiles({ name: 'lamp.png', mimeType: 'image/png', buffer: Buffer.alloc(1000, 1) });
  64 |   await view.getByLabel('Alternative text').fill('A synthetic lamp');
  65 |   await view.getByRole('button', { name: 'Upload picture' }).click();
  66 |   const preview = view.getByRole('region', { name: 'Listing preview' });
  67 |   await expect(preview.getByRole('img', { name: 'A synthetic lamp' })).toBeVisible(found);
  68 |   await expect(preview).toContainText('1 of 8 photos');
  69 | });
  70 | 
  71 | test('TC-04-83 Seller sees the commission rate and the net amount received per sale in the price section', async ({ page, request }) => {
  72 |   const a = apis(request, c);
  73 |   const draft = await createDraft(a.seller, { price_minor: 10000 });
  74 |   const preview = await a.seller.get('/v1/fee-previews/10000');
  75 |   expect(preview.status).toBe(200);
  76 |   await signIn(page, c.tokens.seller);
  77 |   await page.goto(`${c.console}/#/listings/${draft.listing_id}/fees`);
  78 |   const fees = screen(page, 'SCR-22').locator('[data-component="fee-preview"]');
  79 |   await expect(fees).toContainText(`Commission ${preview.body.commission_rate_percent} percent`, found);
  80 |   await expect(fees).toContainText(`You receive`);
  81 |   await expect(fees.locator('[data-component="price-display"]')).toContainText((preview.body.net_minor / 100).toFixed(2));
  82 | });
  83 | 
  84 | test('TC-04-92 The listing form asks for the extra fields of the chosen category and for no other category', async ({ page, request }) => {
  85 |   const a = apis(request, c);
  86 |   const categories = (await a.seller.get('/v1/categories', { page_size: '100' })).body.items;
  87 |   const withField = categories.find((cat) => cat.extra_fields.length > 0);
  88 |   const without = categories.find((cat) => cat.extra_fields.length === 0) ?? { category_id: await ensureCategory(a.operator, true) };
  89 |   expect(withField, 'a category that declares an extra field exists (the API cannot store one yet, gap G-15)').toBeTruthy();
  90 |   await signIn(page, c.tokens.seller);
  91 |   await page.goto(`${c.console}/#/listings/new`);
  92 |   const view = screen(page, 'SCR-11');
  93 |   await view.getByLabel('Category').selectOption(withField.category_id);
  94 |   await expect(view.getByLabel(withField.extra_fields[0].label)).toBeVisible(found);
  95 |   await view.getByLabel('Category').selectOption(without.category_id);
  96 |   await expect(view.getByLabel(withField.extra_fields[0].label)).toHaveCount(0);
  97 | });
  98 | 
```