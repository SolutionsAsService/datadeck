import { pingDatabase } from '@/db/queries';
import { json } from '@/lib/http';

export const dynamic = 'force-dynamic';

export async function GET() {
  const timestamp = new Date().toISOString();
  try {
    const p = await pingDatabase();
    return json({ status: 'ok', application: 'DataDeck', database: 'connected', responseTimeMs: p.ms, timestamp });
  } catch {
    // A failed query is reported as such; no connection detail leaves the server.
    return json({ status: 'degraded', application: 'DataDeck', database: 'disconnected', timestamp }, 503);
  }
}
