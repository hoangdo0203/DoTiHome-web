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

function getDb(): DB {
  globalForDb.__dotihomeDb ??= createDb();
  return globalForDb.__dotihomeDb;
}

/**
 * Chỉ mở database khi có truy vấn đầu tiên. Nhờ vậy `next build` không mở PGlite
 * (PGlite chỉ cho một tiến trình dùng một thư mục dữ liệu tại một thời điểm).
 */
export const db = new Proxy({} as DB, {
  get(_target, prop) {
    const real = getDb();
    const value = Reflect.get(real, prop, real);
    return typeof value === "function" ? value.bind(real) : value;
  },
});

export { schema };
