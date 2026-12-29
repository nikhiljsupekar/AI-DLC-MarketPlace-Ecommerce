import { unavailable } from './kernel/errors.mjs';

// Delivery task queue: Cloud Tasks creates an HTTP task that calls the internal delivery route of this service.
// The task name is the notification id, so queueing the same notification twice creates one task.
export function createTaskQueue({ client, queuePath, targetUrl, serviceAccountEmail }) {
  return {
    async enqueue(notificationId) {
      const name = `${queuePath}/tasks/${notificationId.replace(/[^A-Za-z0-9_-]/g, '_')}`;
      try {
        await client.createTask({
          parent: queuePath,
          task: {
            name,
            httpRequest: {
              httpMethod: 'POST',
              url: `${targetUrl}/internal/v1/deliveries`,
              headers: { 'content-type': 'application/json' },
              body: Buffer.from(JSON.stringify({ notification_id: notificationId })).toString('base64'),
              oidcToken: { serviceAccountEmail },
            },
          },
        });
      } catch (err) {
        if (err.code !== 6) throw err;
      }
    },
  };
}

// The delivery channel. The email service is not chosen yet (open decision): this adapter posts the message to the gateway of the chosen service.
export function createEmailChannel({ fetchImpl, gatewayUrl }) {
  return {
    async send(message) {
      const res = await fetchImpl(gatewayUrl, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(message) });
      if (!res.ok) throw unavailable('the email gateway refused the message');
    },
  };
}

// The Account and Seller Service answers where a person is reached.
export function createDirectoryPort(client) {
  return {
    contactOf: (accountId) => client.call('GET', `/internal/v1/accounts/${encodeURIComponent(accountId)}/contact`),
  };
}
