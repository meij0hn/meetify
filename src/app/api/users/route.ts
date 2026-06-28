import { NextResponse } from "next/server";
import { asc } from "drizzle-orm";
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
    .orderBy(asc(users.name))
    .all();
  return NextResponse.json(rows);
}
