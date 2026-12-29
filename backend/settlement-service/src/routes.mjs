import { listPage, pageBody, PAGE_QUERY } from './kernel/page.mjs';

// Route table of the Settlement Service: the five operations of docs/api/openapi/settlement-service.json
// and the internal route the Ordering Service reads the current commission rate from at checkout.
export function buildRoutes(service, store) {
  return [
    {
      op: 'getFeePreview',
      method: 'GET',
      path: '/v1/fee-previews/{price}',
      roles: ['seller'],
      params: { price: { type: 'integer', required: true, min: 1, max: 100000000 } },
      handler: async ({ params }) => ({ status: 200, body: await service.feePreview(params.price) }),
    },
    {
      op: 'listCommissions',
      method: 'GET',
      path: '/v1/commissions',
      roles: ['operator', 'seller'],
      query: PAGE_QUERY,
      handler: async ({ query }) => {
        const page = await listPage(store, 'commissions', query, { where: [], orderBy: [['effective_from', 'desc'], ['id', 'desc']] });
        return { status: 200, body: pageBody(page.items.map(service.commissionView), page.next) };
      },
    },
    {
      op: 'createCommission',
      method: 'POST',
      path: '/v1/commissions',
      roles: ['operator'],
      idempotent: true,
      body: {
        rate_percent: { type: 'number', required: true, min: 0, max: 100 },
        reason: { type: 'string', required: true, min: 10, max: 500 },
      },
      handler: async ({ caller, body }) => {
        const commission = await service.createCommission(caller, body);
        return { status: 201, body: commission, headers: { location: `/v1/commissions/${commission.commission_id}` } };
      },
    },
    {
      op: 'listPayoutStatements',
      method: 'GET',
      path: '/v1/payout-statements',
      roles: ['seller'],
      query: PAGE_QUERY,
      handler: async ({ caller, query }) => {
        const page = await service.listStatements(caller, query);
        return { status: 200, body: pageBody(page.items, page.next) };
      },
    },
    {
      op: 'getPayoutStatement',
      method: 'GET',
      path: '/v1/payout-statements/{statement_id}',
      roles: ['seller'],
      params: { statement_id: { type: 'string', required: true, pattern: /^[0-9]{4}-[0-9]{2}$/ } },
      handler: async ({ caller, params }) => ({ status: 200, body: await service.getStatement(caller, params.statement_id) }),
    },
    {
      op: 'internalCurrentRate',
      method: 'GET',
      path: '/internal/v1/commission-rate',
      internal: true,
      handler: async () => ({ status: 200, body: await service.currentRate() }),
    },
  ];
}
