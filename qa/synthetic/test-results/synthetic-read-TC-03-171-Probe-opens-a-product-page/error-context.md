# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: synthetic-read.spec.mjs >> TC-03-171 Probe opens a product page
- Location: tests\synthetic-read.spec.mjs:38:1

# Error details

```
Test timeout of 120000ms exceeded.
```

```
Error: locator.click: Test timeout of 120000ms exceeded.
Call log:
  - waiting for locator('[data-screen="SCR-02"]').locator('[data-component="product-card"]').first().getByRole('link')

```

# Page snapshot

```yaml
- generic [ref=e3]:
  - banner [ref=e4]:
    - link "Skip to main content" [ref=e5] [cursor=pointer]:
      - /url: "#main"
    - link "Marketplace home" [ref=e6] [cursor=pointer]:
      - /url: "#/"
      - text: Marketplace
    - search [ref=e7]:
      - generic [ref=e8]: Search products
      - searchbox "Search products" [ref=e9]
      - button "Search" [ref=e10] [cursor=pointer]
    - navigation "Account" [ref=e11]:
      - link "Cart" [ref=e12] [cursor=pointer]:
        - /url: "#/cart"
      - link "Sign in" [ref=e13] [cursor=pointer]:
        - /url: "#/sign-in"
  - main [ref=e15]:
    - heading "Search, filter and sort" [level=1] [ref=e16]
    - generic [ref=e17]:
      - generic [ref=e18]:
        - generic [ref=e19]: Search
        - searchbox "Search" [ref=e20]: lamp
      - generic [ref=e21]:
        - generic [ref=e22]:
          - generic [ref=e23]: Lowest price
          - spinbutton "Lowest price" [ref=e24]
        - generic [ref=e25]:
          - generic [ref=e26]: Highest price
          - spinbutton "Highest price" [ref=e27]
        - generic [ref=e28]:
          - generic [ref=e29]: Lowest rating
          - combobox "Lowest rating" [ref=e30]:
            - option "Any" [selected]
            - option "3 and up"
            - option "4 and up"
        - generic [ref=e31]:
          - generic [ref=e32]: Sort by
          - combobox "Sort by" [ref=e33]:
            - option "Best match" [selected]
            - option "Price, lowest first"
            - option "Price, highest first"
            - option "Best rated"
            - option "Newest"
      - button "Apply" [ref=e34] [cursor=pointer]
    - generic [ref=e35]:
      - heading "No products match" [level=2] [ref=e36]
      - paragraph [ref=e37]: Try fewer words, widen the price range or browse a category.
      - link "Browse categories" [ref=e38] [cursor=pointer]:
        - /url: "#/"
```

# Test source

```ts
  1   | // Read-only probes of the synthetic cases (staging and production). They sign in as a dedicated synthetic account, open screens, read and look.
  2   | // They never add, change or delete data; the probes that must write live in probes-stage.mjs and clean up after themselves.
  3   | // The same functions run as the scheduled Cloud Run job and from the pipeline (tests/*.spec.mjs). Screens are found by their data-screen marker.
  4   | import { expect } from '@playwright/test';
  5   | import { settings, tokenFor } from './credentials.mjs';
  6   | 
  7   | const screen = (page, id) => page.locator(`[data-screen="${id}"]`);
  8   | 
  9   | async function openAs(page, role, base, route) {
  10  |   const token = await tokenFor(role);
  11  |   await page.addInitScript((value) => sessionStorage.setItem('marketplace.token', value), token);
  12  |   return page.goto(`${base}/#${route}`);
  13  | }
  14  | 
  15  | // TC-01-67: the production console offers no case queue (release 1 scope).
  16  | export async function probeNoCaseQueue(page) {
  17  |   const s = settings();
  18  |   await openAs(page, 'operator', s.console, '/');
  19  |   const navigation = page.getByRole('navigation', { name: 'Console' });
  20  |   await expect(navigation).toBeVisible();
  21  |   expect((await navigation.getByRole('link').allTextContents()).filter((text) => /case|queue|agent/i.test(text))).toEqual([]);
  22  | }
  23  | 
  24  | // TC-01-69, TC-02-162, TC-04-203 and TC-03-176: the main journey of the persona is available; the share of successful runs over the month is the availability.
  25  | export async function probeConsoleAvailable(page, role, firstScreen) {
  26  |   const s = settings();
  27  |   const response = await openAs(page, role, s.console, firstScreen.route);
  28  |   expect(response.status()).toBe(200);
  29  |   await expect(screen(page, firstScreen.marker)).toBeVisible();
  30  |   await expect(screen(page, firstScreen.marker).getByRole('alert')).toHaveCount(0);
  31  | }
  32  | 
  33  | export async function probeStorefrontAvailable(page) {
  34  |   const s = settings();
  35  |   const response = await page.goto(`${s.storefront}/#/`);
  36  |   expect(response.status()).toBe(200);
  37  |   await expect(screen(page, 'SCR-01')).toBeVisible();
  38  |   await expect(screen(page, 'SCR-01').getByRole('alert')).toHaveCount(0);
  39  |   await expect(screen(page, 'SCR-01').getByRole('navigation', { name: 'Categories' })).toBeVisible();
  40  | }
  41  | 
  42  | // TC-02-157: the operator opens the trade dashboard; the five counts are shown (or the empty state of a month without trade).
  43  | export async function probeDashboard(page) {
  44  |   const s = settings();
  45  |   await openAs(page, 'operator', s.console, '/dashboard');
  46  |   const view = screen(page, 'SCR-20');
  47  |   await expect(view).toBeVisible();
  48  |   await expect(view.getByRole('alert')).toHaveCount(0);
  49  |   await expect(view.getByRole('term').or(view.getByRole('heading', { name: 'No trade in this month' })).first()).toBeVisible();
  50  | }
  51  | 
  52  | // TC-02-158: the audit record of the last day is read; entries carry operator, subject, reason and time. Nothing is created.
  53  | export async function probeAuditRecord(page) {
  54  |   const s = settings();
  55  |   const token = await tokenFor('operator');
  56  |   const res = await page.request.get(`${s.api}/v1/audit-entries`, { headers: { authorization: `Bearer ${token}` } });
  57  |   expect(res.status()).toBe(200);
  58  |   for (const entry of (await res.json()).items) expect(Object.keys(entry)).toEqual(expect.arrayContaining(['operator_id', 'subject_id', 'reason', 'occurred_at']));
  59  | }
  60  | 
  61  | // TC-03-169: a category page of the synthetic category shows at most 24 products with image, title, price and seller name.
  62  | export async function probeCategoryPage(page) {
  63  |   const s = settings();
  64  |   await page.goto(`${s.storefront}/#/`);
  65  |   const first = screen(page, 'SCR-01').getByRole('navigation', { name: 'Categories' }).getByRole('link').first();
  66  |   await first.click();
  67  |   const cards = screen(page, 'SCR-01').locator('[data-component="product-card"]');
  68  |   await expect(cards.first()).toBeVisible();
  69  |   expect(await cards.count()).toBeLessThanOrEqual(24);
  70  |   await expect(cards.first().getByRole('img')).toBeVisible();
  71  |   await expect(cards.first().locator('[data-component="price-display"]')).toBeVisible();
  72  | }
  73  | 
  74  | // TC-03-170: a keyword search is timed on every run; the 95th percentile over a week is judged from the metric, a single run must not exceed the limit.
  75  | export async function probeSearchTiming(page) {
  76  |   const s = settings();
  77  |   const start = Date.now();
  78  |   await page.goto(`${s.storefront}/#/search?q=${encodeURIComponent(s.keyword)}`);
  79  |   await expect(screen(page, 'SCR-02').locator('[data-component="product-card"]').first()).toBeVisible();
  80  |   const took = Date.now() - start;
  81  |   expect(took, `the search took ${took} ms`).toBeLessThanOrEqual(s.searchLimitMs);
  82  |   return took;
  83  | }
  84  | 
  85  | // TC-03-171: a synthetic product page shows photos, price, availability, seller name and rating.
  86  | export async function probeProductPage(page) {
  87  |   const s = settings();
  88  |   await page.goto(`${s.storefront}/#/search?q=${encodeURIComponent(s.keyword)}`);
> 89  |   await screen(page, 'SCR-02').locator('[data-component="product-card"]').first().getByRole('link').click();
      |                                                                                                     ^ Error: locator.click: Test timeout of 120000ms exceeded.
  90  |   const view = screen(page, 'SCR-03');
  91  |   await expect(view.getByRole('img').first()).toBeVisible();
  92  |   await expect(view.locator('[data-component="price-display"]')).toBeVisible();
  93  |   await expect(view).toContainText(/available|Sold out/);
  94  |   await expect(view).toContainText(/Sold by\s+\S+/);
  95  |   await expect(view.locator('[data-component="rating"]')).toBeVisible();
  96  | }
  97  | 
  98  | // TC-04-198: the synthetic seller opens the listings screen; the listings of the account are shown and nothing is changed.
  99  | export async function probeSellerListings(page) {
  100 |   const s = settings();
  101 |   await openAs(page, 'seller', s.console, '/listings');
  102 |   const view = screen(page, 'SCR-12');
  103 |   await expect(view).toBeVisible();
  104 |   await expect(view.getByRole('alert')).toHaveCount(0);
  105 |   await expect(view.getByRole('table', { name: 'Your listings' }).or(view.getByRole('heading', { name: 'No listings yet' }))).toBeVisible();
  106 | }
  107 | 
  108 | // TC-01-74, TC-02-170, TC-03-188 and TC-04-211 (staging): the age of the latest database backup is read and stays within the recovery point. The restore time comes from the latest restore drill.
  109 | export async function probeBackupAge() {
  110 |   const s = settings();
  111 |   const url = process.env.BACKUP_LIST_URL;
  112 |   expect(url, 'BACKUP_LIST_URL: the read-only list of the database backups of the environment').toBeTruthy();
  113 |   const { GoogleAuth } = await import('google-auth-library');
  114 |   const client = await new GoogleAuth().getClient();
  115 |   const answer = await client.request({ url });
  116 |   const newest = Math.max(...(answer.data.backups ?? []).map((b) => Date.parse(b.snapshotTime)));
  117 |   expect(Number.isFinite(newest), 'the environment has at least one backup').toBe(true);
  118 |   expect((Date.now() - newest) / 3_600_000, 'age of the latest backup in hours').toBeLessThanOrEqual(s.backupWindowHours);
  119 | }
  120 | 
```