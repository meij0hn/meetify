import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { SHARE_MAX_AGE_MS, signShareToken } from "@/lib/share";
import { toDateKey } from "@/lib/time";

/**
 * POST /api/share — buat link share publik untuk timeline hari ini.
 * Terproteksi oleh middleware (wajib login). Mengembalikan token + path
 * relatif `/share/<token>` yang berlaku 1 hari.
 */
export async function POST() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const date = toDateKey(new Date());
  const token = await signShareToken({
    date,
    exp: Date.now() + SHARE_MAX_AGE_MS,
  });

  return NextResponse.json({ token, url: `/share/${token}` }, { status: 201 });
}
