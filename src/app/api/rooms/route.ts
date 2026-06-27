import { NextResponse } from "next/server";
import { asc } from "drizzle-orm";
import { db } from "@/db";
import { rooms } from "@/db/schema";
import { roomSchema } from "@/lib/validators";

export async function GET() {
  const rows = db.select().from(rooms).orderBy(asc(rooms.name)).all();
  const data = rows.map((r) => ({
    ...r,
    facilities: JSON.parse(r.facilities) as string[],
  }));
  return NextResponse.json(data);
}

export async function POST(req: Request) {
  const body = await req.json();
  const parsed = roomSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data tidak valid" },
      { status: 400 },
    );
  }
  const d = parsed.data;
  const [created] = db
    .insert(rooms)
    .values({
      name: d.name,
      location: d.location,
      capacity: d.capacity,
      facilities: JSON.stringify(d.facilities),
      color: d.color,
      isActive: d.isActive,
    })
    .returning()
    .all();
  return NextResponse.json(created, { status: 201 });
}
