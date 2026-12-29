import { badRequest } from './errors.mjs';

// Cursor pagination: page_size and page_token in, items and next_page_token out. The token is opaque to callers.
export function decodeToken(token) {
  if (token === undefined) return 0;
  let offset;
  try {
    offset = JSON.parse(Buffer.from(token, 'base64url').toString('utf8')).o;
  } catch {
    offset = -1;
  }
  if (!Number.isInteger(offset) || offset < 0) throw badRequest('page_token is not valid', [{ field: 'page_token', message: 'is not a token issued by this API' }]);
  return offset;
}

export const encodeToken = (offset) => Buffer.from(JSON.stringify({ o: offset })).toString('base64url');

// Reads one page from the store: asks for one extra document to know whether another page follows.
export async function listPage(store, collection, query, options) {
  const size = query.page_size;
  const offset = decodeToken(query.page_token);
  const docs = await store.list(collection, { ...options, limit: size + 1, offset });
  const items = docs.slice(0, size);
  return { items, next: docs.length > size ? encodeToken(offset + size) : undefined };
}

export const pageBody = (items, next) => (next === undefined ? { items } : { items, next_page_token: next });

// Pages an array held in memory (used after filtering that the store cannot do).
export function slicePage(all, query) {
  const size = query.page_size;
  const offset = decodeToken(query.page_token);
  const items = all.slice(offset, offset + size);
  return { items, next: all.length > offset + size ? encodeToken(offset + size) : undefined };
}

export const PAGE_QUERY = {
  page_size: { type: 'integer', min: 1, max: 100, default: 20 },
  page_token: { type: 'string', max: 500 },
};
