# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: journey-seller-listings.spec.mjs >> TC-04-56 TC-04-57 Seller publishes a complete draft so it appears in browse and search and unpublishes it so it no longer appears
- Location: tests\journey-seller-listings.spec.mjs:11:1

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 404

Call Log:
- Timeout 3000ms exceeded while waiting on the predicate
```

# Page snapshot

```yaml
- generic [ref=e3]:
  - banner [ref=e4]:
    - link "Skip to main content" [ref=e5] [cursor=pointer]:
      - /url: "#main"
    - generic [ref=e6]: Marketplace console
    - generic [ref=e7]: seller
    - button "Sign out" [ref=e8] [cursor=pointer]
  - navigation "Console" [ref=e9]:
    - link "Listings" [ref=e10] [cursor=pointer]:
      - /url: "#/listings"
    - link "New listing" [ref=e11] [cursor=pointer]:
      - /url: "#/listings/new"
    - link "Orders" [ref=e12] [cursor=pointer]:
      - /url: "#/orders"
    - link "Returns" [ref=e13] [cursor=pointer]:
      - /url: "#/returns"
    - link "Payouts" [ref=e14] [cursor=pointer]:
      - /url: "#/payouts"
  - main [ref=e16]:
    - heading "Publish, unpublish, update price and stock" [level=1] [ref=e17]
    - generic [ref=e18]:
      - table [ref=e19]:
        - caption [ref=e20]: Your listings
        - rowgroup [ref=e21]:
          - row [ref=e22]:
            - columnheader "Title" [ref=e23]
            - columnheader "Status" [ref=e24]
            - columnheader "Price" [ref=e25]
            - columnheader "Still missing" [ref=e26]
            - columnheader "Actions" [ref=e27]
        - rowgroup [ref=e28]:
          - row [ref=e29]:
            - cell "Publish lamp mv9kxfcc-trrp6" [ref=e30]
            - cell "published" [ref=e31]
            - cell "€25.00" [ref=e33]
            - cell "Nothing" [ref=e34]
            - cell [ref=e35]:
              - generic [ref=e36]:
                - link "Price" [ref=e37] [cursor=pointer]:
                  - /url: "#/listings/04f36503-ec54-4b99-bb08-6b52c1696b3d/fees"
                - button "Stock" [ref=e38] [cursor=pointer]
                - button "Unpublish" [ref=e39] [cursor=pointer]
          - row [ref=e40]:
            - cell "Cart keep lamp mv9kxdei-zoqsf" [ref=e41]
            - cell "published" [ref=e42]
            - cell "€25.00" [ref=e44]
            - cell "Nothing" [ref=e45]
            - cell [ref=e46]:
              - generic [ref=e47]:
                - link "Price" [ref=e48] [cursor=pointer]:
                  - /url: "#/listings/3590a585-7623-41b1-a6b1-8c8cb47697c2/fees"
                - button "Stock" [ref=e49] [cursor=pointer]
                - button "Unpublish" [ref=e50] [cursor=pointer]
          - row [ref=e51]:
            - cell "Synthetic lamp mv9kxd5w-o4s3o" [ref=e52]
            - cell "published" [ref=e53]
            - cell "€25.00" [ref=e55]
            - cell "Nothing" [ref=e56]
            - cell [ref=e57]:
              - generic [ref=e58]:
                - link "Price" [ref=e59] [cursor=pointer]:
                  - /url: "#/listings/4d1bfb76-0efa-4f87-9669-1fb54da7c308/fees"
                - button "Stock" [ref=e60] [cursor=pointer]
                - button "Unpublish" [ref=e61] [cursor=pointer]
          - row [ref=e62]:
            - cell "Synthetic lamp mv9kxb9h-r0arq" [ref=e63]
            - cell "published" [ref=e64]
            - cell "€25.00" [ref=e66]
            - cell "Nothing" [ref=e67]
            - cell [ref=e68]:
              - generic [ref=e69]:
                - link "Price" [ref=e70] [cursor=pointer]:
                  - /url: "#/listings/90164109-857d-4853-9d82-c2c8885eafae/fees"
                - button "Stock" [ref=e71] [cursor=pointer]
                - button "Unpublish" [ref=e72] [cursor=pointer]
          - row [ref=e73]:
            - cell "Synthetic lamp mv9kxb8r-4jcvs" [ref=e74]
            - cell "published" [ref=e75]
            - cell "€25.00" [ref=e77]
            - cell "Nothing" [ref=e78]
            - cell [ref=e79]:
              - generic [ref=e80]:
                - link "Price" [ref=e81] [cursor=pointer]:
                  - /url: "#/listings/bb2875a0-9e5b-4c39-94b2-b531eafa1ee3/fees"
                - button "Stock" [ref=e82] [cursor=pointer]
                - button "Unpublish" [ref=e83] [cursor=pointer]
          - row [ref=e84]:
            - cell "Range cheap rangemv9kxawk-icgyr" [ref=e85]
            - cell "published" [ref=e86]
            - cell "€10.00" [ref=e88]
            - cell "Nothing" [ref=e89]
            - cell [ref=e90]:
              - generic [ref=e91]:
                - link "Price" [ref=e92] [cursor=pointer]:
                  - /url: "#/listings/c5644e56-4f75-4326-aaf7-7923bb41871c/fees"
                - button "Stock" [ref=e93] [cursor=pointer]
                - button "Unpublish" [ref=e94] [cursor=pointer]
          - row [ref=e95]:
            - cell "Synthetic lamp mv9kx82e-h9fe6" [ref=e96]
            - cell "published" [ref=e97]
            - cell "€25.00" [ref=e99]
            - cell "Nothing" [ref=e100]
            - cell [ref=e101]:
              - generic [ref=e102]:
                - link "Price" [ref=e103] [cursor=pointer]:
                  - /url: "#/listings/2a848e4e-04fe-4005-9d86-f1563a15e3f9/fees"
                - button "Stock" [ref=e104] [cursor=pointer]
                - button "Unpublish" [ref=e105] [cursor=pointer]
          - row [ref=e106]:
            - cell "Pay lamp mv9kx5j5-zokgl" [ref=e107]
            - cell "published" [ref=e108]
            - cell "€25.00" [ref=e110]
            - cell "Nothing" [ref=e111]
            - cell [ref=e112]:
              - generic [ref=e113]:
                - link "Price" [ref=e114] [cursor=pointer]:
                  - /url: "#/listings/d575d81e-d5cb-4485-8843-a1c118243e74/fees"
                - button "Stock" [ref=e115] [cursor=pointer]
                - button "Unpublish" [ref=e116] [cursor=pointer]
          - row [ref=e117]:
            - cell "Synthetic lamp mv9kx492-24vri" [ref=e118]
            - cell "published" [ref=e119]
            - cell "€25.00" [ref=e121]
            - cell "Nothing" [ref=e122]
            - cell [ref=e123]:
              - generic [ref=e124]:
                - link "Price" [ref=e125] [cursor=pointer]:
                  - /url: "#/listings/ab8df008-3eb9-4838-a15a-4f1678e20350/fees"
                - button "Stock" [ref=e126] [cursor=pointer]
                - button "Unpublish" [ref=e127] [cursor=pointer]
          - row [ref=e128]:
            - cell "Synthetic lamp mv9kx3ls-qzaf5" [ref=e129]
            - cell "published" [ref=e130]
            - cell "€25.00" [ref=e132]
            - cell "Nothing" [ref=e133]
            - cell [ref=e134]:
              - generic [ref=e135]:
                - link "Price" [ref=e136] [cursor=pointer]:
                  - /url: "#/listings/19d4e2f6-da7c-48f6-9400-237c1f132cb2/fees"
                - button "Stock" [ref=e137] [cursor=pointer]
                - button "Unpublish" [ref=e138] [cursor=pointer]
          - row [ref=e139]:
            - cell "Search lamp keywordmv9kx3go-csbpc" [ref=e140]
            - cell "published" [ref=e141]
            - cell "€25.00" [ref=e143]
            - cell "Nothing" [ref=e144]
            - cell [ref=e145]:
              - generic [ref=e146]:
                - link "Price" [ref=e147] [cursor=pointer]:
                  - /url: "#/listings/055f74ac-7d7f-4635-b251-6d7de82aa7da/fees"
                - button "Stock" [ref=e148] [cursor=pointer]
                - button "Unpublish" [ref=e149] [cursor=pointer]
          - row [ref=e150]:
            - cell "Remove lamp mv9kx2zb-hfg8a" [ref=e151]
            - cell "published" [ref=e152]
            - cell "€25.00" [ref=e154]
            - cell "Nothing" [ref=e155]
            - cell [ref=e156]:
              - generic [ref=e157]:
                - link "Price" [ref=e158] [cursor=pointer]:
                  - /url: "#/listings/2701367c-980e-43d3-b81c-ac6afab652c7/fees"
                - button "Stock" [ref=e159] [cursor=pointer]
                - button "Unpublish" [ref=e160] [cursor=pointer]
          - row [ref=e161]:
            - cell "Synthetic lamp mv9kwxe4-v347v" [ref=e162]
            - cell "published" [ref=e163]
            - cell "€25.00" [ref=e165]
            - cell "Nothing" [ref=e166]
            - cell [ref=e167]:
              - generic [ref=e168]:
                - link "Price" [ref=e169] [cursor=pointer]:
                  - /url: "#/listings/b78b13b8-32bc-4c6b-ad97-85bc172aa473/fees"
                - button "Stock" [ref=e170] [cursor=pointer]
                - button "Unpublish" [ref=e171] [cursor=pointer]
          - row [ref=e172]:
            - cell "Synthetic lamp mv9kwv0v-xed4e" [ref=e173]
            - cell "draft" [ref=e174]
            - cell "€25.00" [ref=e176]
            - cell "photos" [ref=e177]
            - cell [ref=e178]:
              - generic [ref=e179]:
                - link "Price" [ref=e180] [cursor=pointer]:
                  - /url: "#/listings/ba2b88e6-aae3-4d49-8a16-83a4f263deaf/fees"
                - button "Stock" [ref=e181] [cursor=pointer]
                - button "Publish" [disabled] [ref=e182]
          - row [ref=e183]:
            - cell "Synthetic lamp mv9kwtk3-nlriv" [ref=e184]
            - cell "draft" [ref=e185]
            - cell "€100.00" [ref=e187]
            - cell "category_id, photos" [ref=e188]
            - cell [ref=e189]:
              - generic [ref=e190]:
                - link "Price" [ref=e191] [cursor=pointer]:
                  - /url: "#/listings/8a9c5394-8a01-4418-83a0-0f73f5b8a9da/fees"
                - button "Stock" [ref=e192] [cursor=pointer]
                - button "Publish" [disabled] [ref=e193]
          - row [ref=e194]:
            - cell "Synthetic lamp mv9kwtb5-002o8" [ref=e195]
            - cell "published" [ref=e196]
            - cell "€25.00" [ref=e198]
            - cell "Nothing" [ref=e199]
            - cell [ref=e200]:
              - generic [ref=e201]:
                - link "Price" [ref=e202] [cursor=pointer]:
                  - /url: "#/listings/6e20b7f4-886e-4aa0-b3a3-f7f4e0db0e67/fees"
                - button "Stock" [ref=e203] [cursor=pointer]
                - button "Unpublish" [ref=e204] [cursor=pointer]
          - row [ref=e205]:
            - cell "Browse lamp mv9kwsur-ap4ap" [ref=e206]
            - cell "published" [ref=e207]
            - cell "€25.00" [ref=e209]
            - cell "Nothing" [ref=e210]
            - cell [ref=e211]:
              - generic [ref=e212]:
                - link "Price" [ref=e213] [cursor=pointer]:
                  - /url: "#/listings/d4c1ea69-d5b6-4ad2-a302-4f4b4c4ed1e5/fees"
                - button "Stock" [ref=e214] [cursor=pointer]
                - button "Unpublish" [ref=e215] [cursor=pointer]
          - row [ref=e216]:
            - cell "Cart lamp mv9kwsqk-kr6gk" [ref=e217]
            - cell "published" [ref=e218]
            - cell "€25.00" [ref=e220]
            - cell "Nothing" [ref=e221]
            - cell [ref=e222]:
              - generic [ref=e223]:
                - link "Price" [ref=e224] [cursor=pointer]:
                  - /url: "#/listings/4b8337f9-06a5-43ef-9e21-010dcd5d30b5/fees"
                - button "Stock" [ref=e225] [cursor=pointer]
                - button "Unpublish" [ref=e226] [cursor=pointer]
          - row [ref=e227]:
            - cell "Synthetic lamp mv9kwsri-o0qgw" [ref=e228]
            - cell "published" [ref=e229]
            - cell "€25.00" [ref=e231]
            - cell "Nothing" [ref=e232]
            - cell [ref=e233]:
              - generic [ref=e234]:
                - link "Price" [ref=e235] [cursor=pointer]:
                  - /url: "#/listings/668a7d5d-de65-4301-98a3-aaf7dc72505e/fees"
                - button "Stock" [ref=e236] [cursor=pointer]
                - button "Unpublish" [ref=e237] [cursor=pointer]
          - row [ref=e238]:
            - cell "t" [ref=e239]
            - cell "published" [ref=e240]
            - cell "€25.00" [ref=e242]
            - cell "Nothing" [ref=e243]
            - cell [ref=e244]:
              - generic [ref=e245]:
                - link "Price" [ref=e246] [cursor=pointer]:
                  - /url: "#/listings/3219752d-8f76-4555-8fa7-17e98589d3ed/fees"
                - button "Stock" [ref=e247] [cursor=pointer]
                - button "Unpublish" [ref=e248] [cursor=pointer]
      - navigation "Pages" [ref=e249]:
        - button "Previous page" [disabled] [ref=e250]
        - generic [ref=e251]: 20 per page
        - button "Next page" [ref=e252] [cursor=pointer]
```

# Test source

```ts
  1  | // End-to-end journeys of TS-04, steps 4 to 6: publish and unpublish, change price and stock. Every test name starts with the QA case ids it certifies.
  2  | import { expect, test } from '@playwright/test';
  3  | import { uniq } from '../helpers/api.mjs';
  4  | import { config, settle } from '../helpers/env.mjs';
  5  | import { apis, createDraft, ensureCategory, publishedListing } from '../helpers/flows.mjs';
  6  | import { screen, signIn } from '../helpers/ui.mjs';
  7  | 
  8  | const c = config();
  9  | const found = { timeout: settle };
  10 | 
  11 | test('TC-04-56 TC-04-57 Seller publishes a complete draft so it appears in browse and search and unpublishes it so it no longer appears', async ({ page, request }) => {
  12 |   const a = apis(request, c);
  13 |   const category = await ensureCategory(a.operator);
  14 |   const draft = await createDraft(a.seller, { category_id: category, title: uniq('Publish lamp') });
  15 |   expect((await a.seller.post(`/v1/listings/${draft.listing_id}/photos`, { file_name: 'lamp.png', content_type: 'image/png', size_bytes: 1000, alt_text: 'A synthetic lamp' })).status).toBe(201);
  16 |   await signIn(page, c.tokens.seller);
  17 |   await page.goto(`${c.console}/#/listings`);
  18 |   const row = screen(page, 'SCR-12').locator('tbody tr').filter({ hasText: draft.title });
  19 |   await row.getByRole('button', { name: 'Publish' }).click();
  20 |   await expect(row.locator('[data-component="status-badge"]')).toHaveText('published', found);
> 21 |   await expect.poll(async () => (await a.anonymous.get(`/v1/products/${draft.listing_id}`)).status, found).toBe(200);
     |                                                                                                            ^ Error: expect(received).toBe(expected) // Object.is equality
  22 |   await row.getByRole('button', { name: 'Unpublish' }).click();
  23 |   await page.getByRole('dialog', { name: 'Unpublish this listing' }).getByRole('button', { name: 'Unpublish' }).click();
  24 |   await expect(row.locator('[data-component="status-badge"]')).toHaveText('unpublished', found);
  25 |   await expect.poll(async () => (await a.anonymous.get(`/v1/products/${draft.listing_id}`)).status, found).toBe(404);
  26 |   expect((await a.seller.get(`/v1/listings/${draft.listing_id}`)).status, 'the seller still reads the listing').toBe(200);
  27 | });
  28 | 
  29 | test('TC-04-58 Seller changes price and stock and customers see the new values; a listing with zero stock cannot be ordered', async ({ page, request }) => {
  30 |   const a = apis(request, c);
  31 |   const listing = await publishedListing(a, { title: uniq('Change lamp'), stock: 3 });
  32 |   await signIn(page, c.tokens.seller);
  33 |   await page.goto(`${c.console}/#/listings`);
  34 |   const row = screen(page, 'SCR-12').locator('tbody tr').filter({ hasText: listing.title });
  35 |   await row.getByRole('button', { name: 'Stock' }).click();
  36 |   await screen(page, 'SCR-12').getByLabel('New stock').fill('0');
  37 |   await screen(page, 'SCR-12').getByRole('button', { name: 'Update stock' }).click();
  38 |   await expect.poll(async () => (await a.anonymous.get(`/v1/products/${listing.listing_id}`)).body.available_quantity, found).toBe(0);
  39 |   await page.goto(`${c.storefront}/#/product/${listing.listing_id}`);
  40 |   await expect(screen(page, 'SCR-03')).toContainText('Sold out', found);
  41 |   await expect(screen(page, 'SCR-03').getByRole('button', { name: 'Add to cart' })).toBeDisabled();
  42 | });
  43 | 
  44 | test('TC-04-102 A price change that the seller saves is shown to customers on the product page', async ({ page, request }) => {
  45 |   const a = apis(request, c);
  46 |   const listing = await publishedListing(a, { title: uniq('Price lamp'), price: 2500 });
  47 |   await signIn(page, c.tokens.seller);
  48 |   await page.goto(`${c.console}/#/listings/${listing.listing_id}/fees`);
  49 |   await screen(page, 'SCR-22').getByLabel('Change the price').fill('31');
  50 |   await screen(page, 'SCR-22').getByRole('button', { name: 'Update price' }).click();
  51 |   await expect(screen(page, 'SCR-22').locator('[data-component="fee-preview"]')).toContainText('31.00', found);
  52 |   const customer = await page.context().newPage();
  53 |   await customer.goto(`${c.storefront}/#/product/${listing.listing_id}`);
  54 |   await expect(screen(customer, 'SCR-03').locator('[data-component="price-display"]')).toContainText('31.00', found);
  55 | });
  56 | 
  57 | test('TC-02-42 TC-04-78 The listings screens show the same listings and statuses that the API returns to the seller and to the operator', async ({ page, request }) => {
  58 |   const a = apis(request, c);
  59 |   const listing = await publishedListing(a, { title: uniq('Agree lamp') });
  60 |   await signIn(page, c.tokens.seller);
  61 |   await page.goto(`${c.console}/#/listings`);
  62 |   const row = screen(page, 'SCR-12').locator('tbody tr').filter({ hasText: listing.title });
  63 |   await expect(row.locator('[data-component="status-badge"]')).toHaveText(listing.status, found);
  64 |   const operator = await page.context().newPage();
  65 |   await signIn(operator, c.tokens.operator);
  66 |   await operator.goto(`${c.console}/#/removals`);
  67 |   const removal = screen(operator, 'SCR-18').locator('tbody tr').filter({ hasText: listing.title });
  68 |   await expect(removal.locator('[data-component="status-badge"]')).toHaveText('published', found);
  69 |   await expect(removal).toContainText(listing.seller_id);
  70 | });
  71 | 
```