import { listPage, pageBody, PAGE_QUERY } from './kernel/page.mjs';

// Route table of the Returns and Disputes Service: the seven operations of docs/api/openapi/returns-and-disputes-service.json.
// The support agent steps (a case queue, an agent reply) have no route in release 1.
const REQUEST_ID = { request_id: { type: 'string', format: 'uuid', required: true, max: 200 } };
const DISPUTE_ID = { dispute_id: { type: 'string', format: 'uuid', required: true, max: 200 } };
const created = (body, location) => ({ status: 201, body, headers: { location } });

export function buildRoutes(service, store) {
  return [
    {
      op: 'createRequest',
      method: 'POST',
      path: '/v1/requests',
      roles: ['customer'],
      idempotent: true,
      body: {
        order_id: { type: 'string', format: 'uuid', required: true, max: 200 },
        kind: { type: 'string', required: true, enum: ['cancellation', 'return'] },
        reason: { type: 'string', required: true, min: 1, max: 1000 },
      },
      handler: async ({ caller, body }) => {
        const request = await service.createRequest(caller, body);
        return created(request, `/v1/requests/${request.request_id}`);
      },
    },
    {
      op: 'listRequests',
      method: 'GET',
      path: '/v1/requests',
      roles: ['customer', 'seller'],
      query: { ...PAGE_QUERY, status: { type: 'string', enum: ['pending', 'accepted', 'declined'] } },
      handler: async ({ caller, query }) => {
        const page = await listPage(store, 'requests', query, service.requestQuery(caller, query));
        return { status: 200, body: pageBody(page.items.map(service.requestView), page.next) };
      },
    },
    { op: 'getRequest', method: 'GET', path: '/v1/requests/{request_id}', roles: ['customer', 'seller'], params: REQUEST_ID, handler: async ({ caller, params }) => ({ status: 200, body: await service.getRequest(caller, params.request_id) }) },
    {
      op: 'createRequestDecision',
      method: 'POST',
      path: '/v1/requests/{request_id}/decisions',
      roles: ['seller'],
      idempotent: true,
      params: REQUEST_ID,
      body: { decision: { type: 'string', required: true, enum: ['accepted', 'declined'] }, reason: { type: 'string', required: true, min: 1, max: 500 } },
      handler: async ({ caller, params, body }) => created(await service.decideRequest(caller, params.request_id, body), `/v1/requests/${params.request_id}`),
    },
    {
      op: 'listDisputes',
      method: 'GET',
      path: '/v1/disputes',
      roles: ['operator'],
      query: { ...PAGE_QUERY, status: { type: 'string', enum: ['open', 'refunded', 'rejected'] } },
      handler: async ({ query }) => {
        const page = await listPage(store, 'disputes', query, service.disputeQuery(query));
        return { status: 200, body: pageBody(page.items.map(service.disputeSummary), page.next) };
      },
    },
    { op: 'getDispute', method: 'GET', path: '/v1/disputes/{dispute_id}', roles: ['operator'], params: DISPUTE_ID, handler: async ({ params }) => ({ status: 200, body: await service.getDispute(params.dispute_id) }) },
    {
      op: 'createDisputeDecision',
      method: 'POST',
      path: '/v1/disputes/{dispute_id}/decisions',
      roles: ['operator'],
      idempotent: true,
      params: DISPUTE_ID,
      body: {
        decision: { type: 'string', required: true, enum: ['refund', 'reject'] },
        reason: { type: 'string', required: true, min: 10, max: 500 },
        refund_amount_minor: { type: 'integer', min: 1 },
      },
      handler: async ({ caller, params, body }) => created(await service.decideDispute(caller, params.dispute_id, body), `/v1/disputes/${params.dispute_id}`),
    },
  ];
}
