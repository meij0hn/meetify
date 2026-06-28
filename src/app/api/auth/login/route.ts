import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import {
  SESSION_COOKIE,
  SESSION_MAX_AGE,
  signSession,
} from "@/lib/session";
import { hashPassword, verifyPassword } from "@/lib/password";
import { checkRateLimit, clientIp } from "@/lib/rate-limit";

/** POST /api/auth/login — { username, password } */
export async function POST(req: Request) {
  // Anti brute-force: batasi percobaan login per IP.
  const allowed = await checkRateLimit("RATE_LIMIT_AUTH", `login:${clientIp(req)}`);
  if (!allowed) {
    return NextResponse.json(
      { error: "Terlalu banyak percobaan login. Coba lagi nanti." },
      { status: 429 },
    );
  }

  const { username, password } = (await req
    .json()
    .catch(() => ({}))) as { username?: string; password?: string };
  if (!username || !password) {
    return NextResponse.json(
      { error: "Username dan password wajib diisi." },
      { status: 400 },
    );
  }

  const db = getDb();
  const user = await db
    .select()
    .from(users)
    .where(eq(users.username, String(username).trim().toLowerCase()))
    .get();

  const check = user
    ? await verifyPassword(String(password), user.password)
    : { ok: false, needsRehash: false };

  if (!user || !check.ok) {
    return NextResponse.json(
      { error: "Username atau password salah." },
      { status: 401 },
    );
  }

  // auto-upgrade: hash lama (plaintext / tanpa pepper) di-rehash ke format terbaru
  if (check.needsRehash) {
    await db
      .update(users)
      .set({ password: await hashPassword(String(password)) })
      .where(eq(users.id, user.id))
      .run();
  }

  const token = await signSession({
    uid: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  });

  const res = NextResponse.json({ ok: true, role: user.role });
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
  return res;
}