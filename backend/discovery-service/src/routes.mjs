// Route table of the Discovery Service: the two public operations of docs/api/openapi/discovery-service.json. Browse and search need no sign-in.
export function buildRoutes(service) {
  return [
    {
      op: 'listProducts',
      method: 'GET',
      path: '/v1/products',
      public: true,
      query: {
        page_size: { type: 'integer', min: 1, max: 100, default: 24 },
        page_token: { type: 'string', max: 500 },
        q: { type: 'string', min: 1, max: 100 },
        category_id: { type: 'string', format: 'uuid', max: 200 },
        min_price_minor: { type: 'integer', min: 0 },
        max_price_minor: { type: 'integer', min: 0 },
        min_rating: { type: 'number', min: 1, max: 5 },
        sort: { type: 'string', enum: ['relevance', 'price_asc', 'price_desc', 'rating_desc', 'newest'], default: 'relevance' },
      },
      handler: async ({ query }) => ({ status: 200, body: await service.listProducts(query) }),
    },
    { op: 'getProduct', method: 'GET', path: '/v1/products/{product_id}', public: true, params: { product_id: { type: 'string', format: 'uuid', required: true, max: 200 } }, handler: async ({ params }) => ({ status: 200, body: await service.getProduct(params.product_id) }) },
  ];
}
