// Builds the self-contained server that fluid.json deploys: `npm run ship` writes deploy/ and it is committed.
// A fluid.json deployment ships the checkout as-is and runs no install or build, so deploy/ must run on its own:
//   node deploy/server.js   (listens on $PORT, HTTP/1.1)
import { execSync } from 'node:child_process';
import { cpSync, existsSync, readFileSync, rmSync, mkdirSync } from 'node:fs';

execSync('npx next build', { stdio: 'inherit' });
rmSync('deploy', { recursive: true, force: true });
cpSync('.next/standalone', 'deploy', { recursive: true });
mkdirSync('deploy/.next', { recursive: true });
cpSync('.next/static', 'deploy/.next/static', { recursive: true });
if (existsSync('public')) cpSync('public', 'deploy/public', { recursive: true });
// next/image is not used (images are unoptimised), so the platform-specific sharp binaries are dropped: smaller, and portable across hosts.
for (const d of ['deploy/node_modules/sharp', 'deploy/node_modules/@img']) rmSync(d, { recursive: true, force: true });
rmSync('deploy/.env', { force: true });
for (const f of ['deploy/.env.local', 'deploy/.env.production']) rmSync(f, { force: true });

// The deploy folder must never carry secrets or a connection string.
const leak = execSync('grep -rIlE "postgres(ql)?://[^ ]*:[^ ]*@" deploy || true', { encoding: 'utf8' }).trim();
if (leak) { console.error('refusing: connection string found in\n' + leak); process.exit(1); }
console.log('deploy/ ready:', execSync('du -sh deploy', { encoding: 'utf8' }).trim());
