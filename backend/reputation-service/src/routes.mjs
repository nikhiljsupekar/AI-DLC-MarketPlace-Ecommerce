// Route table of the Reputation Service: the two operations of docs/api/openapi/reputation-service.json.
export function buildRoutes(service) {
  return [
    {
      op: 'getReputation',
      method: 'GET',
      path: '/v1/reputations/{seller_id}',
      public: true,
      params: { seller_id: { type: 'string', format: 'uuid', required: true, max: 200 } },
      handler: async ({ params }) => ({ status: 200, body: await service.getReputation(params.seller_id) }),
    },
    {
      op: 'createRating',
      method: 'POST',
      path: '/v1/ratings',
      roles: ['customer'],
      idempotent: true,
      body: {
        order_id: { type: 'string', format: 'uuid', required: true, max: 200 },
        score: { type: 'integer', required: true, min: 1, max: 5 },
        comment: { type: 'string', max: 1000 },
      },
      handler: async ({ caller, body }) => {
        const rating = await service.createRating(caller, body);
        return { status: 201, body: rating, headers: { location: `/v1/ratings/${rating.rating_id}` } };
      },
    },
  ];
}
