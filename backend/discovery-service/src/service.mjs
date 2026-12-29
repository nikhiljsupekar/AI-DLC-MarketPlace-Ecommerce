import { notFound, unavailable } from './kernel/errors.mjs';
import { slicePage, listPage } from './kernel/page.mjs';

// Discovery Service algorithm (customer design): 1 a listing event creates, changes or deletes the product document with normalised tokens of the title and description,
// availability and rating figures are copied from their events, 2 a category request selects the published products of the category, newest first, in pages of 24 with the total,
// 3 a keyword request matches tokens, then applies price, category and rating filters and the chosen sort, all on the server, 4 a product page returns photos, description, price,
// availability, the seller name and rating, 5 when nothing matches an empty result is returned (the storefront shows the suggestions to broaden the search).
// Failure handling: a query over its time limit is a failure the screen can show, never a partial page; a missed event is repaired by a rebuild from the listing documents.
// NFR-2 (search under 1 second on 50000 listings) is unproven for keyword matching over Firestore: the matching sits behind the `search` port, so a search product can replace it.
export const MAX_TOKENS = 20;

// Lower case, accents removed, split on everything that is not a letter or a digit: special characters are plain text, never part of a query.
export function tokenize(text) {
  const words = text.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().split(/[^a-z0-9]+/);
  return [...new Set(words.filter((w) => w.length > 0))].slice(0, MAX_TOKENS);
}

const photoView = (p) => ({ url: p.url, alt_text: p.alt_text });
export function productView(p, sellerRating) {
  const seller = { seller_id: p.seller.seller_id, display_name: p.seller.display_name, rating_count: 0 };
  if (sellerRating) {
    seller.rating_count = sellerRating.rating_count;
    if (sellerRating.average_rating !== undefined) seller.average_rating = sellerRating.average_rating;
  }
  const body = {
    product_id: p.product_id, title: p.title, category_id: p.category_id, price_minor: p.price_minor, currency: p.currency,
    available_quantity: p.available_quantity, seller, photos: p.photos.map(photoView), published_at: p.published_at,
  };
  for (const f of ['description', 'category_name', 'average_rating']) if (p[f] !== undefined) body[f] = p[f];
  return body;
}

const SORTS = {
  newest: (a, b) => b.product.published_at.localeCompare(a.product.published_at),
  price_asc: (a, b) => a.product.price_minor - b.product.price_minor,
  price_desc: (a, b) => b.product.price_minor - a.product.price_minor,
  rating_desc: (a, b) => b.product.rating_sort - a.product.rating_sort,
  relevance: (a, b) => b.score - a.score,
};

// The default search: one token goes to the store (array-contains), the rest of the matching, the filters, the sort and the page run in memory.
export function createStoreSearch(store) {
  return {
    async query({ tokens, categoryId, minPrice, maxPrice, minRating, sort, pageQuery }) {
      const where = [];
      if (categoryId) where.push(['category_id', '==', categoryId]);
      if (tokens.length > 0) where.push(['tokens', 'array-contains', [...tokens].sort((a, b) => b.length - a.length)[0]]);
      const plain = tokens.length === 0 && minPrice === undefined && maxPrice === undefined && minRating === undefined && (sort === 'newest' || sort === 'relevance');
      if (plain) {
        const total = await store.count('products', where);
        const page = await listPage(store, 'products', pageQuery, { where, orderBy: [['published_at', 'desc'], ['id', 'asc']] });
        return { items: page.items, next: page.next, total };
      }
      const candidates = await store.list('products', { where, orderBy: [['published_at', 'desc'], ['id', 'asc']] });
      const scored = candidates
        .filter((p) => tokens.every((t) => p.tokens.includes(t)))
        .filter((p) => (minPrice === undefined || p.price_minor >= minPrice) && (maxPrice === undefined || p.price_minor <= maxPrice))
        .filter((p) => minRating === undefined || p.rating_sort >= minRating)
        .map((product) => ({ product, score: tokens.reduce((s, t) => s + (product.title_tokens.includes(t) ? 3 : 1), 0) }));
      scored.sort((a, b) => SORTS[sort](a, b) || a.product.id.localeCompare(b.product.id));
      const page = slicePage(scored.map((s) => s.product), pageQuery);
      return { items: page.items, next: page.next, total: scored.length };
    },
  };
}

export function createDiscoveryService(deps) {
  const { store, search, config } = deps;

  const withTimeLimit = (promise) => new Promise((resolve, reject) => {
    const timer = deps.setTimer(() => reject(unavailable('the search took too long; try again')), config.searchLimitMs);
    promise.then((value) => { deps.clearTimer(timer); resolve(value); }, (err) => { deps.clearTimer(timer); reject(err); });
  });

  // Steps 2 and 3: browse by category or search by keyword, filters and sort on the server, one page with the total.
  async function listProducts(query) {
    const tokens = query.q === undefined ? [] : tokenize(query.q);
    const found = await withTimeLimit(search.query({
      tokens, categoryId: query.category_id, minPrice: query.min_price_minor, maxPrice: query.max_price_minor, minRating: query.min_rating, sort: query.sort, pageQuery: query,
    }));
    const body = { items: found.items.map((p) => productView(p)), total_count: found.total };
    return found.next === undefined ? body : { ...body, next_page_token: found.next };
  }

  // Step 4: the product page with all photos and the rating of the seller.
  async function getProduct(productId) {
    const product = await store.get('products', productId);
    if (!product) throw notFound();
    return productView(product, await store.get('seller_ratings', product.seller.seller_id));
  }

  // Step 1: create, change or delete the product document; availability and ratings are copied from their events.
  async function consume(event) {
    const data = event.data;
    if (event.type === 'listing-published') {
      const earlier = await store.get('products', data.listing_id);
      const product = {
        id: data.listing_id, product_id: data.listing_id, title: data.title, description: data.description, category_id: data.category_id,
        price_minor: data.price_minor, currency: data.currency, available_quantity: earlier ? earlier.available_quantity : data.stock_quantity,
        seller: { seller_id: data.seller_id, display_name: data.seller_display_name }, photos: data.photos, published_at: data.published_at,
        tokens: tokenize(`${data.title} ${data.description}`), title_tokens: tokenize(data.title), rating_sort: earlier ? earlier.rating_sort : 0,
      };
      if (data.category_name !== undefined) product.category_name = data.category_name;
      if (earlier && earlier.average_rating !== undefined) product.average_rating = earlier.average_rating;
      await store.set('products', product.id, product);
      return true;
    }
    if (event.type === 'listing-unpublished' || event.type === 'listing-removed') {
      await store.delete('products', data.listing_id);
      return true;
    }
    if (event.type === 'stock-changed') {
      const product = await store.get('products', data.listing_id);
      if (product) await store.set('products', product.id, { ...product, available_quantity: data.available_quantity });
      return true;
    }
    if (event.type === 'rating-submitted') {
      for (const a of data.averages) await applyRating(a);
      return true;
    }
    return false;
  }

  async function applyRating({ subject, average_rating: average, rating_count: count }) {
    const [kind, id] = subject.split(':');
    if (kind === 'seller') {
      await store.set('seller_ratings', id, { id, rating_count: count, average_rating: average });
      return;
    }
    const product = await store.get('products', id);
    if (product) await store.set('products', id, { ...product, average_rating: average, rating_count: count, rating_sort: average });
  }

  // A missed event is repaired by a rebuild: every published listing document becomes a product document again.
  async function rebuild(listings) {
    for (const product of await store.list('products', { where: [], orderBy: [['id', 'asc']] })) await store.delete('products', product.id);
    for (const l of listings) {
      await consume({ type: 'listing-published', data: { ...l, listing_id: l.listing_id } });
    }
    return listings.length;
  }

  return { listProducts, getProduct, consume, rebuild };
}
