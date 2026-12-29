import { createHash, randomUUID } from 'node:crypto';

export const systemClock = () => new Date();

// Every identifier the services create, return, accept and store is a plain UUID (the API documents declare format uuid). The kind is only a label for the reader of the code.
export const newId = (_kind) => randomUUID();

// A UUID derived from a stable key (version 5 layout, SHA-1 of a fixed namespace and the key): the same key always gives the same id, so a repeated request or event finds the same document.
export function uuidFrom(key) {
  const bytes = createHash('sha1').update(`marketplace:${key}`).digest().subarray(0, 16);
  bytes[6] = (bytes[6] & 0x0f) | 0x50;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = bytes.toString('hex');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Retry an async action while the error is retryable: used for transaction conflicts (3 attempts, short back-off).
export async function retry(action, { attempts, delayMs, sleeper, retryable }) {
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await action(attempt);
    } catch (err) {
      if (!retryable(err)) throw err;
      lastError = err;
      if (attempt < attempts) await sleeper(delayMs * attempt);
    }
  }
  throw lastError;
}

// Calendar arithmetic in UTC: the retention of the operator audit trail is 12 months.
export function addMonths(date, months) {
  const out = new Date(date.getTime());
  out.setUTCMonth(out.getUTCMonth() + months);
  return out;
}

export function addDays(date, days) {
  return new Date(date.getTime() + days * 86400000);
}
