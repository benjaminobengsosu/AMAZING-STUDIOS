import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const globalForDb = globalThis as typeof globalThis & {
  __amazingStudiosPool?: Pool;
};

/**
 * Builds the connection pool on first use instead of at import time.
 *
 * `next build` collects page data by importing every route module. Throwing
 * here while `DATABASE_URL` was unavailable would fail the entire build even
 * though the variable is present at runtime. Deferring means a genuinely
 * missing variable surfaces as a clear error when a query runs, not as a
 * mysterious build failure.
 */
function resolvePool(): Pool | null {
  const cached = globalForDb.__amazingStudiosPool;
  if (cached) {
    return cached;
  }

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    return null;
  }

  const pool = new Pool({
    connectionString,
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
  });

  globalForDb.__amazingStudiosPool = pool;
  return pool;
}

function missingDatabase(): never {
  throw new Error(
    "DATABASE_URL is required to query the database. Set it in your environment and redeploy.",
  );
}

/**
 * Behaves like a Pool, but only touches the real one when a method is
 * actually called, so `drizzle(...)` can be created during import.
 */
const lazyPool = new Proxy({} as Pool, {
  get(_target, property) {
    const pool = resolvePool();
    if (!pool) {
      return missingDatabase;
    }
    const value = (pool as unknown as Record<PropertyKey, unknown>)[property];
    return typeof value === "function" ? value.bind(pool) : value;
  },
  has(_target, property) {
    const pool = resolvePool();
    return pool ? property in pool : true;
  },
});

export const db = drizzle(lazyPool);
