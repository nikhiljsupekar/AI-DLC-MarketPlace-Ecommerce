// Route table of the Inventory Service: the two public operations of docs/api/openapi/inventory-service.json
// and the internal calls of the Ordering Service (reserve, release, sell, availability), which are not part of the public API.
const LISTING = { listing_id: { type: 'string', format: 'uuid', required: true, max: 100 } };
const REFERENCE = { reference: { type: 'string', format: 'uuid', required: true, max: 100 } };

export function buildRoutes(service) {
  return [
    { op: 'getStock', method: 'GET', path: '/v1/stocks/{listing_id}', roles: ['seller'], params: LISTING, handler: async ({ caller, params }) => ({ status: 200, body: await service.getStock(caller, params.listing_id) }) },
    {
      op: 'updateStock',
      method: 'PUT',
      path: '/v1/stocks/{listing_id}',
      roles: ['seller'],
      params: LISTING,
      body: { stock_quantity: { type: 'integer', required: true, min: 0, max: 1000000 } },
      handler: async ({ caller, params, body }) => ({ status: 200, body: await service.updateStock(caller, params.listing_id, body.stock_quantity) }),
    },
    { op: 'internalAvailability', method: 'GET', path: '/internal/v1/stocks/{listing_id}', internal: true, params: LISTING, handler: async ({ params }) => ({ status: 200, body: await service.availability(params.listing_id) }) },
    {
      op: 'internalReserve',
      method: 'POST',
      path: '/internal/v1/reservations',
      internal: true,
      body: {
        reference: { type: 'string', format: 'uuid', required: true, max: 100 },
        lines: { type: 'array', required: true, max: 100, items: { type: 'object', fields: { listing_id: { type: 'string', format: 'uuid', required: true }, quantity: { type: 'integer', required: true, min: 1, max: 99 } } } },
      },
      handler: async ({ body }) => ({ status: 201, body: await service.reserve(body.reference, body.lines) }),
    },
    { op: 'internalRelease', method: 'POST', path: '/internal/v1/reservations/{reference}/release', internal: true, params: REFERENCE, body: {}, handler: async ({ params }) => ({ status: 200, body: await service.release(params.reference) }) },
    { op: 'internalSell', method: 'POST', path: '/internal/v1/reservations/{reference}/sale', internal: true, params: REFERENCE, body: {}, handler: async ({ params }) => ({ status: 200, body: await service.sell(params.reference) }) },
  ];
}
