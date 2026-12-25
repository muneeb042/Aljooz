import { Pool } from 'pg';

/** One statement at a time, the same whether or not a transaction is open. */
export interface Queryable {
  query<T>(sql: string, params?: unknown[]): Promise<T[]>;
}

export interface Db extends Queryable {
  /** Runs `work` in one transaction. Anything it throws undoes all of it. */
  tx<T>(work: (q: Queryable) => Promise<T>): Promise<T>;
}

export function createDb(connectionString: string): Db {
  const pool = new Pool({
    connectionString,
    // Each server instance keeps its own few; the host's pooler shares the rest.
    max: 5,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 10_000,
  });
  // Without a listener, an idle connection dropped by the host ends the process.
  pool.on('error', (error) => console.error('[db] idle connection failed', error.message));

  return {
    async query<T>(sql: string, params?: unknown[]) {
      return (await pool.query(sql, params)).rows as T[];
    },
    async tx(work) {
      const client = await pool.connect();
      let broken: Error | undefined;
      try {
        await client.query('begin');
        const result = await work({
          async query<T>(sql: string, params?: unknown[]) {
            return (await client.query(sql, params)).rows as T[];
          },
        });
        await client.query('commit');
        return result;
      } catch (error) {
        await client.query('rollback').catch((reason: Error) => {
          broken = reason;
        });
        throw error;
      } finally {
        client.release(broken);
      }
    },
  };
}

let current: { url: string; db: Db } | null = null;
let override: Db | null = null;

/** The order database, or null where none is configured. */
export function getDb(): Db | null {
  if (override) return override;
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  if (current?.url !== url) current = { url, db: createDb(url) };
  return current.db;
}

/** Test helper: use this database instead, or null to go back. */
export function overrideDb(db: Db | null): void {
  override = db;
}
