// The API Gateway verifies the token and passes the signed claims in a header; the function still checks the role itself (SC-3).
export const USERINFO_HEADER = 'x-apigateway-api-userinfo';

export function parseCaller(headers) {
  const raw = headers[USERINFO_HEADER];
  if (!raw) return null;
  let claims;
  try {
    claims = JSON.parse(Buffer.from(raw, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
  if (!claims || typeof claims.sub !== 'string' || !Array.isArray(claims.roles)) return null;
  return { id: claims.sub, roles: claims.roles.filter((r) => typeof r === 'string') };
}

export const hasRole = (caller, roles) => roles.some((r) => caller.roles.includes(r));

// Service-to-service calls: Cloud Run has already verified the identity token against its invoker list.
// The function additionally accepts only the named service accounts (SC-9); the token signature is not re-checked here.
export function internalCaller(headers, allowedEmails) {
  const auth = headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return null;
  const parts = auth.slice(7).split('.');
  if (parts.length !== 3) return null;
  let payload;
  try {
    payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
  } catch {
    return null;
  }
  if (!payload || typeof payload.email !== 'string' || !allowedEmails.includes(payload.email)) return null;
  return { id: payload.email, roles: ['service'] };
}

export const parseList = (text) => (text ? text.split(',').map((s) => s.trim()).filter((s) => s.length > 0) : []);
