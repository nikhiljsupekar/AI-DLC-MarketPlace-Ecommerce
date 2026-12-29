import { listPage, pageBody, PAGE_QUERY } from './kernel/page.mjs';

// Route table of the Catalogue Service: the ten operations of docs/api/openapi/catalogue-service.json.
const LISTING_ID = { listing_id: { type: 'string', format: 'uuid', required: true, max: 200 } };
const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const LISTING_FIELDS = {
  title: { type: 'string', min: 1, max: 120 },
  description: { type: 'string', min: 1, max: 5000 },
  category_id: { type: 'string', format: 'uuid', max: 200 },
  price_minor: { type: 'integer', min: 1, max: 100000000 },
  currency: { type: 'string', pattern: /^[A-Z]{3}$/ },
  stock_quantity: { type: 'integer', min: 0, max: 1000000 },
};
const location = (listing) => ({ location: `/v1/listings/${listing.listing_id}` });

export function buildRoutes(service, store) {
  return [
    {
      op: 'listCategories',
      method: 'GET',
      path: '/v1/categories',
      public: true,
      query: PAGE_QUERY,
      handler: async ({ query }) => {
        const page = await listPage(store, 'categories', query, { where: [], orderBy: [['display_order', 'asc'], ['id', 'asc']] });
        return { status: 200, body: pageBody(page.items.map(service.categoryView), page.next) };
      },
    },
    {
      op: 'createCategory',
      method: 'POST',
      path: '/v1/categories',
      roles: ['operator'],
      idempotent: true,
      body: {
        name: { type: 'string', required: true, min: 1, max: 80 },
        display_order: { type: 'integer', min: 0, max: 10000 },
        extra_fields: {
          type: 'array',
          max: 20,
          items: { type: 'object', fields: { key: { type: 'string', required: true, max: 60 }, label: { type: 'string', required: true, max: 80 }, kind: { type: 'string', required: true, enum: ['text', 'number', 'choice'] }, required: { type: 'boolean', required: true } } },
        },
      },
      handler: async ({ body }) => {
        const category = await service.createCategory(body);
        return { status: 201, body: category, headers: { location: `/v1/categories/${category.category_id}` } };
      },
    },
    {
      op: 'createListing',
      method: 'POST',
      path: '/v1/listings',
      roles: ['seller'],
      idempotent: true,
      body: { ...LISTING_FIELDS, title: { ...LISTING_FIELDS.title, required: true } },
      handler: async ({ caller, body }) => {
        const listing = await service.createListing(caller, body);
        return { status: 201, body: listing, headers: location(listing) };
      },
    },
    {
      op: 'listListings',
      method: 'GET',
      path: '/v1/listings',
      roles: ['seller', 'operator'],
      query: { ...PAGE_QUERY, status: { type: 'string', enum: ['draft', 'published', 'unpublished', 'removed'] }, seller_id: { type: 'string', format: 'uuid', max: 200 } },
      handler: async ({ caller, query }) => {
        const page = await listPage(store, 'listings', query, service.listQuery(caller, query));
        return { status: 200, body: pageBody(page.items.map(service.listingView), page.next) };
      },
    },
    { op: 'getListing', method: 'GET', path: '/v1/listings/{listing_id}', roles: ['seller', 'operator'], params: LISTING_ID, handler: async ({ caller, params }) => ({ status: 200, body: await service.getListing(caller, params.listing_id) }) },
    {
      op: 'updateListing',
      method: 'PATCH',
      path: '/v1/listings/{listing_id}',
      roles: ['seller'],
      params: LISTING_ID,
      body: { ...LISTING_FIELDS, listing_version: { type: 'integer', required: true, min: 1 } },
      handler: async ({ caller, params, body }) => ({ status: 200, body: await service.updateListing(caller, params.listing_id, body) }),
    },
    {
      op: 'createListingPhoto',
      method: 'POST',
      path: '/v1/listings/{listing_id}/photos',
      roles: ['seller'],
      idempotent: true,
      params: LISTING_ID,
      body: {
        file_name: { type: 'string', required: true, min: 1, max: 120 },
        content_type: { type: 'string', required: true, enum: PHOTO_TYPES },
        size_bytes: { type: 'integer', required: true, min: 1, max: 5242880 },
        alt_text: { type: 'string', required: true, min: 1, max: 200 },
      },
      handler: async ({ caller, params, body }) => {
        const photo = await service.createPhoto(caller, params.listing_id, body);
        return { status: 201, body: photo, headers: { location: `/v1/listings/${params.listing_id}/photos/${photo.photo_id}` } };
      },
    },
    {
      op: 'publishListing',
      method: 'PUT',
      path: '/v1/listings/{listing_id}/publication',
      roles: ['seller'],
      params: LISTING_ID,
      body: { listing_version: { type: 'integer', required: true, min: 1 } },
      handler: async ({ caller, params, body }) => ({ status: 200, body: await service.publish(caller, params.listing_id, body.listing_version) }),
    },
    { op: 'unpublishListing', method: 'DELETE', path: '/v1/listings/{listing_id}/publication', roles: ['seller'], params: LISTING_ID, handler: async ({ caller, params }) => service.unpublish(caller, params.listing_id) },
    {
      op: 'createListingRemoval',
      method: 'POST',
      path: '/v1/listings/{listing_id}/removals',
      roles: ['operator'],
      idempotent: true,
      params: LISTING_ID,
      body: { reason: { type: 'string', required: true, min: 10, max: 500 } },
      handler: async ({ caller, params, body }) => {
        const listing = await service.remove(caller, params.listing_id, body.reason);
        return { status: 201, body: listing, headers: location(listing) };
      },
    },
    { op: 'internalListing', method: 'GET', path: '/internal/v1/listings/{listing_id}', internal: true, params: LISTING_ID, handler: async ({ params }) => ({ status: 200, body: await service.snapshot(params.listing_id) }) },
  ];
}
