import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/session";
import { checkRateLimit, clientIp } from "@/lib/rate-limit";

// Catatan: dipakai konvensi `middleware.ts` (Edge runtime), bukan `proxy.ts`.
// Di Next 16 `proxy.ts` selalu berjalan di Node.js runtime, sedangkan
// Cloudflare Workers (via @opennextjs/cloudflare) hanya mendukung middleware
// Edge. File ini wajib memakai API yang Edge-safe (Web Crypto di session.ts).

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isApi = pathname.startsWith("/api");

  // Halaman share publik: dapat diakses tanpa login (akses dijaga oleh token
  // bertanda-tangan di halaman itu sendiri). Catatan: POST /api/share tetap
  // terproteksi karena hanya path `/share/...` yang di-whitelist di sini.
  if (pathname.startsWith("/share/")) {
    return NextResponse.next();
  }

  // Rate limit semua endpoint /api (per IP) sebelum proses lebih lanjut.
  // Catatan: /api/auth dikecualikan dari matcher di bawah & punya limiter
  // sendiri yang lebih ketat di route handler-nya.
  if (isApi) {
    const allowed = await checkRateLimit("RATE_LIMIT_API", `api:${clientIp(req)}`);
    if (!allowed) {
      return NextResponse.json(
        { error: "Terlalu banyak request. Coba lagi sebentar." },
        { status: 429 },
      );
    }
  }

  const session = await verifySession(req.cookies.get(SESSION_COOKIE)?.value);

  // Halaman login: pengguna yang sudah masuk diarahkan ke dashboard
  if (pathname === "/login") {
    return session
      ? NextResponse.redirect(new URL("/", req.url))
      : NextResponse.next();
  }

  // Belum login → blokir
  if (!session) {
    return isApi
      ? NextResponse.json({ error: "Unauthorized" }, { status: 401 })
      : NextResponse.redirect(new URL("/login", req.url));
  }

  // Zona khusus admin:
  //  - halaman manajemen ruangan (/rooms)
  //  - halaman & API laporan (/reports, /api/reports)
  //  - perubahan data ruangan (POST/PUT/DELETE /api/rooms); GET tetap boleh
  //    karena booker butuh daftar ruangan untuk membuat booking.
  const adminPage =
    pathname === "/rooms" ||
    pathname.startsWith("/rooms/") ||
    pathname === "/reports" ||
    pathname.startsWith("/reports/");
  const adminApi =
    (pathname.startsWith("/api/rooms") && req.method !== "GET") ||
    pathname.startsWith("/api/reports");

  if ((adminPage || adminApi) && session.role !== "admin") {
    return isApi
      ? NextResponse.json({ error: "Forbidden" }, { status: 403 })
      : NextResponse.redirect(new URL("/", req.url));
  }

  return NextResponse.next();
}

export const config = {
  // jalankan di semua rute kecuali aset statis & endpoint auth
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.svg$|api/auth).*)"],
};
