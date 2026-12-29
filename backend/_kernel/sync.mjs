// Copies the shared kernel (src/kernel) and its tests into every backend service so each service stays independently deployable.
// Usage: node backend/_kernel/sync.mjs            copies the canonical files into backend/<service>/
//        node backend/_kernel/sync.mjs --check    exits 1 when a copy differs from the canonical files
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const backend = resolve(here, '..');
const check = process.argv.includes('--check');
const parts = [['src/kernel'], ['tests/unit/kernel'], ['tests/unit/support.mjs'], ['tests/integration/support.mjs'], ['tests/integration/flows.mjs'], ['tests/integration/infrastructure.mjs'], ['local/stand-in.mjs']];

function files(path) {
  if (!statSync(path).isDirectory()) return [path];
  return readdirSync(path).flatMap((name) => files(join(path, name)));
}

let drift = 0;
for (const service of readdirSync(backend)) {
  if (!existsSync(join(backend, service, 'service.json'))) continue;
  for (const [part] of parts) {
    const from = join(here, part);
    for (const file of files(from)) {
      const rel = file.slice(here.length + 1);
      const to = join(backend, service, rel);
      if (check) {
        if (!existsSync(to) || readFileSync(to, 'utf8') !== readFileSync(file, 'utf8')) { console.log(`DIFFERS ${service}/${rel}`); drift += 1; }
      } else {
        mkdirSync(dirname(to), { recursive: true });
        cpSync(file, to);
      }
    }
  }
}
if (check && drift > 0) process.exit(1);
console.log(check ? 'kernel copies are identical' : 'kernel copied');
