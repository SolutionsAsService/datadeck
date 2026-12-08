import { pingDatabase } from '@/db/queries';
import { authEnabled } from '@/lib/auth';
import { json } from '@/lib/http';

export const dynamic = 'force-dynamic';

export async function GET() {
  const timestamp = new Date().toISOString();
  try {
    const p = await pingDatabase();
    if (p.schema === 'missing') return json({ status: 'degraded', application: 'DataDeck', database: 'connected', schema: 'missing', message: 'Connected, but the records table does not exist. Run npm run db:migrate.', timestamp }, 503);
    return json({ status: 'ok', application: 'DataDeck', database: 'connected', schema: 'ready', auth: authEnabled() ? 'clerk' : 'off', responseTimeMs: p.ms, timestamp });
  } catch {
    // A failed query is reported as such; no connection detail leaves the server.
    return json({ status: 'degraded', application: 'DataDeck', database: 'disconnected', timestamp }, 503);
  }
}
