// Clerk ownership rules, against the real route handlers and a real PostgreSQL. Only Clerk's session lookup is replaced:
// `auth()` returns whichever user id the test sets. No Clerk account or network is used.
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';

const session = vi.hoisted(() => ({ userId: null as string | null }));
vi.mock('@clerk/nextjs/server', () => ({ auth: async () => ({ userId: session.userId }), clerkMiddleware: () => () => undefined }));

import { getPool } from '@/db';
import { GET as list, POST as create } from '@/app/api/records/route';
import { DELETE as del, GET as one, PATCH as patch } from '@/app/api/records/[id]/route';
import { GET as health } from '@/app/api/health/route';
import { resetRate } from '@/lib/rate-limit';

const TAG = `a${Date.now().toString(36)}`;
const req = (path: string, init?: RequestInit) => new Request(`http://test${path}`, init);
const send = (method: string, b?: unknown) => ({ method, headers: { 'content-type': 'application/json' }, body: b === undefined ? undefined : JSON.stringify(b) });
const ctx = (id: string) => ({ params: Promise.resolve({ id }) });
const as = (u: string | null) => { session.userId = u; };

beforeEach(() => { resetRate(); process.env.CLERK_SECRET_KEY = 'sk_test_x'; process.env.CLERK_PUBLISHABLE_KEY = 'pk_test_x'; as(null); });
afterAll(async () => { await getPool().query('delete from records where name like $1', [`${TAG}%`]); await getPool().end(); });

const make = async (user: string | null, name: string) => { as(user); const r = await create(req('/api/records', send('POST', { name: `${TAG} ${name}`, category: 'Testing' }))); return { status: r.status, body: await r.json() }; };

describe('with Clerk on', () => {
  it('refuses writes when signed out', async () => {
    expect((await make(null, 'anon')).status).toBe(401);
  });
  it('stores the creator and tells the client only whether it may edit', async () => {
    const { status, body } = await make('user_A', 'mine');
    expect(status).toBe(201);
    expect(body.owned).toBe(true); expect(body.mine).toBe(true);
    expect(JSON.stringify(body)).not.toContain('user_A');
    const row = (await getPool().query('select owner_id from records where id = $1', [body.id])).rows[0];
    expect(row.owner_id).toBe('user_A');
    as('user_B');
    const seen = await (await one(req(`/api/records/${body.id}`), ctx(body.id))).json();
    expect(seen.mine).toBe(false); expect(seen.owned).toBe(false);
    expect(JSON.stringify(seen)).not.toContain('user_A');
  });
  it('lets only the owner edit or delete', async () => {
    const { body } = await make('user_A', 'guarded');
    as('user_B');
    expect((await patch(req(`/api/records/${body.id}`, send('PATCH', { name: 'hijack' })), ctx(body.id))).status).toBe(403);
    expect((await del(req(`/api/records/${body.id}`, send('DELETE')), ctx(body.id))).status).toBe(403);
    as(null);
    expect((await del(req(`/api/records/${body.id}`, send('DELETE')), ctx(body.id))).status).toBe(401);
    as('user_A');
    expect((await patch(req(`/api/records/${body.id}`, send('PATCH', { name: `${TAG} renamed` })), ctx(body.id))).status).toBe(200);
    expect((await del(req(`/api/records/${body.id}`, send('DELETE')), ctx(body.id))).status).toBe(200);
  });
  it('reading stays public, and mine=1 filters to the caller', async () => {
    await make('user_A', 'a1'); await make('user_B', 'b1');
    as(null);
    const pub = await (await list(req(`/api/records?q=${TAG}&pageSize=50`))).json();
    expect(pub.total).toBeGreaterThanOrEqual(2); expect(pub.auth).toBe(true); expect(pub.signedIn).toBe(false);
    expect((await list(req(`/api/records?q=${TAG}&mine=1`))).status).toBe(401);
    as('user_A');
    const mine = await (await list(req(`/api/records?q=${TAG}&mine=1&pageSize=50`))).json();
    expect(mine.rows.length).toBeGreaterThan(0);
    expect(mine.rows.every((r: { owned: boolean }) => r.owned)).toBe(true);
  });
  it('lets any signed-in user manage a record that has no owner', async () => {
    const id = (await getPool().query('insert into records (name, category) values ($1, $2) returning id', [`${TAG} legacy`, 'Testing'])).rows[0].id;
    as(null); expect((await patch(req(`/api/records/${id}`, send('PATCH', { description: 'x' })), ctx(id))).status).toBe(401);
    as('user_C'); expect((await patch(req(`/api/records/${id}`, send('PATCH', { description: 'x' })), ctx(id))).status).toBe(200);
  });
  it('health reports that Clerk is on', async () => {
    expect((await (await health()).json()).auth).toBe('clerk');
  });
});

describe('short env names', () => {
  it('CLERK_SECRET and CLERK_PUBLISH turn Clerk on', async () => {
    delete process.env.CLERK_SECRET_KEY; delete process.env.CLERK_PUBLISHABLE_KEY;
    process.env.CLERK_SECRET = 'sk_test_x'; process.env.CLERK_PUBLISH = 'pk_test_x';
    try { expect((await (await health()).json()).auth).toBe('clerk'); expect((await make(null, 'short')).status).toBe(401); }
    finally { delete process.env.CLERK_SECRET; delete process.env.CLERK_PUBLISH; }
  });
});

describe('with Clerk off', () => {
  it('works as the open demo: no sign-in, records have no owner', async () => {
    delete process.env.CLERK_SECRET_KEY; delete process.env.CLERK_PUBLISHABLE_KEY; delete process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
    const r = await create(req('/api/records', send('POST', { name: `${TAG} open`, category: 'Testing' })));
    expect(r.status).toBe(201);
    const b = await r.json();
    expect((await getPool().query('select owner_id from records where id = $1', [b.id])).rows[0].owner_id).toBeNull();
    expect((await del(req(`/api/records/${b.id}`, send('DELETE')), ctx(b.id))).status).toBe(200);
    expect((await (await health()).json()).auth).toBe('off');
  });
});
