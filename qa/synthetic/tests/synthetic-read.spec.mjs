// The read-only probes run from the pipeline once after a deployment (staging and production); the scheduled job then repeats them.
// Every test name starts with the synthetic case ids it carries.
import { test } from '@playwright/test';
import { probeAuditRecord, probeCategoryPage, probeConsoleAvailable, probeDashboard, probeNoCaseQueue, probeProductPage, probeSearchTiming, probeSellerListings, probeStorefrontAvailable } from '../canary/probes.mjs';

test('TC-01-67 Probe confirms the production console offers no case queue', async ({ page }) => {
  await probeNoCaseQueue(page);
});

test('TC-01-69 TC-02-162 Console Web: keep the console available to the operator and the support agent', async ({ page }) => {
  await probeConsoleAvailable(page, 'operator', { route: '/applications', marker: 'SCR-17' });
});

test('TC-04-203 Console Web: keep the console available to sellers', async ({ page }) => {
  await probeConsoleAvailable(page, 'seller', { route: '/listings', marker: 'SCR-12' });
});

test('TC-03-176 Storefront Web: be available for customers to browse and order', async ({ page }) => {
  await probeStorefrontAvailable(page);
});

test('TC-02-157 Probe reads the trade dashboard', async ({ page }) => {
  await probeDashboard(page);
});

test('TC-02-158 Probe lists the audit record', async ({ page }) => {
  await probeAuditRecord(page);
});

test('TC-03-169 Probe loads a category page', async ({ page }) => {
  await probeCategoryPage(page);
});

test('TC-03-170 Probe times a keyword search', async ({ page }) => {
  await probeSearchTiming(page);
});

test('TC-03-171 Probe opens a product page', async ({ page }) => {
  await probeProductPage(page);
});

test('TC-04-198 Probe reads the seller listings', async ({ page }) => {
  await probeSellerListings(page);
});
