import { getCloudflareContext } from "@opennextjs/cloudflare";

/**
 * Rate limiting memakai binding native Cloudflare (lihat `ratelimits` di
 * wrangler.jsonc). Tidak butuh infra tambahan (Redis/KV) — hitungan dijaga
 * Cloudflare di edge. Sliding window per colo.
 */
export type RateLimiterName = "RATE_LIMIT_API" | "RATE_LIMIT_AUTH";

/**
 * Cek apakah request masih diizinkan untuk `key` tertentu.
 *
 * - Memakai `getCloudflareContext({ async: true })` agar aman dipanggil baik
 *   dari middleware (edge) maupun route handler (node).
 * - Bila binding tak tersedia (mis. `next dev` tanpa simulasi) atau terjadi
 *   error, rate limit dilewati (fail-open) supaya tidak merusak aplikasi.
 */
export async function checkRateLimit(
  name: RateLimiterName,
  key: string,
): Promise<boolean> {
  try {
    const { env } = await getCloudflareContext({ async: true });
    const limiter = env[name] as RateLimit | undefined;
    if (!limiter) return true;
    const { success } = await limiter.limit({ key });
    return success;
  } catch {
    return true;
  }
}

/** Ambil IP klien dari header Cloudflare (fallback bila tidak ada). */
export function clientIp(req: Request): string {
  return (
    req.headers.get("cf-connecting-ip") ??
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown"
  );
}
