import { listPage, pageBody, PAGE_QUERY } from './kernel/page.mjs';
import { ACTIONS } from './service.mjs';

// Route table of the Audit and Insight Service: the two operator operations of docs/api/openapi/audit-and-insight-service.json
// and the internal route the deciding services call before an operator action is applied (a refusal when it fails).
const DATE = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;

export function buildRoutes(service, store) {
  return [
    {
      op: 'listAuditEntries',
      method: 'GET',
      path: '/v1/audit-entries',
      roles: ['operator'],
      query: { ...PAGE_QUERY, action: { type: 'string', enum: ACTIONS }, from: { type: 'string', pattern: DATE }, to: { type: 'string', pattern: DATE } },
      handler: async ({ query }) => {
        const page = await listPage(store, 'audit_entries', query, service.entryQuery(query));
        return { status: 200, body: pageBody(page.items.map(service.entryView), page.next) };
      },
    },
    {
      op: 'getTradeFigures',
      method: 'GET',
      path: '/v1/trade-figures/{period}',
      roles: ['operator'],
      params: { period: { type: 'string', required: true, pattern: /^[0-9]{4}-[0-9]{2}$/ } },
      handler: async ({ params }) => ({ status: 200, body: await service.figures(params.period) }),
    },
    {
      op: 'internalRecordAudit',
      method: 'POST',
      path: '/internal/v1/audit-entries',
      internal: true,
      body: {
        action: { type: 'string', required: true, enum: ACTIONS },
        subject_id: { type: 'string', format: 'uuid', required: true, max: 200 },
        operator_id: { type: 'string', format: 'uuid', required: true, max: 200 },
        reason: { type: 'string', required: true, max: 500 },
      },
      handler: async ({ body }) => ({ status: 201, body: await service.record(body) }),
    },
  ];
}
