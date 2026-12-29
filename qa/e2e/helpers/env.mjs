// Configuration of the end-to-end suite. Everything comes from the environment; nothing is written into the tests.
// TARGET_ENV: test, stage or local-stand-in (a dry run, never evidence from an environment).
// BASE_URL: the storefront. CONSOLE_URL: the console. API_BASE_URL: the API gateway.
// E2E_TOKEN_*: tokens of the synthetic people of the environment (from the secret store). PAYMENT_SIGNING_SECRET: the secret of the payment double (from the secret store).
import assert from 'node:assert/strict';

export function config() {
  const e = process.env;
  assert.ok(e.BASE_URL, 'BASE_URL must be set to the address of the storefront');
  return {
    target: e.TARGET_ENV ?? 'local-stand-in',
    storefront: e.BASE_URL,
    console: e.CONSOLE_URL ?? e.BASE_URL,
    api: e.API_BASE_URL,
    secret: e.PAYMENT_SIGNING_SECRET,
    pool: (e.E2E_TOKEN_CUSTOMER_POOL ?? '').split(',').filter(Boolean),
    tokens: {
      customer: e.E2E_TOKEN_CUSTOMER,
      customerB: e.E2E_TOKEN_CUSTOMER_B,
      seller: e.E2E_TOKEN_SELLER,
      sellerB: e.E2E_TOKEN_SELLER_B,
      operator: e.E2E_TOKEN_OPERATOR,
      applicant: e.E2E_TOKEN_APPLICANT,
      applicantB: e.E2E_TOKEN_APPLICANT_B,
      agent: e.E2E_TOKEN_AGENT,
      applicantC: e.E2E_TOKEN_APPLICANT_C,
      applicantD: e.E2E_TOKEN_APPLICANT_D,
      expired: e.E2E_TOKEN_EXPIRED,
    },
  };
}

// A run id that makes the data of one run recognisable and unique.
export const runId = () => `e2e-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

export function percentile(values, pct) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.ceil((pct / 100) * sorted.length) - 1)];
}

// How long a journey waits for an effect that travels over the event bus (a published listing reaching search, a payment reaching the order); the wait is a retrying assertion with this limit.
export const settle = Number(process.env.SETTLE_TIMEOUT_MS ?? 30_000);
