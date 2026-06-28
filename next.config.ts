import type { NextConfig } from "next";
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";

// Versi aplikasi dihitung otomatis saat build (Git build-number).
// Format: <major>.<minor>.<jumlah-commit>  + short SHA untuk telusur.
// Naik sendiri tiap ada commit baru, tanpa langkah manual & tanpa butuh
// working tree bersih. Di-inject ke bundle lewat nextConfig.env.
function appVersion(): { version: string; sha: string } {
  const pkg = JSON.parse(
    readFileSync(`${process.cwd()}/package.json`, "utf8"),
  ) as { version: string };
  const [major, minor] = pkg.version.split(".");
  try {
    const build = execSync("git rev-list --count HEAD").toString().trim();
    const sha = execSync("git rev-parse --short HEAD").toString().trim();
    return { version: `${major}.${minor}.${build}`, sha };
  } catch {
    // git tidak tersedia (mis. build di CI tanpa .git) → fallback ke versi pkg
    return { version: pkg.version, sha: "dev" };
  }
}

const { version: APP_VERSION, sha: APP_SHA } = appVersion();

// Content-Security-Policy.
// Catatan: dipakai header statis (tanpa nonce) karena Opsi A. Next.js
// menyuntik inline script untuk hydration & memakai inline style, sehingga
// script-src/style-src butuh 'unsafe-inline'. 'unsafe-eval' hanya diperlukan
// React fast-refresh saat `next dev`. Proteksi clickjacking penuh lewat
// frame-ancestors 'none'. Untuk CSP script yang ketat (tanpa unsafe-inline)
// perlu nonce via middleware — bisa diupgrade kemudian.
const isDev = process.env.NODE_ENV === "development";
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

const securityHeaders = [
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
  },
  { key: "Content-Security-Policy", value: csp },
];

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_APP_VERSION: APP_VERSION,
    NEXT_PUBLIC_APP_SHA: APP_SHA,
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;

// Mengaktifkan akses binding Cloudflare (D1, dll.) saat menjalankan `next dev`.
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
initOpenNextCloudflareForDev();
