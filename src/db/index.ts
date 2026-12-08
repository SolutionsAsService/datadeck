import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema';

// Server-side only. DATABASE_URL never reaches the browser: nothing in src/components imports this file.
const g = globalThis as unknown as { __pool?: Pool };

export function getPool(): Pool {
  const url = process.env.DATABASE_URL;
  if (!url) throw new DbConfigError();
  if (!g.__pool) {
    g.__pool = new Pool({
      connectionString: url,
      max: Number(process.env.DATABASE_POOL_MAX) || 5,
      connectionTimeoutMillis: 4000,
      idleTimeoutMillis: 10000,
      statement_timeout: 8000,
      ssl: process.env.DATABASE_SSL === 'require' ? { rejectUnauthorized: true } : undefined,
    });
    g.__pool.on('error', () => { /* an idle client failed; the next query reconnects */ });
  }
  return g.__pool;
}

export class DbConfigError extends Error { constructor() { super('DATABASE_URL is not set'); } }

export const db = () => drizzle(getPool(), { schema });
export { schema };
