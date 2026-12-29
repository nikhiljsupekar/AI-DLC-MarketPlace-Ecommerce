// Merges the OpenAPI documents of the eleven services (docs/api/openapi) into the gateway template infra/api-entry/module/openapi.tftpl.
// Each operation is routed to the Cloud Run API of its service (x-google-backend, address from the Terraform variable named after the service)
// and counts against the quota per minute. The template is generated: run `node scripts/merge-openapi.mjs` from infra/api-entry after an API change.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { toSwagger2 } from './to-swagger2.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const specDir = resolve(here, '..', '..', '..', 'docs', 'api', 'openapi');
const merged = {
  openapi: '3.0.3',
  info: { title: 'E-commerce marketplace API', version: '1.0.0', description: 'The one public entry of the marketplace: the eleven service APIs behind one gateway.' },
  paths: {},
  components: { schemas: {}, responses: {}, parameters: {}, securitySchemes: {
    bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT', 'x-google-issuer': 'https://securetoken.google.com/${identity_project}', 'x-google-jwks_uri': 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com', 'x-google-audiences': '${identity_project}' },
  } },
  'x-google-management': {
    metrics: [{ name: 'requests', displayName: 'Requests', valueType: 'INT64', metricKind: 'DELTA' }],
    quota: { limits: [{ name: 'requests-per-minute', metric: 'requests', unit: '1/min/{project}', values: { STANDARD: '${quota_requests_per_minute}' } }] },
  },
};

const rewrite = (value, renames) => {
  if (Array.isArray(value)) return value.map((v) => rewrite(v, renames));
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, k === '$ref' && typeof v === 'string' ? v.replace(/#\/components\/(\w+)\/(.+)$/, (m, kind, name) => `#/components/${kind}/${renames[`${kind}/${name}`] || name}`) : rewrite(v, renames)]));
  }
  return value;
};

for (const file of readdirSync(specDir).filter((f) => f.endsWith('.json')).sort()) {
  const service = file.slice(0, -5);
  const variable = service.replaceAll('-', '_');
  const spec = JSON.parse(readFileSync(join(specDir, file), 'utf8'));
  const renames = {};
  for (const kind of ['schemas', 'responses', 'parameters']) {
    for (const [name, def] of Object.entries(spec.components[kind] || {})) {
      const known = merged.components[kind][name];
      if (known && JSON.stringify(known) !== JSON.stringify(def)) renames[`${kind}/${name}`] = `${service.replace(/-service$/, '').replace(/(^|-)(\w)/g, (m, d, c) => c.toUpperCase())}${name}`;
    }
  }
  for (const kind of ['schemas', 'responses', 'parameters']) {
    for (const [name, def] of Object.entries(spec.components[kind] || {})) merged.components[kind][renames[`${kind}/${name}`] || name] = rewrite(def, renames);
  }
  for (const [path, item] of Object.entries(spec.paths)) {
    const out = rewrite(item, renames);
    for (const op of Object.values(out)) {
      if (!op.operationId) continue;
      op['x-google-backend'] = { address: `\${${variable}}`, path_translation: 'APPEND_PATH_TO_ADDRESS' };
      op['x-google-quota'] = { metricCosts: { requests: 1 } };
    }
    // The browser asks with OPTIONS (no token) before every call from another origin (CORS); the service answers it, so the gateway must let it through unauthenticated.
    const first = Object.values(out).find((op) => op.operationId);
    if (first && !out.options) {
      const pathParameters = [...path.matchAll(/\{(\w+)\}/g)].map((m) => ({ name: m[1], in: 'path', required: true, schema: { type: 'string' } }));
      out.options = { operationId: `preflight_${first.operationId}`, summary: 'CORS preflight', security: [], parameters: pathParameters, responses: { 204: { description: 'The origin may call this path' } }, 'x-google-backend': first['x-google-backend'], 'x-google-quota': first['x-google-quota'] };
    }
    if (merged.paths[path]) Object.assign(merged.paths[path], out);
    else merged.paths[path] = out;
  }
}
// API Gateway validates OpenAPI 3.0 strictly: an empty "required" list is refused (it must have at least one item), so it is dropped.
const dropEmptyRequired = (value) => {
  if (Array.isArray(value)) return value.map(dropEmptyRequired);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).filter(([k, v]) => !(k === 'required' && Array.isArray(v) && v.length === 0)).map(([k, v]) => [k, dropEmptyRequired(v)]));
  }
  return value;
};
writeFileSync(join(here, '..', 'module', 'openapi.tftpl'), `${JSON.stringify(toSwagger2(dropEmptyRequired(merged)), null, 2)}\n`);
console.log(`merged ${Object.keys(merged.paths).length} paths`);
