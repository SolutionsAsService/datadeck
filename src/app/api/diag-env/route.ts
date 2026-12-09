// TEMPORARY: names only, never values. Removed once the DevHub variable names are confirmed.
export const dynamic = 'force-dynamic';
export function GET() {
  const names = Object.keys(process.env).filter((k) => /clerk|database|postgres|^pg|db_|supabase|neon/i.test(k)).sort();
  return Response.json({ count: Object.keys(process.env).length, matching: names });
}
