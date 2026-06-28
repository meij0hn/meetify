import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { rooms } from "@/db/schema";
import { roomSchema } from "@/lib/validators";

type Params = { params: Promise<{ id: string }> };

export async function PUT(req: Request, { params }: Params) {
  const { id } = await params;
  const roomId = Number(id);
  const body = await req.json();
  const parsed = roomSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data tidak valid" },
      { status: 400 },
    );
  }
  const d = parsed.data;
  const db = getDb();
  const [updated] = await db
    .update(rooms)
    .set({
      name: d.name,
      location: d.location,
      capacity: d.capacity,
      facilities: JSON.stringify(d.facilities),
      color: d.color,
      isActive: d.isActive,
    })
    .where(eq(rooms.id, roomId))
    .returning()
    .all();

  if (!updated) {
    return NextResponse.json({ error: "Ruangan tidak ditemukan" }, { status: 404 });
  }
  return NextResponse.json(updated);
}

export async function DELETE(_req: Request, { params }: Params) {
  const { id } = await params;
  const db = getDb();
  await db.delete(rooms).where(eq(rooms.id, Number(id))).run();
  return NextResponse.json({ ok: true });
}
