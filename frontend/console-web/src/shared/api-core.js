// The transport of every API call: base URL and token come from configuration and the session, never from literals.
// A refusal of the API is a problem+json body (RFC 9457) and becomes an ApiProblem the screens can show without internal detail.
export class ApiProblem extends Error {
  constructor(status, body) {
    super(body.detail || body.title || `The request failed with ${status}`);
    this.status = status;
    this.title = body.title;
    this.errors = body.errors || [];
    this.maxAvailable = body.max_available_quantity;
  }
}

// A refusal that the application itself found (a wrong file, a wrong password): its text is meant for the person.
export class UserError extends Error {}

const queryString = (query) => {
  const params = new URLSearchParams();
  for (const [name, value] of Object.entries(query)) if (value !== undefined && value !== '') params.set(name, String(value));
  const text = params.toString();
  return text === '' ? '' : `?${text}`;
};

export function createRequester({ baseUrl, getToken, fetchImpl, newKey }) {
  return async function request(method, path, options) {
    const headers = { accept: 'application/json' };
    const token = getToken();
    if (token) headers.authorization = `Bearer ${token}`;
    if (options.key) headers['idempotency-key'] = newKey();
    if (options.body !== undefined) headers['content-type'] = 'application/json';
    let res;
    try {
      res = await fetchImpl(`${baseUrl}${path}${queryString(options.query || {})}`, { method, headers, body: options.body === undefined ? undefined : JSON.stringify(options.body) });
    } catch {
      throw new ApiProblem(0, { title: 'The service could not be reached' });
    }
    if (res.status === 204) return null;
    const text = await res.text();
    const parsed = text === '' ? {} : JSON.parse(text);
    if (!res.ok) throw new ApiProblem(res.status, parsed);
    return parsed;
  };
}

// The text a screen shows for a failed request: what happened, never an internal detail.
export const messageOf = (error) => (error instanceof UserError || (error instanceof ApiProblem && error.status > 0 && error.status < 500) ? error.message : 'Something went wrong. Try again.');
