/**
 * Pengambilan data timeline harian (ruangan + booking confirmed) untuk satu
 * tanggal lokal. Dipakai bersama oleh halaman publik share dan bisa dipakai
 * ulang di tempat lain yang butuh data yang sama.
 */

import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { bookings, rooms, users } from "@/db/schema";
import type { BookingDTO, RoomDTO } from "@/lib/types";

/** Ambil seluruh ruangan + booking confirmed pada `date` (YYYY-MM-DD lokal). */
export async function getDayTimeline(
  date: string,
): Promise<{ rooms: RoomDTO[]; bookings: BookingDTO[] }> {
  const db = getDb();

  const roomRows = await db.select().from(rooms).orderBy(asc(rooms.name)).all();
  const roomList: RoomDTO[] = roomRows.map((r) => ({
    ...r,
    facilities: JSON.parse(r.facilities) as string[],
  }));

  const bookingRows = await db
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

  const bookingList = bookingRows.filter((b) => {
    if (b.status !== "confirmed") return false;
    const d = new Date(b.startTime);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    return key === date;
  });

  return { rooms: roomList, bookings: bookingList };
}
