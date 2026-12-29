import { unavailable } from './kernel/errors.mjs';

// Identity Platform through the Admin SDK: the managed identity service holds the password as a salted hash (SC-2); this service never sees it again after the call.
export function createIdentityPort(auth) {
  return {
    createUser: ({ uid, email, password, displayName }) => auth.createUser({ uid, email, password, displayName, emailVerified: false }),
    markVerified: (uid) => auth.updateUser(uid, { emailVerified: true }),
    // The roles go into the sign-in token as the custom claim `roles`; the services read it from the gateway's user-info header. The token carries them from the next sign-in or refresh.
    setRoles: (uid, roles) => auth.setCustomUserClaims(uid, { roles }),
    deleteUser: (uid) => auth.deleteUser(uid),
  };
}

// Encrypts seller payout details with a key we control in Cloud KMS (SC-5): a leak of the stored data alone does not reveal them.
export function createKmsCipher({ client, keyName }) {
  return {
    async encrypt(text) {
      const [result] = await client.encrypt({ name: keyName, plaintext: Buffer.from(text, 'utf8') });
      return Buffer.from(result.ciphertext).toString('base64');
    },
  };
}

// The delivery channel of messages to a person. The email service is not chosen yet (open decision): the adapter posts to the gateway of the chosen service.
// Dev only (DEV_MAIL_TO_LOG=true and no gateway address): the message is written to the log instead of being sent, so a sign-up can be completed without an email service.
// This is a deliberate exception to the log allow-list (SC-7: the message carries a verification code); it must stay off in stage and prod.
export function createEmailChannel({ fetchImpl, gatewayUrl, devMailSink }) {
  return {
    async send(message) {
      if (devMailSink) {
        devMailSink(JSON.stringify({ severity: 'NOTICE', message: 'dev mail written to the log, not sent', to: message.to, subject: message.subject, text: message.message }));
        return;
      }
      const res = await fetchImpl(gatewayUrl, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(message) });
      if (!res.ok) throw unavailable('the email gateway refused the message');
    },
  };
}

// The Audit and Insight Service: the audit entry is written before the operator action is applied; a failure refuses the action.
export function createAuditPort(client) {
  return {
    record: (entry) => client.call('POST', '/internal/v1/audit-entries', entry),
  };
}
