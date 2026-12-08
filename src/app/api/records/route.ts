import { createRecord, listRecords } from '@/db/queries';
import { authEnabled, currentUserId, requireWriter } from '@/lib/auth';
import { fail, HttpError, json, readJson } from '@/lib/http';
import { present } from '@/lib/present';
import { checkRate, clientKey } from '@/lib/rate-limit';
import { createRecordSchema, listQuerySchema } from '@/lib/validations';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const sp = Object.fromEntries(new URL(req.url).searchParams);
    const { mine, ...params } = listQuerySchema.parse(sp);
    const userId = await currentUserId();
    if (mine && authEnabled() && !userId) throw new HttpError(401, 'sign_in_required', 'Sign in to see your records.');
    const out = await listRecords({ ...params, ownerId: mine && userId ? userId : undefined });
    return json({ ...out, rows: out.rows.map((r) => present(r, userId)), auth: authEnabled(), signedIn: userId != null });
  } catch (e) { return fail(e); }
}

export async function POST(req: Request) {
  try {
    const userId = await requireWriter();
    const r = checkRate(clientKey(req));
    if (!r.ok) throw new HttpError(429, 'rate_limited', `Too many writes. Try again in ${r.retryAfter}s.`);
    const input = createRecordSchema.parse(await readJson(req));
    return json(present(await createRecord(input, userId), userId), 201);
  } catch (e) { return fail(e); }
}
