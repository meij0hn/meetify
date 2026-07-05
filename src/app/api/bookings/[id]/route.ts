import { NextResponse } from "next/server";
import { and, eq, ne } from "drizzle-orm";
import { getDb } from "@/db";
import { bookings } from "@/db/schema";
import { bookingSchema, cancelBookingSchema } from "@/lib/validators";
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

/** DELETE — batalkan booking (soft cancel: status → cancelled, simpan alasan) */
export async function DELETE(req: Request, { params }: Params) {
  const { id } = await params;
  const db = getDb();

  // body opsional; jika kosong / bukan JSON, alasan default ""
  const body = await req.json().catch(() => ({}));
  const parsed = cancelBookingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data tidak valid" },
      { status: 400 },
    );
  }

  const [existing] = await db
    .select()
    .from(bookings)
    .where(eq(bookings.id, Number(id)))
    .all();

  if (!existing) {
    return NextResponse.json({ error: "Booking tidak ditemukan" }, { status: 404 });
  }

  // booking yang jadwalnya sudah lewat tidak boleh dibatalkan
  if (new Date(existing.endTime).getTime() < Date.now()) {
    return NextResponse.json(
      { error: "Booking yang sudah lewat tidak bisa dibatalkan." },
      { status: 409 },
    );
  }

  const [cancelled] = await db
    .update(bookings)
    .set({
      status: "cancelled",
      cancelReason: parsed.data.reason,
      cancelledAt: new Date().toISOString(),
    })
    .where(eq(bookings.id, Number(id)))
    .returning()
    .all();

  if (!cancelled) {
    return NextResponse.json({ error: "Booking tidak ditemukan" }, { status: 404 });
  }
  return NextResponse.json(cancelled);
}
