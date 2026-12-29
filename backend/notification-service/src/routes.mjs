import { listPage, pageBody, PAGE_QUERY } from './kernel/page.mjs';

// Route table of the Notification Service: listNotifications of docs/api/openapi/notification-service.json
// and the internal delivery route that the Cloud Tasks queue calls (a non-2xx answer makes the queue retry with back-off).
export function buildRoutes(service, store) {
  return [
    {
      op: 'listNotifications',
      method: 'GET',
      path: '/v1/notifications',
      roles: ['seller', 'operator', 'customer'],
      query: { ...PAGE_QUERY, delivery_status: { type: 'string', enum: ['queued', 'delivered', 'failed'] } },
      handler: async ({ caller, query }) => {
        const page = await listPage(store, 'notifications', query, service.listQuery(caller, query));
        return { status: 200, body: pageBody(page.items.map(service.view), page.next) };
      },
    },
    {
      op: 'internalDeliver',
      method: 'POST',
      path: '/internal/v1/deliveries',
      internal: true,
      body: { notification_id: { type: 'string', format: 'uuid', required: true, max: 400 } },
      handler: async ({ body }) => ({ status: 200, body: await service.deliver(body.notification_id) }),
    },
  ];
}
