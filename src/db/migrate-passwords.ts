/**
 * Migrasi sekali-jalan: hash semua password user yang masih plaintext.
 * Aman dijalankan berulang — baris yang sudah ter-hash dilewati.
 *
 *   npx tsx src/db/migrate-passwords.ts
 */
import { eq } from "drizzle-orm";
import { db } from "./index";
import { users } from "./schema";
import { hashPassword, isHashed } from "../lib/password";

function migrate() {
  const rows = db.select().from(users).all();
  let migrated = 0;

  for (const u of rows) {
    if (isHashed(u.password)) continue;
    db.update(users)
      .set({ password: hashPassword(u.password) })
      .where(eq(users.id, u.id))
      .run();
    migrated++;
  }

  console.log(
    `✅ Migrasi password selesai: ${migrated} di-hash, ${rows.length - migrated} sudah aman.`,
  );
}

migrate();
