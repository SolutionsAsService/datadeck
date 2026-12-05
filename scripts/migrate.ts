// Explicit migration step: `npm run db:migrate`. The app never changes the schema at startup.
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { db, getPool } from '../src/db';

async function main() {
  await migrate(db(), { migrationsFolder: './drizzle/migrations' });
  console.log('migrations applied');
  await getPool().end();
}
main().catch((e) => { console.error('migration failed:', e instanceof Error ? e.message : e); process.exit(1); });
