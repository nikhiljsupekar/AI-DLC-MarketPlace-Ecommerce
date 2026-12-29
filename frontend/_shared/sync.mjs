// Copies the shared frontend library into both applications so that each one builds and deploys on its own, and copies the design tokens.
// Usage: node frontend/_shared/sync.mjs           copy      node frontend/_shared/sync.mjs --check   exit 1 when a copy differs
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const frontend = resolve(here, '..');
const tokens = resolve(frontend, '..', 'docs', 'design', 'tokens', 'tokens.css');
const check = process.argv.includes('--check');
const parts = ['src/shared', 'src/styles/app.css', 'src/styles/themes.css', 'tests/unit/shared'];

const files = (path) => (statSync(path).isDirectory() ? readdirSync(path).flatMap((n) => files(join(path, n))) : [path]);
const pairs = [];
for (const app of readdirSync(frontend)) {
  if (!existsSync(join(frontend, app, 'service.json'))) continue;
  for (const part of parts) for (const file of files(join(here, part))) pairs.push([file, join(frontend, app, file.slice(here.length + 1))]);
  pairs.push([tokens, join(frontend, app, 'src', 'styles', 'tokens.css')]);
}
let drift = 0;
for (const [from, to] of pairs) {
  if (check) {
    if (!existsSync(to) || readFileSync(to, 'utf8') !== readFileSync(from, 'utf8')) { console.log(`DIFFERS ${to}`); drift += 1; }
  } else {
    mkdirSync(dirname(to), { recursive: true });
    cpSync(from, to);
  }
}
if (check && drift > 0) process.exit(1);
console.log(check ? 'shared copies are identical' : 'shared library copied');
