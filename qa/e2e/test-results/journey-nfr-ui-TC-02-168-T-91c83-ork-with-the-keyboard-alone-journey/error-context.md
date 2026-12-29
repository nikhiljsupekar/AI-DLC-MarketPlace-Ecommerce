# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: journey-nfr-ui.spec.mjs >> TC-02-168 The operator screens and the reason dialogs have no contrast or target-size failures and work with the keyboard alone
- Location: tests\journey-nfr-ui.spec.mjs:38:1

# Error details

```
Error: Escape closes the reason dialog

expect(locator).toHaveCount(expected) failed

Locator:  getByRole('dialog', { name: 'Change the commission' })
Expected: 0
Received: 1
Timeout:  7000ms

Call log:
  - Escape closes the reason dialog getByRole('dialog', { name: 'Change the commission' }) with timeout 7000ms
  - waiting for getByRole('dialog', { name: 'Change the commission' })
    17 × locator resolved to 1 element
       - unexpected value "1"

```

# Page snapshot

```yaml
- generic [ref=e3]:
  - banner [ref=e4]:
    - link "Skip to main content" [ref=e5] [cursor=pointer]:
      - /url: "#main"
    - generic [ref=e6]: Marketplace console
    - generic [ref=e7]: operator
    - button "Sign out" [ref=e8] [cursor=pointer]
  - navigation "Console" [ref=e9]:
    - link "Seller applications" [ref=e10] [cursor=pointer]:
      - /url: "#/applications"
    - link "Listings" [ref=e11] [cursor=pointer]:
      - /url: "#/removals"
    - link "Categories and commission" [ref=e12] [cursor=pointer]:
      - /url: "#/categories"
    - link "Disputes" [ref=e13] [cursor=pointer]:
      - /url: "#/disputes"
    - link "Dashboard" [ref=e14] [cursor=pointer]:
      - /url: "#/dashboard"
  - main [ref=e16]:
    - heading "Set categories and commission" [level=1] [ref=e17]
    - region "Categories" [ref=e18]:
      - table [ref=e19]:
        - caption [ref=e20]: Categories
        - rowgroup [ref=e21]:
          - row [ref=e22]:
            - columnheader "Name" [ref=e23]
            - columnheader "Extra fields" [ref=e24]
        - rowgroup [ref=e25]:
          - row [ref=e26]:
            - cell "Operator category mv9kwudp-7ival" [ref=e27]
            - cell "None" [ref=e28]
          - row [ref=e29]:
            - cell "Synthetic category mv9kdyp6-9z3va" [ref=e30]
            - cell "None" [ref=e31]
          - row [ref=e32]:
            - cell "Empty category mv9kh6wb-tqu9x" [ref=e33]
            - cell "None" [ref=e34]
          - row [ref=e35]:
            - cell "cat a1" [ref=e36]
            - cell "None" [ref=e37]
      - generic [ref=e38]:
        - generic [ref=e39]:
          - generic [ref=e40]: New category
          - textbox "New category" [ref=e41]
          - generic [ref=e42]: The name must be unique
        - button "Add category" [disabled] [ref=e43]
    - region "Commission" [ref=e44]:
      - paragraph [ref=e45]: "Current commission: 11 percent since 2026-10-15."
      - generic [ref=e46]:
        - generic [ref=e47]:
          - generic [ref=e48]: New rate in percent
          - spinbutton "New rate in percent" [ref=e49]: "11"
          - generic [ref=e50]: From 0 to 100; it applies to orders created after the change
        - button "Change commission" [active] [ref=e51] [cursor=pointer]
      - dialog "Change the commission" [ref=e52]:
        - heading "Change the commission" [level=2] [ref=e53]
        - generic [ref=e54]:
          - generic [ref=e55]: Reason
          - textbox "Reason" [ref=e56]
          - generic [ref=e57]: At least 10 characters. The reason is kept in the audit record for 12 months.
        - generic [ref=e58]:
          - button "Change commission" [disabled] [ref=e59]
          - button "Cancel" [ref=e60] [cursor=pointer]
      - generic [ref=e61]:
        - table [ref=e62]:
          - caption [ref=e63]: Commission history
          - rowgroup [ref=e64]:
            - row [ref=e65]:
              - columnheader "Rate" [ref=e66]
              - columnheader "Reason" [ref=e67]
              - columnheader "Set by" [ref=e68]
              - columnheader "From" [ref=e69]
          - rowgroup [ref=e70]:
            - row [ref=e71]:
              - cell "11 percent" [ref=e72]
              - cell "Checked by the end-to-end journey" [ref=e73]
              - cell "cccccccc-cccc-4ccc-8ccc-ccccccccccc1" [ref=e74]
              - cell "2026-10-15" [ref=e75]
        - navigation "Pages" [ref=e76]:
          - button "Previous page" [disabled] [ref=e77]
          - generic [ref=e78]: 20 per page
          - button "Next page" [disabled] [ref=e79]
```

# Test source

```ts
  1   | // Non-functional end-to-end cases that are measured through the screens: accessibility checks, responsive layout, page load time and the scope guard of the deferred support console.
  2   | // Automated accessibility checks find only some problems; the README says that a human review remains. Every test name starts with the QA case ids it certifies.
  3   | import AxeBuilder from '@axe-core/playwright';
  4   | import { expect, test } from '@playwright/test';
  5   | import { config, percentile, settle } from '../helpers/env.mjs';
  6   | import { apis, publishedListing } from '../helpers/flows.mjs';
  7   | import { screen, signIn } from '../helpers/ui.mjs';
  8   | 
  9   | const c = config();
  10  | const found = { timeout: settle };
  11  | const RULES = ['color-contrast', 'target-size'];
  12  | const SAMPLES = Number(process.env.E2E_LOAD_SAMPLES ?? 20);
  13  | 
  14  | async function scan(page, base, route, marker) {
  15  |   await page.goto(`${base}/#${route}`);
  16  |   await expect(screen(page, marker)).toBeVisible(found);
  17  |   const result = await new AxeBuilder({ page }).withRules(RULES).analyze();
  18  |   return result.violations.map((v) => `${route}: ${v.id} on ${v.nodes.length} element(s)`);
  19  | }
  20  | 
  21  | async function noOverflow(page, base, route, marker, widths) {
  22  |   const failures = [];
  23  |   for (const width of widths) {
  24  |     await page.setViewportSize({ width, height: 900 });
  25  |     await page.goto(`${base}/#${route}`);
  26  |     await expect(screen(page, marker)).toBeVisible(found);
  27  |     const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  28  |     if (overflow > 0) failures.push(`${route} at ${width} px overflows by ${overflow} px`);
  29  |   }
  30  |   return failures;
  31  | }
  32  | 
  33  | const OPERATOR_SCREENS = [['/applications', 'SCR-17'], ['/removals', 'SCR-18'], ['/categories', 'SCR-16'], ['/disputes', 'SCR-19'], ['/dashboard', 'SCR-20']];
  34  | const SELLER_SCREENS = [['/register', 'SCR-10'], ['/listings', 'SCR-12'], ['/listings/new', 'SCR-11'], ['/orders', 'SCR-13'], ['/returns', 'SCR-14'], ['/payouts', 'SCR-15']];
  35  | const STOREFRONT_SCREENS = [['/', 'SCR-01'], ['/search', 'SCR-02'], ['/sign-in', 'SCR-05'], ['/cart', 'SCR-04'], ['/orders', 'SCR-07']];
  36  | const WIDTHS = [360, 768, 1920];
  37  | 
  38  | test('TC-02-168 The operator screens and the reason dialogs have no contrast or target-size failures and work with the keyboard alone', async ({ page }) => {
  39  |   await signIn(page, c.tokens.operator);
  40  |   const failures = [];
  41  |   for (const [route, marker] of OPERATOR_SCREENS) failures.push(...(await scan(page, c.console, route, marker)));
  42  |   await page.goto(`${c.console}/#/categories`);
  43  |   await page.getByLabel('New rate in percent').fill('11');
  44  |   await page.keyboard.press('Tab');
  45  |   await expect(page.getByRole('button', { name: 'Change commission' })).toBeFocused();
  46  |   await page.keyboard.press('Enter');
  47  |   const dialog = page.getByRole('dialog', { name: 'Change the commission' });
  48  |   await expect(dialog).toBeVisible();
  49  |   failures.push(...(await new AxeBuilder({ page }).withRules(RULES).analyze()).violations.map((v) => `reason dialog: ${v.id}`));
  50  |   await page.keyboard.press('Escape');
> 51  |   await expect(dialog, 'Escape closes the reason dialog').toHaveCount(0);
      |                                                           ^ Error: Escape closes the reason dialog
  52  |   expect(failures).toEqual([]);
  53  | });
  54  | 
  55  | test('TC-04-209 The seller screens have no contrast or target-size failures and work with the keyboard alone', async ({ page }) => {
  56  |   await signIn(page, c.tokens.seller);
  57  |   const failures = [];
  58  |   for (const [route, marker] of SELLER_SCREENS) failures.push(...(await scan(page, c.console, route, marker)));
  59  |   await page.goto(`${c.console}/#/listings/new`);
  60  |   await page.getByLabel('Title').focus();
  61  |   await page.keyboard.press('Tab');
  62  |   await expect(page.getByLabel('Description')).toBeFocused();
  63  |   expect(failures).toEqual([]);
  64  | });
  65  | 
  66  | test('TC-03-185 The storefront screens have no contrast or target-size failures and work with the keyboard alone', async ({ page }) => {
  67  |   await signIn(page, c.tokens.customer);
  68  |   const failures = [];
  69  |   for (const [route, marker] of STOREFRONT_SCREENS) failures.push(...(await scan(page, c.storefront, route, marker)));
  70  |   await page.goto(`${c.storefront}/#/`);
  71  |   await page.getByRole('link', { name: 'Skip to main content' }).focus();
  72  |   await page.keyboard.press('Tab');
  73  |   await page.keyboard.press('Tab');
  74  |   await expect(page.getByRole('searchbox', { name: 'Search products' })).toBeFocused();
  75  |   await page.keyboard.type('lamp');
  76  |   await page.keyboard.press('Enter');
  77  |   await expect(screen(page, 'SCR-02')).toBeVisible(found);
  78  |   expect(failures).toEqual([]);
  79  | });
  80  | 
  81  | test('TC-02-169 TC-04-210 The console screens show no horizontal scrolling from 360 px to 1920 px', async ({ page }) => {
  82  |   const failures = [];
  83  |   await signIn(page, c.tokens.operator);
  84  |   for (const [route, marker] of OPERATOR_SCREENS) failures.push(...(await noOverflow(page, c.console, route, marker, WIDTHS)));
  85  |   const seller = await page.context().newPage();
  86  |   await signIn(seller, c.tokens.seller);
  87  |   for (const [route, marker] of SELLER_SCREENS) failures.push(...(await noOverflow(seller, c.console, route, marker, WIDTHS)));
  88  |   expect(failures).toEqual([]);
  89  | });
  90  | 
  91  | test('TC-03-186 The storefront screens show no horizontal scrolling from 360 px to 1920 px', async ({ page }) => {
  92  |   await signIn(page, c.tokens.customer);
  93  |   const failures = [];
  94  |   for (const [route, marker] of STOREFRONT_SCREENS) failures.push(...(await noOverflow(page, c.storefront, route, marker, WIDTHS)));
  95  |   expect(failures).toEqual([]);
  96  | });
  97  | 
  98  | async function loadTimes(page, base, route, marker) {
  99  |   const times = [];
  100 |   for (let i = 0; i < SAMPLES; i += 1) {
  101 |     const start = Date.now();
  102 |     await page.goto(`${base}/#${route}`);
  103 |     await page.reload();
  104 |     await expect(screen(page, marker)).toBeVisible(found);
  105 |     times.push(Date.now() - start);
  106 |   }
  107 |   return times;
  108 | }
  109 | 
  110 | test('TC-03-173 The category, search and product pages appear within 2 seconds for 95% of loads', async ({ page, request }) => {
  111 |   const listing = await publishedListing(apis(request, c), {});
  112 |   const times = [];
  113 |   for (const [route, marker] of [[`/category/${listing.category_id}`, 'SCR-01'], ['/search?q=lamp', 'SCR-02'], [`/product/${listing.listing_id}`, 'SCR-03']]) times.push(...(await loadTimes(page, c.storefront, route, marker)));
  114 |   expect(percentile(times, 95), `95th percentile of ${times.length} loads: ${times.join(', ')} ms (a single-user sample; the ramp to 500 concurrent users belongs to the load plan)`).toBeLessThanOrEqual(2000);
  115 | });
  116 | 
  117 | test('TC-02-159 TC-04-200 The console pages appear within 2 seconds for 95% of loads', async ({ page }) => {
  118 |   await signIn(page, c.tokens.seller);
  119 |   const times = [];
  120 |   for (const [route, marker] of [['/listings', 'SCR-12'], ['/orders', 'SCR-13']]) times.push(...(await loadTimes(page, c.console, route, marker)));
  121 |   expect(percentile(times, 95), `95th percentile of ${times.length} loads: ${times.join(', ')} ms (a single-user sample)`).toBeLessThanOrEqual(2000);
  122 | });
  123 | 
  124 | test('TC-02-160 The dashboard figures appear within 3 seconds for 95% of loads', async ({ page }) => {
  125 |   await signIn(page, c.tokens.operator);
  126 |   const times = await loadTimes(page, c.console, '/dashboard', 'SCR-20');
  127 |   expect(percentile(times, 95), `95th percentile of ${times.length} loads: ${times.join(', ')} ms (the 3 second target is an assumption)`).toBeLessThanOrEqual(3000);
  128 | });
  129 | 
  130 | test('TC-01-02 TC-01-68 No console role offers a case queue or an agent screen', async ({ page }) => {
  131 |   for (const [token, label] of [[c.tokens.seller, 'seller'], [c.tokens.operator, 'operator']]) {
  132 |     const own = await page.context().newPage();
  133 |     await signIn(own, token);
  134 |     await own.goto(`${c.console}/#/`);
  135 |     const navigation = own.getByRole('navigation', { name: 'Console' });
  136 |     await expect(navigation, `${label} console navigation`).toBeVisible(found);
  137 |     const links = await navigation.getByRole('link').allTextContents();
  138 |     expect(links.filter((text) => /case|queue|agent/i.test(text)), `${label} navigation entries about a case queue`).toEqual([]);
  139 |     await own.goto(`${c.console}/#/cases`);
  140 |     await expect(own.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  141 |   }
  142 | });
  143 | 
```