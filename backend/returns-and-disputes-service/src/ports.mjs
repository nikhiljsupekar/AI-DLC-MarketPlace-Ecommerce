// The services the Returns and Disputes Service works with, as ports over the internal calls (service-account identity tokens).

// Ordering Service: the order with its status, delivery date, history, shipments, payment and the share of each seller.
export function createOrderingPort(client) {
  return { getOrder: (orderId) => client.call('GET', `/internal/v1/orders/${encodeURIComponent(orderId)}`) };
}

// Payment Service: the refund of a payment (the amount never exceeds what was paid less earlier refunds).
export function createPaymentsPort(client) {
  return { refund: (paymentId, refund) => client.call('POST', `/internal/v1/payments/${encodeURIComponent(paymentId)}/refunds`, refund) };
}

// Audit and Insight Service: the audit entry is written before an operator decision is applied; a failure refuses the decision.
export function createAuditPort(client) {
  return { record: (entry) => client.call('POST', '/internal/v1/audit-entries', entry) };
}
