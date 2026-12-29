// The API client of the console: one function per operation of the OpenAPI documents, named by its operation id (docs/api/openapi).
const enc = encodeURIComponent;

export function createApi(request) {
  return {
    // Account and Seller Service
    createSellerApplication: (application) => request('POST', '/v1/seller-applications', { body: application, key: true }),
    getSellerApplication: (applicationId) => request('GET', `/v1/seller-applications/${enc(applicationId)}`, {}),
    listSellerApplications: (query) => request('GET', '/v1/seller-applications', { query }),
    createSellerApplicationDecision: (applicationId, decision) => request('POST', `/v1/seller-applications/${enc(applicationId)}/decisions`, { body: decision, key: true }),
    // Catalogue Service
    listCategories: (query) => request('GET', '/v1/categories', { query }),
    createCategory: (category) => request('POST', '/v1/categories', { body: category, key: true }),
    createListing: (listing) => request('POST', '/v1/listings', { body: listing, key: true }),
    listListings: (query) => request('GET', '/v1/listings', { query }),
    getListing: (listingId) => request('GET', `/v1/listings/${enc(listingId)}`, {}),
    updateListing: (listingId, changes) => request('PATCH', `/v1/listings/${enc(listingId)}`, { body: changes }),
    createListingPhoto: (listingId, photo) => request('POST', `/v1/listings/${enc(listingId)}/photos`, { body: photo, key: true }),
    publishListing: (listingId, version) => request('PUT', `/v1/listings/${enc(listingId)}/publication`, { body: { listing_version: version } }),
    unpublishListing: (listingId) => request('DELETE', `/v1/listings/${enc(listingId)}/publication`, {}),
    createListingRemoval: (listingId, reason) => request('POST', `/v1/listings/${enc(listingId)}/removals`, { body: { reason }, key: true }),
    // Inventory Service
    getStock: (listingId) => request('GET', `/v1/stocks/${enc(listingId)}`, {}),
    updateStock: (listingId, quantity) => request('PUT', `/v1/stocks/${enc(listingId)}`, { body: { stock_quantity: quantity } }),
    // Ordering Service
    listSellerOrders: (query) => request('GET', '/v1/seller-orders', { query }),
    getSellerOrder: (sellerOrderId) => request('GET', `/v1/seller-orders/${enc(sellerOrderId)}`, {}),
    createShipment: (sellerOrderId, shipment) => request('POST', `/v1/seller-orders/${enc(sellerOrderId)}/shipments`, { body: shipment, key: true }),
    getOrder: (orderId) => request('GET', `/v1/orders/${enc(orderId)}`, {}),
    // Returns and Disputes Service
    listRequests: (query) => request('GET', '/v1/requests', { query }),
    getRequest: (requestId) => request('GET', `/v1/requests/${enc(requestId)}`, {}),
    createRequestDecision: (requestId, decision) => request('POST', `/v1/requests/${enc(requestId)}/decisions`, { body: decision, key: true }),
    listDisputes: (query) => request('GET', '/v1/disputes', { query }),
    getDispute: (disputeId) => request('GET', `/v1/disputes/${enc(disputeId)}`, {}),
    createDisputeDecision: (disputeId, decision) => request('POST', `/v1/disputes/${enc(disputeId)}/decisions`, { body: decision, key: true }),
    // Settlement Service
    listPayoutStatements: (query) => request('GET', '/v1/payout-statements', { query }),
    getPayoutStatement: (statementId) => request('GET', `/v1/payout-statements/${enc(statementId)}`, {}),
    getFeePreview: (priceMinor) => request('GET', `/v1/fee-previews/${enc(priceMinor)}`, {}),
    listCommissions: (query) => request('GET', '/v1/commissions', { query }),
    createCommission: (commission) => request('POST', '/v1/commissions', { body: commission, key: true }),
    // Audit and Insight Service
    getTradeFigures: (period) => request('GET', `/v1/trade-figures/${enc(period)}`, {}),
  };
}
