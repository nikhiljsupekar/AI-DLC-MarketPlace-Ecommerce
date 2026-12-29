// Route table of the Payment Service: getPayment and confirmPayment of docs/api/openapi/payment-service.json
// and the internal routes of the Ordering Service and the Returns and Disputes Service (start a payment, refund), which are not part of the public API.
export function buildRoutes(service) {
  return [
    {
      op: 'getPayment',
      method: 'GET',
      path: '/v1/payments/{payment_id}',
      roles: ['customer'],
      params: { payment_id: { type: 'string', format: 'uuid', required: true, max: 200 } },
      handler: async ({ caller, params }) => ({ status: 200, body: await service.getPayment(caller, params.payment_id) }),
    },
    {
      op: 'confirmPayment',
      method: 'POST',
      path: '/v1/payments/confirmations',
      public: true,
      body: {
        event_id: { type: 'string', required: true, min: 1, max: 100 },
        payment_id: { type: 'string', format: 'uuid', required: true, max: 200 },
        outcome: { type: 'string', required: true, enum: ['confirmed', 'failed'] },
        provider_reference: { type: 'string', required: true, min: 1, max: 100 },
        occurred_at: { type: 'string', required: true, max: 40 },
      },
      handler: async ({ headers, body, rawBody }) => ({ status: 200, body: await service.confirm({ rawBody, signature: headers['x-payment-signature'], body }) }),
    },
    {
      op: 'internalStartPayment',
      method: 'POST',
      path: '/internal/v1/payments',
      internal: true,
      body: {
        order_reference: { type: 'string', format: 'uuid', required: true, max: 150 },
        customer_id: { type: 'string', format: 'uuid', required: true, max: 200 },
        amount_minor: { type: 'integer', required: true, min: 1, max: 1000000000 },
        currency: { type: 'string', required: true, pattern: /^[A-Z]{3}$/ },
        return_url: { type: 'string', required: true, max: 2000 },
      },
      handler: async ({ body }) => ({ status: 201, body: await service.startPayment(body) }),
    },
    {
      op: 'internalRefund',
      method: 'POST',
      path: '/internal/v1/payments/{payment_id}/refunds',
      internal: true,
      params: { payment_id: { type: 'string', format: 'uuid', required: true, max: 200 } },
      body: {
        amount_minor: { type: 'integer', required: true, min: 1, max: 1000000000 },
        reference: { type: 'string', required: true, max: 150 },
      },
      handler: async ({ params, body }) => ({ status: 201, body: await service.refund(params.payment_id, body) }),
    },
  ];
}
