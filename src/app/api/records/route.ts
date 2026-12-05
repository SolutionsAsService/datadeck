import { createRecord, listRecords } from '@/db/queries';
import { fail, HttpError, json, readJson } from '@/lib/http';
import { checkRate, clientKey } from '@/lib/rate-limit';
import { createRecordSchema, listQuerySchema } from '@/lib/validations';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const sp = Object.fromEntries(new URL(req.url).searchParams);
    return json(await listRecords(listQuerySchema.parse(sp)));
  } catch (e) { return fail(e); }
}

export async function POST(req: Request) {
  try {
    const r = checkRate(clientKey(req));
    if (!r.ok) throw new HttpError(429, 'rate_limited', `Too many writes. Try again in ${r.retryAfter}s.`);
    const input = createRecordSchema.parse(await readJson(req));
    return json(await createRecord(input), 201);
  } catch (e) { return fail(e); }
}
