import { NextResponse } from "next/server";
import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { bookings, rooms } from "@/db/schema";
import { durationMinutes } from "@/lib/time";
import type { RoomReportRow } from "@/lib/types";

/** Kunci tanggal lokal "YYYY-MM-DD" dari ISO string. */
function dateKey(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
}

/**
 * GET /api/reports/rooms?from=YYYY-MM-DD&to=YYYY-MM-DD
 * Mengembalikan agregat pemakaian per ruangan dalam rentang tanggal.
 * Semua ruangan ditampilkan walau tanpa booking. Khusus admin (lihat middleware.ts).
 */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const from = searchParams.get("from"); // YYYY-MM-DD (lokal), inklusif
  const to = searchParams.get("to"); // YYYY-MM-DD (lokal), inklusif

  const db = getDb();
  const roomRows = await db.select().from(rooms).orderBy(asc(rooms.name)).all();
  const bookingRows = await db
    .select({
      roomId: bookings.roomId,
      startTime: bookings.startTime,
      endTime: bookings.endTime,
      status: bookings.status,
    })
    .from(bookings)
    .leftJoin(rooms, eq(bookings.roomId, rooms.id))
    .all();

  const inRange = bookingRows.filter((b) => {
    const key = dateKey(b.startTime);
    if (from && key < from) return false;
    if (to && key > to) return false;
    return true;
  });

  const report: RoomReportRow[] = roomRows.map((room) => {
    const forRoom = inRange.filter((b) => b.roomId === room.id);
    const confirmed = forRoom.filter((b) => b.status === "confirmed");
    return {
      roomId: room.id,
      roomName: room.name,
      roomColor: room.color,
      bookingCount: forRoom.length,
      confirmedCount: confirmed.length,
      cancelledCount: forRoom.filter((b) => b.status === "cancelled").length,
      totalMinutes: confirmed.reduce(
        (acc, b) => acc + durationMinutes(b.startTime, b.endTime),
        0,
      ),
    };
  });

  return NextResponse.json(report);
}
