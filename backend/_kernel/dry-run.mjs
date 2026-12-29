// Dry run of the integration tests of one service against its local stand-in (never evidence from Test or Perf).
// Usage: node backend/_kernel/dry-run.mjs <service> [port]
import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';

const service = process.argv[2];
const port = process.argv[3] || '8099';
const cwd = resolve(import.meta.dirname, '..', service);
const env = {
  ...process.env,
  PORT: port,
  LOCAL_STAND_IN: 'true',
  API_BASE_URL: `http://localhost:${port}`,
  TOKEN_SELLER_A: 'local:seller:bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1',
  TOKEN_SELLER_B: 'local:seller:bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2',
  TOKEN_CUSTOMER_A: 'local:customer:aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1',
  TOKEN_CUSTOMER_B: 'local:customer:aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2',
  TOKEN_OPERATOR: 'local:operator:cccccccc-cccc-4ccc-8ccc-ccccccccccc1',
  TOKEN_AGENT: 'local:support-agent:dddddddd-dddd-4ddd-8ddd-ddddddddddd1',
  TOKEN_EXPIRED: 'local:expired:eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee1',
  PAYMENT_SIGNING_SECRET: 'local-signing-secret',
  TOKEN_RATE_PROBE: 'local:customer:ffffffff-ffff-4fff-8fff-fffffffffff1',
  LOCAL_RATE_LIMIT_PER_MINUTE: '1000',
  RATE_LIMIT_PROBE_CALLS: '1200',
};
const server = spawn(process.execPath, ['local/server.mjs'], { cwd, env, stdio: 'inherit' });
await wait(1500);
const tests = spawn(process.execPath, ['--test', ...(process.argv.includes('--tap') ? ['--test-reporter=tap'] : []), 'tests/integration/**/*.test.mjs'], { cwd, env, stdio: 'inherit' });
const code = await new Promise((done) => tests.on('exit', done));
server.kill();
process.exit(code);
