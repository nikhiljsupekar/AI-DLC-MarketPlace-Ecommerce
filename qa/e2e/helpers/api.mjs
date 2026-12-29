// A small client of the public API for the data a journey needs (seeding) and for the checks that read the API directly. It uses the operations of docs/api/openapi only.
import { createHash, createHmac, randomUUID } from 'node:crypto';

export class Api {
  constructor(request, base, token) {
    this.request = request;
    this.base = base;
    this.token = token;
  }

  async call(method, path, { body, query, key, headers, raw } = {}) {
    const h = { accept: 'application/json', ...(headers ?? {}) };
    if (this.token) h.authorization = `Bearer ${this.token}`;
    if (key) h['idempotency-key'] = randomUUID();
    const options = { method, headers: h };
    if (raw !== undefined) {
      options.data = raw;
      h['content-type'] = 'application/json';
    } else if (body !== undefined) options.data = body;
    if (query) options.params = query;
    const res = await this.request.fetch(`${this.base}${path}`, options);
    const text = await res.text();
    let parsed;
    try {
      parsed = text === '' ? undefined : JSON.parse(text);
    } catch {
      parsed = text;
    }
    return { status: res.status(), body: parsed, headers: res.headers() };
  }

  get(path, query) {
    return this.call('GET', path, { query });
  }

  post(path, body) {
    return this.call('POST', path, { body, key: true });
  }

  put(path, body) {
    return this.call('PUT', path, { body });
  }

  patch(path, body) {
    return this.call('PATCH', path, { body });
  }

  del(path) {
    return this.call('DELETE', path);
  }
}

// The signed, provider-neutral payment confirmation of the payment double: the signature is the HMAC of the exact body made with the secret of the environment.
export function signedConfirmation(secret, paymentId, eventId = `evt-${randomUUID()}`) {
  const raw = JSON.stringify({ event_id: eventId, payment_id: paymentId, outcome: 'confirmed', provider_reference: `prov-${paymentId}`, occurred_at: new Date().toISOString() });
  return { raw, signature: createHmac('sha256', secret).update(raw).digest('hex') };
}

export const digest = (text) => createHash('sha256').update(text).digest('hex');
export const uniq = (prefix) => `${prefix} ${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
