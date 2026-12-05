// Integration tests: they call the real route handlers against a real PostgreSQL named by DATABASE_URL.
// Run `npm run db:migrate` first. Test rows carry a unique prefix and are removed afterwards.
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { getPool } from '@/db';
import { pingDatabase } from '@/db/queries';
import { GET as health } from '@/app/api/health/route';
import { GET as list, POST as create } from '@/app/api/records/route';
import { DELETE as del, GET as one, PATCH as patch } from '@/app/api/records/[id]/route';
import { resetRate } from '@/lib/rate-limit';

const dropPool = async () => { const g = globalThis as unknown as { __pool?: { end(): Promise<void> } }; const p = g.__pool; g.__pool = undefined; await p?.end(); };
const TAG = `t${Date.now().toString(36)}`;
const req = (path: string, init?: RequestInit) => new Request(`http://test${path}`, init);
const body = (b: unknown) => ({ method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) });
const ctx = (id: string) => ({ params: Promise.resolve({ id }) });
const make = async (name: string, extra: object = {}) => (await (await create(req('/api/records', body({ name: `${TAG} ${name}`, category: 'Testing', ...extra })))).json());

beforeEach(() => resetRate());
afterAll(async () => { await getPool().query('delete from records where name like $1', [`${TAG}%`]); await getPool().end(); });

describe('database connection', () => {
  it('runs a real query and reports a version and timing', async () => {
    const p = await pingDatabase();
    expect(p.version).toMatch(/^\d+/);
    expect(p.ms).toBeGreaterThanOrEqual(0);
  });
  it('/api/health is ok only because a query succeeded', async () => {
    const r = await health(); const j = await r.json();
    expect(r.status).toBe(200);
    expect(j).toMatchObject({ status: 'ok', application: 'DataDeck', database: 'connected' });
  });
});

describe('records CRUD', () => {
  it('creates a record and returns it with server-generated id and timestamps', async () => {
    const r = await create(req('/api/records', body({ name: `${TAG} create`, category: 'General', description: 'd', metadata: { a: 1 } })));
    expect(r.status).toBe(201);
    const j = await r.json();
    expect(j.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(j.metadata).toEqual({ a: 1 });
    expect(new Date(j.createdAt).getTime()).toBeLessThanOrEqual(Date.now() + 1000);
  });

  it('lists with search, category filter, sort and pagination', async () => {
    await make('alpha'); await make('beta'); await make('gamma', { category: 'Research' });
    const q = async (s: string) => (await list(req(`/api/records?${s}`))).json();
    expect((await q(`q=${TAG}`)).total).toBeGreaterThanOrEqual(3);
    expect((await q(`q=${TAG}%20alpha`)).rows.map((r: { name: string }) => r.name)).toEqual([`${TAG} alpha`]);
    expect((await q(`q=${TAG}&category=Research`)).rows.every((r: { category: string }) => r.category === 'Research')).toBe(true);
    const names = async (sort: string) => (await q(`q=${TAG}%20&sort=${sort}&pageSize=50`)).rows.map((r: { name: string }) => r.name.replace(`${TAG} `, '')).filter((n: string) => ['alpha', 'beta', 'gamma'].includes(n));
    expect(await names('name_asc')).toEqual(['alpha', 'beta', 'gamma']);
    expect(await names('name_desc')).toEqual(['gamma', 'beta', 'alpha']);
    const p1 = await q(`q=${TAG}&pageSize=2&page=1`); const p2 = await q(`q=${TAG}&pageSize=2&page=2`);
    expect(p1.rows).toHaveLength(2);
    expect(p1.rows[0].id).not.toBe(p2.rows[0].id);
    expect(p1.pages).toBeGreaterThanOrEqual(2);
  });

  it('treats % and _ in search as plain characters', async () => {
    await make('100%_done');
    const j = await (await list(req(`/api/records?q=${encodeURIComponent(TAG + ' 100%_')}`))).json();
    expect(j.rows).toHaveLength(1);
    const none = await (await list(req(`/api/records?q=${encodeURIComponent(TAG + ' 1%%')}`))).json();
    expect(none.rows).toHaveLength(0);
  });

  it('retrieves one record, and 404 for an unknown id', async () => {
    const c = await make('one');
    expect(await (await one(req('/x'), ctx(c.id))).json()).toMatchObject({ id: c.id, name: `${TAG} one` });
    expect((await one(req('/x'), ctx('00000000-0000-4000-8000-000000000000'))).status).toBe(404);
  });

  it('updates a record and moves updated_at forward', async () => {
    const c = await make('upd');
    await new Promise((r) => setTimeout(r, 15));
    const r = await patch(req('/x', { method: 'PATCH', body: JSON.stringify({ description: 'changed', category: 'Research' }) }), ctx(c.id));
    const j = await r.json();
    expect(r.status).toBe(200);
    expect(j).toMatchObject({ description: 'changed', category: 'Research', name: c.name });
    expect(new Date(j.updatedAt).getTime()).toBeGreaterThan(new Date(c.updatedAt).getTime());
    expect(j.createdAt).toBe(c.createdAt);
    const again = await (await one(req('/x'), ctx(c.id))).json();
    expect(again.description).toBe('changed');
  });

  it('deletes a record and it is gone from the database', async () => {
    const c = await make('del');
    expect((await del(req('/x', { method: 'DELETE' }), ctx(c.id))).status).toBe(200);
    expect((await one(req('/x'), ctx(c.id))).status).toBe(404);
    const { rowCount } = await getPool().query('select 1 from records where id = $1', [c.id]);
    expect(rowCount).toBe(0);
    expect((await del(req('/x', { method: 'DELETE' }), ctx(c.id))).status).toBe(404);
  });
});

describe('invalid input', () => {
  const post = async (b: unknown) => create(req('/api/records', typeof b === 'string' ? { method: 'POST', body: b } : body(b)));
  it('rejects missing name, bad category, unknown fields, oversize name', async () => {
    expect((await post({ category: 'Testing' })).status).toBe(400);
    expect((await post({ name: 'x', category: 'Nope' })).status).toBe(400);
    expect((await post({ name: 'x', category: 'Testing', admin: true })).status).toBe(400);
    expect((await post({ name: 'x'.repeat(151), category: 'Testing' })).status).toBe(400);
    expect((await post({ name: '   ', category: 'Testing' })).status).toBe(400);
  });
  it('rejects non-object metadata and metadata over the size cap', async () => {
    expect((await post({ name: 'x', category: 'Testing', metadata: [1] })).status).toBe(400);
    expect((await post({ name: 'x', category: 'Testing', metadata: { big: 'x'.repeat(5000) } })).status).toBe(400);
  });
  it('rejects malformed JSON and oversize bodies without touching the database', async () => {
    expect((await post('{nope')).status).toBe(400);
    expect((await post('x'.repeat(20000))).status).toBe(413);
  });
  it('rejects a bad id and an empty patch', async () => {
    expect((await one(req('/x'), ctx('not-a-uuid'))).status).toBe(400);
    const c = await make('p');
    expect((await patch(req('/x', { method: 'PATCH', body: '{}' }), ctx(c.id))).status).toBe(400);
  });
  it('treats SQL in the name as data', async () => {
    const evil = `${TAG}'; drop table records; --`;
    const r = await create(req('/api/records', body({ name: evil, category: 'Testing' })));
    expect(r.status).toBe(201);
    expect((await r.json()).name).toBe(evil);
    expect((await getPool().query('select count(*)::int as n from records')).rows[0].n).toBeGreaterThan(0);
  });
  it('rate-limits writes after 20 in a minute, and does not limit reads', async () => {
    let last = 0;
    for (let i = 0; i < 22; i++) last = (await patch(req('/x', { method: 'PATCH', body: '{}' }), ctx('00000000-0000-4000-8000-000000000000'))).status;
    expect(last).toBe(429);
    expect((await list(req('/api/records?pageSize=1'))).status).toBe(200);
  });
});

describe('database unavailable', () => {
  it('health reports disconnected with 503, and nothing about the connection leaks', async () => {
    const good = process.env.DATABASE_URL;
    await dropPool();
    process.env.DATABASE_URL = 'postgres://nobody:secret-pass@127.0.0.1:1/none';
    try {
      const r = await health(); const text = await r.text();
      expect(r.status).toBe(503);
      expect(JSON.parse(text)).toMatchObject({ status: 'degraded', database: 'disconnected' });
      expect(text).not.toMatch(/secret-pass|127\.0\.0\.1|ECONN/);
      const l = await list(req('/api/records')); const lt = await l.text();
      expect(l.status).toBe(503);
      expect(lt).not.toMatch(/secret-pass|127\.0\.0\.1|ECONN/);
    } finally {
      await dropPool(); process.env.DATABASE_URL = good;
    }
  });
  it('missing DATABASE_URL gives a safe 503', async () => {
    const good = process.env.DATABASE_URL;
    await dropPool(); delete process.env.DATABASE_URL;
    try { expect((await list(req('/api/records'))).status).toBe(503); } finally { process.env.DATABASE_URL = good; }
  });
});
