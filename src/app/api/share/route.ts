import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { SHARE_MAX_AGE_MS, signShareToken } from "@/lib/share";
import { toDateKey } from "@/lib/time";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * POST /api/share — buat link share publik untuk timeline pada tanggal tertentu.
 * Body opsional `{ date: "YYYY-MM-DD" }`; jika tidak valid/absen, memakai hari
 * ini. Terproteksi oleh middleware (wajib login). Mengembalikan token + path
 * relatif `/share/<token>` yang berlaku 1 hari.
 */
export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const requested =
    body && typeof body === "object" ? (body as { date?: unknown }).date : null;
  const date =
    typeof requested === "string" && DATE_RE.test(requested)
      ? requested
      : toDateKey(new Date());

  const token = await signShareToken({
    date,
    exp: Date.now() + SHARE_MAX_AGE_MS,
  });

  return NextResponse.json({ token, url: `/share/${token}` }, { status: 201 });
}
