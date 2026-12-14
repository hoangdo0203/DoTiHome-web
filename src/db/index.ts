import { PGlite } from "@electric-sql/pglite";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { drizzle as drizzlePg, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { mkdirSync } from "node:fs";
import { Pool } from "pg";
import * as schema from "./schema";

export type DB = NodePgDatabase<typeof schema>;

/**
 * Có DATABASE_URL (Neon/Postgres trên Vercel) -> dùng node-postgres.
 * Không có -> dùng PGlite (Postgres nhúng) lưu ở ./.data/pglite để chạy thử trên máy.
 */
function createDb(): DB {
  const url = process.env.DATABASE_URL;
  if (url) {
    const pool = new Pool({
      connectionString: url,
      max: 5,
      ssl: url.includes("localhost") ? undefined : { rejectUnauthorized: false },
    });
    return drizzlePg(pool, { schema });
  }
  if (process.env.VERCEL) {
    throw new Error("Thiếu DATABASE_URL. Hãy kết nối Neon Postgres trong mục Storage của Vercel.");
  }
  const dir = process.env.PGLITE_DIR ?? "./.data/pglite";
  mkdirSync(dir, { recursive: true });
  const client = new PGlite(dir);
  return drizzlePglite(client, { schema }) as unknown as DB;
}

const globalForDb = globalThis as unknown as { __dotihomeDb?: DB };

export const db: DB = globalForDb.__dotihomeDb ?? createDb();
globalForDb.__dotihomeDb = db;

export { schema };
