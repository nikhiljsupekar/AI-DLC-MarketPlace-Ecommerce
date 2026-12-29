import { ApiError, unavailable } from './errors.mjs';

// Calls another service of the marketplace. The identity token comes from the platform's metadata server.
const METADATA = 'http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/identity';

export function metadataTokenSource(fetchImpl) {
  return async (audience) => {
    const res = await fetchImpl(`${METADATA}?audience=${encodeURIComponent(audience)}`, { headers: { 'Metadata-Flavor': 'Google' } });
    if (!res.ok) throw unavailable('an identity token could not be obtained');
    return res.text();
  };
}

export function createClient({ baseUrl, fetchImpl, tokenSource }) {
  return {
    // Returns the parsed JSON body of a success; a refusal of the other service becomes the same ApiError; a failure becomes 503.
    async call(method, path, body) {
      let res;
      try {
        const token = await tokenSource(baseUrl);
        res = await fetchImpl(`${baseUrl}${path}`, {
          method,
          headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
          body: body === undefined ? undefined : JSON.stringify(body),
        });
      } catch {
        throw unavailable('another service did not answer');
      }
      const text = await res.text();
      const parsed = text === '' ? {} : JSON.parse(text);
      if (res.status >= 500) throw unavailable('another service failed');
      if (res.status >= 400) throw new ApiError(res.status, parsed.title, { detail: parsed.detail, errors: parsed.errors, max_available_quantity: parsed.max_available_quantity });
      return parsed;
    },
  };
}
