import { defineConfig } from "drizzle-kit";
import { config as loadEnv } from "dotenv";

// drizzle-kit runs outside Next.js, so nothing has loaded .env.local for us.
// Same precedence Next uses: .env.local wins, .env fills the gaps.
loadEnv({ path: ".env.local", quiet: true });
loadEnv({ path: ".env", quiet: true });

/**
 * Migrations need a *session-mode* connection: they run DDL inside
 * transactions, which Supabase's transaction pooler (port 6543) can't carry.
 * So MIGRATION_DATABASE_URL takes precedence when it's set, and DATABASE_URL
 * is the fallback for plain setups where one string does both jobs.
 */
/** A var present but blank (`MIGRATION_DATABASE_URL=`) counts as unset. */
const read = (name: string): string | undefined => {
  const value = process.env[name]?.trim();
  return value ? value : undefined;
};

const url = read("MIGRATION_DATABASE_URL") ?? read("DATABASE_URL");

if (!url) {
  throw new Error(
    [
      "No database URL found.",
      "",
      "Set DATABASE_URL in .env.local (copy it from .env.example).",
      "On Supabase, also set MIGRATION_DATABASE_URL to the SESSION pooler",
      "string (port 5432) — migrations cannot run through the transaction",
      "pooler on port 6543.",
    ].join("\n"),
  );
}

export default defineConfig({
  schema: "./src/lib/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: { url },
  strict: true,
  verbose: true,
});
