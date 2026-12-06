// Builds the self-contained server that fluid.json deploys: `npm run ship` writes deploy/ and it is committed.
// A fluid.json deployment ships the checkout as-is and runs no install or build, so deploy/ must run on its own:
//   node deploy/server.js   (listens on $PORT, HTTP/1.1)
import { execSync } from 'node:child_process';
import { cpSync, existsSync, lstatSync, readdirSync, readlinkSync, realpathSync, rmSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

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

// The platform's output audit refuses any symlink that resolves outside the sealed folder, and Next's standalone copy leaves absolute
// ones (.next/node_modules/pg-<hash> -> <checkout>/.next/standalone/node_modules/pg). Replace every symlink with a real copy.
const standalone = resolve('.next/standalone');
const links = [];
const walk = (d) => { for (const n of readdirSync(d)) { const p = join(d, n); const st = lstatSync(p); if (st.isSymbolicLink()) links.push(p); else if (st.isDirectory()) walk(p); } };
walk('deploy');
for (const l of links) {
  const target = resolve(join(l, '..'), readlinkSync(l));
  const inDeploy = target.startsWith(standalone) ? resolve('deploy') + target.slice(standalone.length) : target;
  if (!existsSync(inDeploy)) { console.error(`refusing: symlink ${l} -> ${target} has no copy inside deploy/`); process.exit(1); }
  rmSync(l); cpSync(inDeploy, l, { recursive: true, dereference: true });
}
const stillLinked = []; const bad = [];
const audit = (d) => { for (const n of readdirSync(d)) { const p = join(d, n); const st = lstatSync(p); if (st.isSymbolicLink()) stillLinked.push(p); else if (st.isDirectory()) audit(p); else if (!st.isFile()) bad.push(p); } };
audit('deploy');
if (stillLinked.length || bad.length) { console.error('refusing: symlinks or special files left in deploy/', stillLinked, bad); process.exit(1); }
console.log(`deploy/: ${links.length} symlink(s) replaced by copies, none left, only regular files and directories`);

// The deploy folder must never carry secrets or a connection string.
const leak = execSync('grep -rIlE "postgres(ql)?://[^ ]*:[^ ]*@" deploy || true', { encoding: 'utf8' }).trim();
if (leak) { console.error('refusing: connection string found in\n' + leak); process.exit(1); }
console.log('deploy/ ready:', execSync('du -sh deploy', { encoding: 'utf8' }).trim());
