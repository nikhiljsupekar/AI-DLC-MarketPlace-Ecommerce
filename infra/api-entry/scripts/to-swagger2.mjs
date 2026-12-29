// Converts the merged OpenAPI 3.0 document of the gateway into OpenAPI 2.0 (Swagger): Google API Gateway reads x-google-backend and the JWT settings only in a 2.0 document
// (first real deployment, finding 6). It covers the subset the marketplace documents use: JSON bodies and responses, $ref schemas and responses, nullable, response headers,
// bearer JWT security. A construct outside that subset stops the conversion with an error instead of being dropped without notice.
const SCHEMA_KEYS_FOR_PARAMETER = ['type', 'format', 'enum', 'default', 'minimum', 'maximum', 'minLength', 'maxLength', 'pattern', 'minItems', 'maxItems', 'items', 'exclusiveMinimum', 'exclusiveMaximum'];
const UNSUPPORTED = ['oneOf', 'anyOf', 'allOf', 'not', 'callbacks', 'links', 'discriminator'];

const fixRef = (ref) => ref.replace('#/components/schemas/', '#/definitions/').replace('#/components/responses/', '#/responses/').replace('#/components/parameters/', '#/parameters/');

// A schema: references move to #/definitions, nullable becomes x-nullable, writeOnly and example are dropped (2.0 has no writeOnly).
function schema(value, where) {
  if (Array.isArray(value)) return value.map((v) => schema(v, where));
  if (!value || typeof value !== 'object') return value;
  const out = {};
  for (const [key, v] of Object.entries(value)) {
    if (UNSUPPORTED.includes(key)) throw new Error(`${where}: ${key} is not convertible to OpenAPI 2.0`);
    if (key === '$ref') out.$ref = fixRef(v);
    else if (key === 'nullable') out['x-nullable'] = v;
    else if (key === 'writeOnly' || key === 'example') continue;
    else if (key === 'properties') out.properties = Object.fromEntries(Object.entries(v).map(([name, p]) => [name, schema(p, `${where}.${name}`)]));
    else out[key] = schema(v, `${where}.${key}`);
  }
  return out;
}

function jsonContent(content, where) {
  if (!content) return undefined;
  const entry = content['application/json'] || content['application/problem+json'];
  if (!entry) throw new Error(`${where}: no JSON content`);
  return schema(entry.schema, where);
}

function parameter(p, where) {
  if (p.$ref) return { $ref: fixRef(p.$ref) };
  const out = { name: p.name, in: p.in, required: p.in === 'path' ? true : Boolean(p.required) };
  if (p.description) out.description = p.description;
  const s = p.schema || {};
  if (s.$ref) throw new Error(`${where}: parameter ${p.name} references a schema`);
  for (const key of SCHEMA_KEYS_FOR_PARAMETER) if (s[key] !== undefined) out[key] = s[key];
  if (out.type === 'array' && p.explode === false) out.collectionFormat = 'csv';
  return out;
}

function response(r, where) {
  if (r.$ref) return { $ref: fixRef(r.$ref) };
  const out = { description: r.description || 'response' };
  const body = jsonContent(r.content, where);
  if (body) out.schema = body;
  if (r.headers) {
    out.headers = Object.fromEntries(Object.entries(r.headers).map(([name, h]) => {
      const header = { type: (h.schema && h.schema.type) || 'string' };
      if (h.schema && h.schema.format) header.format = h.schema.format;
      if (h.description) header.description = h.description;
      return [name, header];
    }));
  }
  return out;
}

function operation(op, where) {
  const out = {};
  for (const [key, value] of Object.entries(op)) {
    if (key === 'parameters') continue;
    if (key === 'requestBody') continue;
    if (key === 'responses') out.responses = Object.fromEntries(Object.entries(value).map(([code, r]) => [code, response(r, `${where}.${code}`)]));
    else out[key] = value;
  }
  const parameters = (op.parameters || []).map((p) => parameter(p, where));
  if (op.requestBody) {
    const body = jsonContent(op.requestBody.content, `${where}.requestBody`);
    parameters.push({ in: 'body', name: 'body', required: Boolean(op.requestBody.required), schema: body });
  }
  if (parameters.length > 0) out.parameters = parameters;
  out.produces = ['application/json', 'application/problem+json'];
  if (op.requestBody) out.consumes = ['application/json'];
  return out;
}

export function toSwagger2(doc) {
  const schemes = doc.components.securitySchemes || {};
  const securityDefinitions = {};
  for (const [name, s] of Object.entries(schemes)) {
    if (s.type !== 'http' || s.scheme !== 'bearer') throw new Error(`security scheme ${name} is not a bearer scheme`);
    securityDefinitions[name] = {
      authorizationUrl: '',
      flow: 'implicit',
      type: 'oauth2',
      'x-google-issuer': s['x-google-issuer'],
      'x-google-jwks_uri': s['x-google-jwks_uri'],
      'x-google-audiences': s['x-google-audiences'],
    };
  }
  const paths = {};
  for (const [path, item] of Object.entries(doc.paths)) {
    paths[path] = {};
    for (const [method, op] of Object.entries(item)) paths[path][method] = operation(op, `${method} ${path}`);
  }
  return {
    swagger: '2.0',
    info: doc.info,
    schemes: ['https'],
    consumes: ['application/json'],
    produces: ['application/json', 'application/problem+json'],
    paths,
    definitions: Object.fromEntries(Object.entries(doc.components.schemas).map(([n, s]) => [n, schema(s, `schema ${n}`)])),
    responses: Object.fromEntries(Object.entries(doc.components.responses).map(([n, r]) => [n, response(r, `response ${n}`)])),
    securityDefinitions,
    'x-google-management': doc['x-google-management'],
  };
}
