import { unavailable } from './kernel/errors.mjs';

// The payment provider behind the Payment Service. The provider is not chosen yet (decision D5, open): this adapter speaks a small provider-neutral
// HTTP contract (sessions, session lookup by reference, refunds) so the adapter is the only code to change when the provider is chosen.
// The API key is read from the environment (Secret Manager) and never logged. Card entry happens on the provider's hosted page.
export function createProviderGateway({ fetchImpl, baseUrl, apiKey, timeoutMs }) {
  const request = async (method, path, body) => {
    let res;
    try {
      res = await fetchImpl(`${baseUrl}${path}`, {
        method,
        headers: { authorization: `Bearer ${apiKey}`, 'content-type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch {
      throw unavailable('the payment provider did not answer');
    }
    if (!res.ok) throw unavailable('the payment provider refused the request');
    return res.json();
  };
  return {
    startSession: ({ reference, amount_minor: amount, currency, return_url: returnUrl }) => request('POST', '/sessions', { reference, amount_minor: amount, currency, return_url: returnUrl }),
    lookup: (reference) => request('GET', `/sessions?reference=${encodeURIComponent(reference)}`),
    refund: ({ provider_reference: providerReference, amount_minor: amount, reference }) => request('POST', '/refunds', { provider_reference: providerReference, amount_minor: amount, reference }),
  };
}
