import { and, asc, count, desc, eq, gte, ilike, sql, type SQL } from 'drizzle-orm';
import { db, getPool } from './index';
import { records, type RecordRow } from './schema';
import type { CreateRecordInput } from '@/lib/validations';
import { LIMITS } from '@/lib/constants';
import { HttpError } from '@/lib/http';

export type ListParams = { page: number; pageSize: number; q: string; category?: string; ownerId?: string; sort: 'created_desc' | 'created_asc' | 'name_asc' | 'name_desc' };

const escapeLike = (s: string) => s.replace(/[\\%_]/g, (c) => '\\' + c);

export async function listRecords(p: ListParams) {
  const conds: SQL[] = [];
  if (p.q) conds.push(ilike(records.name, `%${escapeLike(p.q)}%`));
  if (p.category) conds.push(eq(records.category, p.category));
  if (p.ownerId) conds.push(eq(records.ownerId, p.ownerId));
  const where = conds.length ? and(...conds) : undefined;
  const order = { created_desc: desc(records.createdAt), created_asc: asc(records.createdAt), name_asc: asc(records.name), name_desc: desc(records.name) }[p.sort];
  const d = db();
  const [rows, [{ total }]] = await Promise.all([
    d.select().from(records).where(where).orderBy(order, asc(records.id)).limit(p.pageSize).offset((p.page - 1) * p.pageSize),
    d.select({ total: count() }).from(records).where(where),
  ]);
  return { rows, total, page: p.page, pageSize: p.pageSize, pages: Math.max(1, Math.ceil(total / p.pageSize)) };
}

export async function getRecord(id: string): Promise<RecordRow | undefined> {
  const [row] = await db().select().from(records).where(eq(records.id, id));
  return row;
}

export async function createRecord(input: CreateRecordInput, ownerId: string | null = null): Promise<RecordRow> {
  const [{ total }] = await db().select({ total: count() }).from(records);
  if (total >= LIMITS.maxRecords) throw new HttpError(409, 'demo_full', `This shared demo holds at most ${LIMITS.maxRecords} records. Delete some first.`);
  const [row] = await db().insert(records).values({
    name: input.name, category: input.category, description: input.description ?? null, metadata: input.metadata ?? null, ownerId,
  }).returning();
  return row;
}

export async function updateRecord(id: string, patch: Partial<CreateRecordInput>): Promise<RecordRow | undefined> {
  const set: Partial<typeof records.$inferInsert> = { updatedAt: sql`now()` as unknown as Date };
  if (patch.name !== undefined) set.name = patch.name;
  if (patch.category !== undefined) set.category = patch.category;
  if (patch.description !== undefined) set.description = patch.description;
  if (patch.metadata !== undefined) set.metadata = patch.metadata;
  const [row] = await db().update(records).set(set).where(eq(records.id, id)).returning();
  return row;
}

export async function deleteRecord(id: string): Promise<boolean> {
  const rows = await db().delete(records).where(eq(records.id, id)).returning({ id: records.id });
  return rows.length > 0;
}

export async function overview() {
  const d = db();
  const startOfDay = new Date(); startOfDay.setUTCHours(0, 0, 0, 0);
  const [[{ total }], [{ today }], recent] = await Promise.all([
    d.select({ total: count() }).from(records),
    d.select({ today: count() }).from(records).where(gte(records.createdAt, startOfDay)),
    d.select().from(records).orderBy(desc(records.createdAt)).limit(5),
  ]);
  return { total, today, recent };
}

/** A real round trip: reads the server clock and version, then touches the `records` table so an unmigrated database is not reported as healthy.
 *  Throws if the database cannot be reached. `schema` is "ready" when `records` can be queried, "missing" when it does not exist. */
export async function pingDatabase() {
  const t0 = performance.now();
  const res = await getPool().query<{ now: Date; v: string }>('select now() as now, current_setting($1) as v', ['server_version']);
  const ms = Math.round(performance.now() - t0);
  let schema: 'ready' | 'missing' = 'ready';
  try { await getPool().query('select 1 from records limit 1'); }
  catch (e) { if ((e as { code?: string }).code === '42P01') schema = 'missing'; else throw e; }
  return { ms, serverTime: res.rows[0].now.toISOString(), version: res.rows[0].v, schema };
}
