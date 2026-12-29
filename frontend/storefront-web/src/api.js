// The API client of the storefront: one function per operation of the OpenAPI documents, named by its operation id (docs/api/openapi).
const enc = encodeURIComponent;

export function createApi(request) {
  return {
    // Catalogue Service
    listCategories: (query) => request('GET', '/v1/categories', { query }),
    // Discovery Service
    listProducts: (query) => request('GET', '/v1/products', { query }),
    getProduct: (productId) => request('GET', `/v1/products/${enc(productId)}`, {}),
    // Reputation Service
    getReputation: (sellerId) => request('GET', `/v1/reputations/${enc(sellerId)}`, {}),
    createRating: (rating) => request('POST', '/v1/ratings', { body: rating, key: true }),
    // Ordering Service
    createCart: () => request('POST', '/v1/carts', { body: {}, key: true }),
    getCart: (cartId) => request('GET', `/v1/carts/${enc(cartId)}`, {}),
    createCartItem: (cartId, item) => request('POST', `/v1/carts/${enc(cartId)}/items`, { body: item, key: true }),
    updateCartItem: (cartId, itemId, quantity) => request('PATCH', `/v1/carts/${enc(cartId)}/items/${enc(itemId)}`, { body: { quantity } }),
    deleteCartItem: (cartId, itemId) => request('DELETE', `/v1/carts/${enc(cartId)}/items/${enc(itemId)}`, {}),
    createOrder: (order) => request('POST', '/v1/orders', { body: order, key: true }),
    listOrders: (query) => request('GET', '/v1/orders', { query }),
    getOrder: (orderId) => request('GET', `/v1/orders/${enc(orderId)}`, {}),
    // Payment Service
    getPayment: (paymentId) => request('GET', `/v1/payments/${enc(paymentId)}`, {}),
    // Account and Seller Service
    createAccount: (account) => request('POST', '/v1/accounts', { body: account, key: true }),
    confirmEmailVerification: (accountId, code) => request('POST', `/v1/accounts/${enc(accountId)}/email-verifications`, { body: { code }, key: true }),
    getAccount: (accountId) => request('GET', `/v1/accounts/${enc(accountId)}`, {}),
    // Returns and Disputes Service
    createRequest: (body) => request('POST', '/v1/requests', { body, key: true }),
    listRequests: (query) => request('GET', '/v1/requests', { query }),
    getRequest: (requestId) => request('GET', `/v1/requests/${enc(requestId)}`, {}),
  };
}
