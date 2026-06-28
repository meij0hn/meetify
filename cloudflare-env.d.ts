/// <reference types="@cloudflare/workers-types" />

/**
 * Binding & variabel environment Cloudflare yang tersedia lewat
 * `getCloudflareContext().env`. Regenerasi otomatis dengan:
 *   npm run cf-typegen
 */
interface CloudflareEnv {
  ASSETS: Fetcher;
  DB: D1Database;
  AUTH_SECRET: string;
}
