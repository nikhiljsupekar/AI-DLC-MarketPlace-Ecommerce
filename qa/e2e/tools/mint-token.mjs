// DRY RUNS ONLY (TARGET_ENV=local-stand-in). Prints a token in the form the UI reads (claims sub, roles, exp; no signature) for the local gateway of tools/local-stack.mjs.
// Usage: node tools/mint-token.mjs <roles joined by +> [subject]   e.g. node tools/mint-token.mjs customer+seller
// A deployed environment issues real tokens through its identity service; this tool is never used there.
import { randomUUID } from 'node:crypto';

const [roles = 'customer', subject = randomUUID()] = process.argv.slice(2);
const part = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const lifetime = Number(process.env.TOKEN_LIFETIME_SECONDS || 3600);
console.log(`${part({ alg: 'none' })}.${part({ sub: subject, roles: roles.split('+'), exp: Math.floor(Date.now() / 1000) + lifetime })}.stand-in`);
