// Fixed-window limiter, per client address, in process memory. Good enough to slow a casual flood on one instance;
// on serverless each instance has its own counters, so SECURITY.md says to add an edge or Redis limiter for real abuse.
const hits = new Map<string, { n: number; reset: number }>();
export const WRITE_LIMIT = { max: 20, windowMs: 60_000 };

export function clientKey(req: Request): string {
  const f = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  return f || req.headers.get('x-real-ip') || 'local';
}

export function checkRate(key: string, now = Date.now(), { max, windowMs } = WRITE_LIMIT): { ok: boolean; retryAfter: number } {
  const e = hits.get(key);
  if (!e || e.reset <= now) {
    if (hits.size > 5000) for (const [k, v] of hits) if (v.reset <= now) hits.delete(k);
    hits.set(key, { n: 1, reset: now + windowMs });
    return { ok: true, retryAfter: 0 };
  }
  e.n += 1;
  return e.n > max ? { ok: false, retryAfter: Math.ceil((e.reset - now) / 1000) } : { ok: true, retryAfter: 0 };
}
export const resetRate = () => hits.clear();
