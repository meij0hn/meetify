import { NextResponse } from "next/server";
import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { users } from "@/db/schema";

export async function GET() {
  // jangan bocorkan password / role ke daftar dropdown
  const db = getDb();
  const rows = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      department: users.department,
    })
    .from(users)
    .where(eq(users.isActive, true))
    .orderBy(asc(users.name))
    .all();
  return NextResponse.json(rows);
}

/** slug username dari nama, mis. "Budi Santoso" -> "budi-santoso" */
function slugify(name: string): string {
  return (
    name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "pic"
  );
}

/** POST /api/users — buat PIC baru dari nama (untuk input free-text di form) */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { name?: unknown };
  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (!name) {
    return NextResponse.json({ error: "Nama PIC wajib diisi" }, { status: 400 });
  }

  const db = getDb();

  // kalau sudah ada PIC dengan nama yang sama, pakai yang itu (hindari duplikat)
  const existing = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      department: users.department,
    })
    .from(users)
    .where(eq(users.name, name))
    .get();
  if (existing) {
    return NextResponse.json(existing, { status: 200 });
  }

  // username harus unik — tambahkan suffix bila bentrok
  const base = slugify(name);
  let username = base;
  for (let i = 1; ; i++) {
    const taken = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.username, username))
      .get();
    if (!taken) break;
    username = `${base}-${i}`;
  }

  const [created] = await db
    .insert(users)
    .values({ name, username, role: "booker" })
    .returning({
      id: users.id,
      name: users.name,
      email: users.email,
      department: users.department,
    })
    .all();

  return NextResponse.json(created, { status: 201 });
}
