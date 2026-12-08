import { deleteRecord, getRecord, updateRecord } from '@/db/queries';
import { assertCanModify, currentUserId, requireWriter } from '@/lib/auth';
import { present } from '@/lib/present';
import { fail, HttpError, json, readJson } from '@/lib/http';
import { checkRate, clientKey } from '@/lib/rate-limit';
import { updateRecordSchema, uuidSchema } from '@/lib/validations';

export const dynamic = 'force-dynamic';
type Ctx = { params: Promise<{ id: string }> };

async function idOf(ctx: Ctx) {
  const { id } = await ctx.params;
  const p = uuidSchema.safeParse(id);
  if (!p.success) throw new HttpError(400, 'bad_id', 'The record id is not a valid UUID.');
  return p.data;
}
const notFound = () => new HttpError(404, 'not_found', 'No record with that id.');

export async function GET(_req: Request, ctx: Ctx) {
  try { const row = await getRecord(await idOf(ctx)); if (!row) throw notFound(); return json(present(row, await currentUserId())); } catch (e) { return fail(e); }
}

export async function PATCH(req: Request, ctx: Ctx) {
  try {
    const r = checkRate(clientKey(req));
    if (!r.ok) throw new HttpError(429, 'rate_limited', `Too many writes. Try again in ${r.retryAfter}s.`);
    const userId = await requireWriter();
    const id = await idOf(ctx);
    const patch = updateRecordSchema.parse(await readJson(req));
    const current = await getRecord(id);
    if (!current) throw notFound();
    assertCanModify(current.ownerId, userId);
    const row = await updateRecord(id, patch);
    if (!row) throw notFound();
    return json(present(row, userId));
  } catch (e) { return fail(e); }
}

export async function DELETE(req: Request, ctx: Ctx) {
  try {
    const r = checkRate(clientKey(req));
    if (!r.ok) throw new HttpError(429, 'rate_limited', `Too many writes. Try again in ${r.retryAfter}s.`);
    const userId = await requireWriter();
    const id = await idOf(ctx);
    const current = await getRecord(id);
    if (!current) throw notFound();
    assertCanModify(current.ownerId, userId);
    if (!(await deleteRecord(id))) throw notFound();
    return json({ deleted: true });
  } catch (e) { return fail(e); }
}
