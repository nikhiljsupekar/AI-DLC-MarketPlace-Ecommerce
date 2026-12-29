// The services the Ordering Service works with, as ports over the internal calls (service-account identity tokens) and the key service.

// Catalogue Service: the snapshot of a published listing (title, price, currency, seller).
export function createCataloguePort(client) {
  return { snapshot: (listingId) => client.call('GET', `/internal/v1/listings/${encodeURIComponent(listingId)}`) };
}

// Inventory Service: availability, and the reservation of the stock of every line in one transaction, its release and its sale.
export function createInventoryPort(client) {
  return {
    availability: (listingId) => client.call('GET', `/internal/v1/stocks/${encodeURIComponent(listingId)}`),
    reserve: (reservation) => client.call('POST', '/internal/v1/reservations', reservation),
    release: (reference) => client.call('POST', `/internal/v1/reservations/${encodeURIComponent(reference)}/release`, {}),
    sell: (reference) => client.call('POST', `/internal/v1/reservations/${encodeURIComponent(reference)}/sale`, {}),
  };
}

// Settlement Service: the current commission rate, fixed on the order at checkout.
export function createSettlementPort(client) {
  return { currentRate: () => client.call('GET', '/internal/v1/commission-rate') };
}

// Payment Service: starts the hosted payment for the total of a checkout.
export function createPaymentsPort(client) {
  return { start: (payment) => client.call('POST', '/internal/v1/payments', payment) };
}

// Delivery addresses are stored encrypted with a key we control in Cloud KMS (SC-5).
export function createKmsCipher({ client, keyName }) {
  return {
    async encrypt(text) {
      const [result] = await client.encrypt({ name: keyName, plaintext: Buffer.from(text, 'utf8') });
      return Buffer.from(result.ciphertext).toString('base64');
    },
    async decrypt(encoded) {
      const [result] = await client.decrypt({ name: keyName, ciphertext: Buffer.from(encoded, 'base64') });
      return Buffer.from(result.plaintext).toString('utf8');
    },
  };
}
