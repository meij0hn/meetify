import { NextResponse } from "next/server";
import { and, asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { bookings, rooms, users } from "@/db/schema";
import { bookingSchema } from "@/lib/validators";
import { isOverlap } from "@/lib/time";

/** GET /api/bookings?date=YYYY-MM-DD&roomId=1 */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const date = searchParams.get("date"); // YYYY-MM-DD (lokal)
  const roomId = searchParams.get("roomId");

  const db = getDb();
  const rows = await db
    .select({
      id: bookings.id,
      roomId: bookings.roomId,
      userId: bookings.userId,
      title: bookings.title,
      description: bookings.description,
      startTime: bookings.startTime,
      endTime: bookings.endTime,
      status: bookings.status,
      roomName: rooms.name,
      roomColor: rooms.color,
      userName: users.name,
    })
    .from(bookings)
    .leftJoin(rooms, eq(bookings.roomId, rooms.id))
    .leftJoin(users, eq(bookings.userId, users.id))
    .where(
      roomId ? eq(bookings.roomId, Number(roomId)) : undefined,
    )
    .orderBy(asc(bookings.startTime))
    .all();

  // filter tanggal di sisi server (berdasarkan tanggal lokal)
  const filtered = date
    ? rows.filter((b) => {
        const d = new Date(b.startTime);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
        return key === date;
      })
    : rows;

  return NextResponse.json(filtered.filter((b) => b.status === "confirmed"));
}

/** POST /api/bookings — buat booking baru + cek bentrok */
export async function POST(req: Request) {
  const body = await req.json();
  const parsed = bookingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data tidak valid" },
      { status: 400 },
    );
  }
  const d = parsed.data;
  const db = getDb();

  // cek bentrok di ruangan yang sama (hanya status confirmed)
  const existing = await db
    .select()
    .from(bookings)
    .where(
      and(eq(bookings.roomId, d.roomId), eq(bookings.status, "confirmed")),
    )
    .all();

  const clash = existing.find((b) =>
    isOverlap(d.startTime, d.endTime, b.startTime, b.endTime),
  );
  if (clash) {
    return NextResponse.json(
      {
        error: `Ruangan sudah dipakai untuk "${clash.title}" pada slot waktu tersebut.`,
      },
      { status: 409 },
    );
  }

  const [created] = await db
    .insert(bookings)
    .values({
      roomId: d.roomId,
      userId: d.userId,
      title: d.title,
      description: d.description,
      startTime: d.startTime,
      endTime: d.endTime,
    })
    .returning()
    .all();

  return NextResponse.json(created, { status: 201 });
}
