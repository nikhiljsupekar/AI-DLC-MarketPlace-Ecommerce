// The Audit and Insight Service as seen by a deciding service: the audit entry is written before the operator action is applied,
// and if it cannot be written the call fails (503) and the action is refused.
export function createAuditPort(client) {
  return {
    record: (entry) => client.call('POST', '/internal/v1/audit-entries', entry),
  };
}
