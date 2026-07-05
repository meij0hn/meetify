import { NextResponse } from "next/server";
import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { bookings, rooms, users } from "@/db/schema";
import { durationMinutes } from "@/lib/time";
import type { BookingDTO } from "@/lib/types";

/** Kunci tanggal lokal "YYYY-MM-DD" dari ISO string. */
function dateKey(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
}

/**
 * GET /api/reports/bookings?from=YYYY-MM-DD&to=YYYY-MM-DD&roomId=1&status=confirmed
 * Mengembalikan seluruh booking (semua status) dalam rentang tanggal + ringkasan.
 * Khusus admin (lihat middleware.ts).
 */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const from = searchParams.get("from"); // YYYY-MM-DD (lokal), inklusif
  const to = searchParams.get("to"); // YYYY-MM-DD (lokal), inklusif
  const roomId = searchParams.get("roomId");
  const status = searchParams.get("status"); // confirmed | cancelled | all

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
      cancelReason: bookings.cancelReason,
      cancelledAt: bookings.cancelledAt,
      roomName: rooms.name,
      roomColor: rooms.color,
      userName: users.name,
    })
    .from(bookings)
    .leftJoin(rooms, eq(bookings.roomId, rooms.id))
    .leftJoin(users, eq(bookings.userId, users.id))
    .orderBy(asc(bookings.startTime))
    .all();

  const filtered: BookingDTO[] = rows.filter((b) => {
    if (roomId && b.roomId !== Number(roomId)) return false;
    if (status && status !== "all" && b.status !== status) return false;
    const key = dateKey(b.startTime);
    if (from && key < from) return false;
    if (to && key > to) return false;
    return true;
  });

  const summary = {
    total: filtered.length,
    confirmed: filtered.filter((b) => b.status === "confirmed").length,
    cancelled: filtered.filter((b) => b.status === "cancelled").length,
    totalMinutes: filtered
      .filter((b) => b.status === "confirmed")
      .reduce((acc, b) => acc + durationMinutes(b.startTime, b.endTime), 0),
  };

  return NextResponse.json({ summary, rows: filtered });
}
