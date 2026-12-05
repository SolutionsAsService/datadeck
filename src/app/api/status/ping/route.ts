import { pingDatabase } from '@/db/queries';
import { json } from '@/lib/http';

export const dynamic = 'force-dynamic';

// Manual connection test used by the System Status page. Runs a real query and reports its timing and server version.
export async function POST() {
  try {
    const p = await pingDatabase();
    return json({ database: 'connected', responseTimeMs: p.ms, version: p.version, serverTime: p.serverTime });
  } catch {
    return json({ database: 'disconnected' }, 503);
  }
}
