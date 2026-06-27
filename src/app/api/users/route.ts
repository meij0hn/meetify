import { NextResponse } from "next/server";
import { asc } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";

export async function GET() {
  // jangan bocorkan password / role ke daftar dropdown
  const rows = db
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
