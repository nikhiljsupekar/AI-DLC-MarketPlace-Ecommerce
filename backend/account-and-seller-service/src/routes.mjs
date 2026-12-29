import { listPage, pageBody, PAGE_QUERY } from './kernel/page.mjs';

// Route table of the Account and Seller Service: the eight operations of docs/api/openapi/account-and-seller-service.json,
// the internal contact lookup of the Notification Service and the sign-in check that the identity service calls before it issues a token.
const ACCOUNT_ID = { account_id: { type: 'string', format: 'uuid', required: true, max: 200 } };
const APPLICATION_ID = { application_id: { type: 'string', format: 'uuid', required: true, max: 200 } };

export function buildRoutes(service, store) {
  return [
    {
      op: 'createAccount',
      method: 'POST',
      path: '/v1/accounts',
      public: true,
      idempotent: true,
      body: {
        email: { type: 'string', required: true, max: 254, format: 'email' },
        password: { type: 'string', required: true, min: 12, max: 128 },
        display_name: { type: 'string', required: true, min: 1, max: 80 },
      },
      handler: async ({ body }) => {
        const account = await service.createAccount(body);
        return { status: 201, body: account, headers: { location: `/v1/accounts/${account.account_id}` } };
      },
    },
    {
      op: 'confirmEmailVerification',
      method: 'POST',
      path: '/v1/accounts/{account_id}/email-verifications',
      public: true,
      idempotent: true,
      params: ACCOUNT_ID,
      body: { code: { type: 'string', required: true, pattern: /^[0-9]{6}$/ } },
      handler: async ({ params, body }) => ({ status: 201, body: await service.confirmEmailVerification(params.account_id, body.code), headers: { location: `/v1/accounts/${params.account_id}` } }),
    },
    { op: 'getAccount', method: 'GET', path: '/v1/accounts/{account_id}', roles: ['customer', 'seller', 'operator'], params: ACCOUNT_ID, handler: async ({ caller, params }) => ({ status: 200, body: await service.getAccount(caller, params.account_id) }) },
    { op: 'deleteAccount', method: 'DELETE', path: '/v1/accounts/{account_id}', roles: ['customer', 'seller', 'operator'], params: ACCOUNT_ID, handler: async ({ caller, params }) => ({ status: 202, body: await service.requestDeletion(caller, params.account_id) }) },
    {
      op: 'createSellerApplication',
      method: 'POST',
      path: '/v1/seller-applications',
      roles: ['customer', 'seller'],
      idempotent: true,
      body: {
        seller_name: { type: 'string', required: true, min: 1, max: 120 },
        contact_email: { type: 'string', required: true, max: 254, format: 'email' },
        contact_phone: { type: 'string', pattern: /^\+?[0-9 ]{6,20}$/ },
        payout_account_holder: { type: 'string', required: true, min: 1, max: 120 },
        payout_reference: { type: 'string', required: true, min: 6, max: 40 },
        accepted_seller_terms: { type: 'boolean', required: true },
      },
      handler: async ({ caller, body }) => {
        const application = await service.createSellerApplication(caller, body);
        return { status: 201, body: application, headers: { location: `/v1/seller-applications/${application.application_id}` } };
      },
    },
    {
      op: 'listSellerApplications',
      method: 'GET',
      path: '/v1/seller-applications',
      roles: ['operator'],
      query: { ...PAGE_QUERY, status: { type: 'string', enum: ['pending', 'approved', 'rejected'] } },
      handler: async ({ query }) => {
        const page = await listPage(store, 'seller_applications', query, service.applicationQuery(query));
        return { status: 200, body: pageBody(page.items.map(service.applicationView), page.next) };
      },
    },
    { op: 'getSellerApplication', method: 'GET', path: '/v1/seller-applications/{application_id}', roles: ['customer', 'seller', 'operator'], params: APPLICATION_ID, handler: async ({ caller, params }) => ({ status: 200, body: await service.getSellerApplication(caller, params.application_id) }) },
    {
      op: 'createSellerApplicationDecision',
      method: 'POST',
      path: '/v1/seller-applications/{application_id}/decisions',
      roles: ['operator'],
      idempotent: true,
      params: APPLICATION_ID,
      body: {
        decision: { type: 'string', required: true, enum: ['approved', 'rejected'] },
        reason: { type: 'string', required: true, min: 10, max: 500 },
      },
      handler: async ({ caller, params, body }) => ({ status: 201, body: await service.decide(caller, params.application_id, body), headers: { location: `/v1/seller-applications/${params.application_id}` } }),
    },
    { op: 'internalContact', method: 'GET', path: '/internal/v1/accounts/{account_id}/contact', internal: true, params: ACCOUNT_ID, handler: async ({ params }) => ({ status: 200, body: await service.contactOf(params.account_id) }) },
    { op: 'internalSignIn', method: 'POST', path: '/internal/v1/sign-in-checks', internal: true, body: { uid: { type: 'string', required: true, max: 200 } }, handler: async ({ body }) => ({ status: 200, body: await service.signInDecision(body.uid) }) },
  ];
}
