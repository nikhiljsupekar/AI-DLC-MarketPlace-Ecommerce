// Time-limited signed upload link for a photo (Cloud Storage V4 signed URL). The link allows one PUT of the stated content type and
// at most `maxBytes` bytes (x-goog-content-length-range), so a file over 5 MB is refused by the store itself and a direct upload without a link is refused too.
export function createStorageSigner({ bucket, clock }) {
  return {
    async uploadUrl({ objectPath, contentType, maxBytes, expiresInSeconds }) {
      const expires = new Date(clock().getTime() + expiresInSeconds * 1000);
      const [url] = await bucket.file(objectPath).getSignedUrl({
        version: 'v4',
        action: 'write',
        expires,
        contentType,
        extensionHeaders: { 'x-goog-content-length-range': `0,${maxBytes}` },
      });
      return { url, expires_at: expires.toISOString() };
    },
    // Whether the file of a photo has arrived in the store (the seller's browser sends it straight to the store, so the service only sees it by asking).
    async exists(objectPath) {
      const [found] = await bucket.file(objectPath).exists();
      return found;
    },
  };
}

// The Account and Seller Service answers the display name of a seller for the product page.
export function createDirectoryPort(client) {
  return {
    contactOf: (accountId) => client.call('GET', `/internal/v1/accounts/${encodeURIComponent(accountId)}/contact`),
  };
}

// The Audit and Insight Service: the audit entry is written before an operator action is applied; a failure refuses the action.
export function createAuditPort(client) {
  return {
    record: (entry) => client.call('POST', '/internal/v1/audit-entries', entry),
  };
}
