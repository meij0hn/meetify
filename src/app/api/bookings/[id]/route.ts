import { NextResponse } from "next/server";
import { and, eq, ne } from "drizzle-orm";
import { getDb } from "@/db";
import { bookings } from "@/db/schema";
import { bookingSchema } from "@/lib/validators";
import { isOverlap } from "@/lib/time";

type Params = { params: Promise<{ id: string }> };

/** PUT — edit booking (cek bentrok, kecuali dirinya sendiri) */
export async function PUT(req: Request, { params }: Params) {
  const { id } = await params;
  const bookingId = Number(id);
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

  const others = await db
    .select()
    .from(bookings)
    .where(
      and(
        eq(bookings.roomId, d.roomId),
        eq(bookings.status, "confirmed"),
        ne(bookings.id, bookingId),
      ),
    )
    .all();

  const clash = others.find((b) =>
    isOverlap(d.startTime, d.endTime, b.startTime, b.endTime),
  );
  if (clash) {
    return NextResponse.json(
      { error: `Bentrok dengan "${clash.title}".` },
      { status: 409 },
    );
  }

  const [updated] = await db
    .update(bookings)
    .set({
      roomId: d.roomId,
      userId: d.userId,
      title: d.title,
      description: d.description,
      startTime: d.startTime,
      endTime: d.endTime,
    })
    .where(eq(bookings.id, bookingId))
    .returning()
    .all();

  if (!updated) {
    return NextResponse.json({ error: "Booking tidak ditemukan" }, { status: 404 });
  }
  return NextResponse.json(updated);
}

/** DELETE — hapus / cancel booking */
export async function DELETE(_req: Request, { params }: Params) {
  const { id } = await params;
  const db = getDb();
  await db.delete(bookings).where(eq(bookings.id, Number(id))).run();
  return NextResponse.json({ ok: true });
}
