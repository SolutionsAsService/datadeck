// Runs once when the server starts, before any request. Clerk's SDK reads CLERK_SECRET_KEY and CLERK_PUBLISHABLE_KEY,
// so the shorter names some hosts' env screens use (CLERK_SECRET, CLERK_PUBLISH) are copied onto them here.
export function register() {
  const e = process.env;
  const first = (...n: string[]) => n.map((k) => e[k]?.trim()).find(Boolean) || '';
  const secret = first('CLERK_SECRET_KEY', 'CLERK_SECRET');
  const pub = first('CLERK_PUBLISHABLE_KEY', 'NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY', 'CLERK_PUBLISHABLE', 'CLERK_PUBLISH');
  if (secret) e.CLERK_SECRET_KEY = secret;
  if (pub) { e.CLERK_PUBLISHABLE_KEY = pub; e.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY = pub; }
}
