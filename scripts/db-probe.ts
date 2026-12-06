// Test any DATABASE_URL (Neon, DevHub managed Postgres, local) without starting the app:
//   DATABASE_URL=... npm run db:probe
// Runs a round trip, reports the server version, then writes, reads and deletes one row in `records`.
import { createRecord, deleteRecord, getRecord, pingDatabase } from '../src/db/queries';
import { getPool } from '../src/db';

async function main() {
  const p = await pingDatabase();
  console.log(`connected: PostgreSQL ${p.version}, ${p.ms} ms`);
  const r = await createRecord({ name: 'db-probe', category: 'Testing', description: 'written by scripts/db-probe.ts', metadata: { probe: true } });
  const back = await getRecord(r.id);
  console.log(`write+read: ${back?.id === r.id ? 'ok' : 'MISMATCH'}`);
  console.log(`delete: ${(await deleteRecord(r.id)) ? 'ok' : 'FAILED'}`);
  await getPool().end();
}
main().catch((e) => { console.error('probe failed:', (e as { code?: string }).code ?? (e as Error).name); process.exit(1); });
