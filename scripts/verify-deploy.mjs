// Checks what a fluid.json deployment needs, then boots deploy/server.js and talks to it. Run after `npm run ship`.
// With DATABASE_URL set it also checks /api/health end to end. Exits non-zero on any failure.
import { spawn } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

const fail = (m) => { console.error('FAIL ' + m); process.exit(1); };
const ok = (m) => console.log('ok   ' + m);

const f = JSON.parse(readFileSync('fluid.json', 'utf8'));
if (!f.project) fail('fluid.json: project missing');
const fn = f.functions?.[0];
if (!fn || fn.runtime !== 'node' || !Array.isArray(fn.start_cmd)) fail('fluid.json: functions[0] needs runtime "node" and a start_cmd array');
const entry = fn.start_cmd[1];
if (!existsSync(entry)) fail(`fluid.json start_cmd entry ${entry} is not in the checkout (a fluid.json lane runs no build)`);
if (!f.routes?.some((r) => r.pattern === '/' && r.target?.function === fn.name)) fail('fluid.json: no "/" route to the function');
for (const p of ['deploy/.next/static', 'deploy/node_modules/next', 'deploy/node_modules/pg']) if (!existsSync(p)) fail(`${p} missing: run npm run ship and commit deploy/`);
ok('fluid.json agrees with deploy/');
// Mirror of the platform's output audit: only files and directories, no symlink at all.
{ const { lstatSync, readdirSync } = await import('node:fs'); const bad = []; const w = (d) => { for (const n of readdirSync(d)) { const p = d + '/' + n; const s = lstatSync(p); if (s.isDirectory()) w(p); else if (!s.isFile()) bad.push(p); } }; w('deploy'); if (bad.length) fail('deploy/ has symlinks or special files the platform audit refuses: ' + bad.slice(0, 3).join(', ')); ok('deploy/ has only regular files and directories'); }

const port = 4300 + Math.floor(Math.random() * 500);
const child = spawn('node', [entry], { env: { ...process.env, PORT: String(port), HOSTNAME: '127.0.0.1', NODE_ENV: 'production' }, stdio: 'pipe' });
let out = ''; child.stdout.on('data', (d) => (out += d)); child.stderr.on('data', (d) => (out += d));
const get = async (p) => { for (let i = 0; i < 40; i++) { try { return await fetch(`http://127.0.0.1:${port}${p}`); } catch { await new Promise((r) => setTimeout(r, 250)); } } fail('server did not answer\n' + out); };
try {
  const home = await get('/docs'); if (home.status !== 200) fail('/docs ' + home.status); ok('/docs 200 from the standalone server on $PORT');
  const css = (await home.text()).match(/\/_next\/static\/[^"]+\.css/)?.[0]; if (!css) fail('no stylesheet link');
  const c = await get(css); if (c.status !== 200 || !(c.headers.get('content-type') || '').includes('css')) fail('static asset not served as css: ' + c.status); ok('static assets served');
  const h = await get('/api/health'); const body = await h.json();
  if (process.env.DATABASE_URL) { if (h.status !== 200 || body.database !== 'connected') fail('health: ' + JSON.stringify(body)); ok('/api/health connected, schema ' + body.schema); }
  else { if (h.status !== 503) fail('health without DATABASE_URL should be 503, got ' + h.status); ok('/api/health is 503 without DATABASE_URL (as designed)'); }
} finally { child.kill(); }
