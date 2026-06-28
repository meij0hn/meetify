import type { Config } from "drizzle-kit";

/**
 * Dipakai oleh `drizzle-kit generate` untuk menghasilkan migrasi SQL ke
 * folder ./drizzle. Migrasi diterapkan ke Cloudflare D1 lewat wrangler
 * (lihat skrip db:migrate:* di package.json), bukan langsung dari drizzle-kit.
 */
export default {
  schema: "./src/db/schema.ts",
  out: "./drizzle/migrations",
  dialect: "sqlite",
} satisfies Config;
