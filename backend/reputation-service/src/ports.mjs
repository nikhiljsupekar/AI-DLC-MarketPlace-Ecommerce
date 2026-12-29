// The Ordering Service as the Reputation Service sees it: one internal call that returns the order with its status and owner.
export function createOrderingPort(client) {
  return {
    getOrder: (orderId) => client.call('GET', `/internal/v1/orders/${encodeURIComponent(orderId)}`),
  };
}
