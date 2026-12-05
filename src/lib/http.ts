import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { DbConfigError } from '@/db';
import { LIMITS } from './constants';

export const json = (data: unknown, status = 200) => NextResponse.json(data, { status, headers: { 'Cache-Control': 'no-store' } });

/** Map any thrown error to a safe response. Internals (messages, stack, connection details) are never returned. */
export function fail(err: unknown) {
  if (err instanceof ZodError) {
    return json({ error: 'validation', message: 'The submitted data is not valid.', issues: err.issues.map((i) => ({ path: i.path.join('.'), message: i.message })) }, 400);
  }
  if (err instanceof HttpError) return json({ error: err.code, message: err.message }, err.status);
  if (err instanceof DbConfigError) return json({ error: 'database_unavailable', message: 'The database is not configured.' }, 503);
  const code = (err as { code?: string })?.code;
  if (code === '22P02') return json({ error: 'bad_request', message: 'Invalid identifier.' }, 400);
  console.error('request failed', code ?? (err as Error)?.name);
  return json({ error: 'database_unavailable', message: 'The database could not complete the request. Try again shortly.' }, 503);
}

export class HttpError extends Error {
  constructor(public status: number, public code: string, message: string) { super(message); }
}

/** Read a JSON body with a hard size limit. Rejects before parsing when too large. */
export async function readJson(req: Request): Promise<unknown> {
  const declared = Number(req.headers.get('content-length') ?? 0);
  if (declared > LIMITS.bodyBytes) throw new HttpError(413, 'payload_too_large', 'The request body is too large.');
  const text = await req.text();
  if (new TextEncoder().encode(text).length > LIMITS.bodyBytes) throw new HttpError(413, 'payload_too_large', 'The request body is too large.');
  try { return JSON.parse(text); } catch { throw new HttpError(400, 'bad_json', 'The request body is not valid JSON.'); }
}
