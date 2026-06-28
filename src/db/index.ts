import { drizzle } from "drizzle-orm/d1";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import * as schema from "./schema";

/**
 * Koneksi database ke Cloudflare D1.
 *
 * Binding `DB` di-set di wrangler.jsonc dan baru tersedia saat request
 * berjalan (runtime Worker), jadi tidak bisa berupa singleton level-modul
 * seperti versi better-sqlite3. Panggil `getDb()` di dalam tiap handler /
 * server component untuk mendapatkan instance Drizzle yang ter-bind.
 */
export function getDb() {
  const { env } = getCloudflareContext();
  return drizzle(env.DB, { schema });
}

export { schema };
