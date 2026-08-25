import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error(
    "DATABASE_URL is not set. Copy .env.example to .env.local and point it at a Postgres database.",
  );
}

/**
 * Hosted Postgres (Supabase, Neon, Vercel) requires TLS; a local container
 * usually has none. Rather than make people remember `?sslmode=require`, infer
 * it from the host — while still letting an explicit sslmode in the URL win.
 */
function sslSetting(url: string): "require" | false {
  let host: string;
  try {
    host = new URL(url).hostname;
  } catch {
    return false;
  }
  if (/[?&]sslmode=/.test(url)) return false; // postgres.js reads it from the URL
  const isLocal =
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "::1" ||
    host.endsWith(".local");
  return isLocal ? false : "require";
}

/**
 * Reuse the client across hot reloads in dev, and keep the pool small —
 * serverless platforms open one connection per lambda instance, and Supabase's
 * free tier has a modest connection ceiling.
 */
const globalForDb = globalThis as unknown as {
  __ieltsSql?: ReturnType<typeof postgres>;
};

const sql =
  globalForDb.__ieltsSql ??
  postgres(connectionString, {
    max: process.env.NODE_ENV === "production" ? 1 : 5,
    // Must stay false: Supabase's transaction pooler (port 6543) and other
    // PgBouncer-style poolers don't support prepared statements.
    prepare: false,
    ssl: sslSetting(connectionString),
  });

if (process.env.NODE_ENV !== "production") globalForDb.__ieltsSql = sql;

export const db = drizzle(sql, { schema });
export { schema };
