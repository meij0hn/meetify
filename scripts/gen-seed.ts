/**
 * Menghasilkan `drizzle/seed.sql` berisi data awal (ruangan, user, booking).
 *
 * Password di-hash dengan PBKDF2 ber-pepper yang sama seperti runtime, jadi
 * skrip ini WAJIB dijalankan dengan AUTH_SECRET ter-set (lihat package.json:
 * "db:seed:gen" memuat .env.local lewat --env-file).
 *
 * Terapkan hasilnya:
 *   npm run db:seed:local    # ke D1 lokal (preview/dev)
 *   npm run db:seed:remote   # ke D1 produksi
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { hashPassword } from "../src/lib/password";

/** ISO string untuk hari ini jam tertentu (waktu lokal). */
function todayAt(hour: number, minute = 0): string {
  const d = new Date();
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

/** Escape literal string untuk SQLite ('' untuk tanda kutip tunggal). */
function q(value: string): string {
  return `'${value.replace(/'/g, "''")}'`;
}

async function main() {
  const rooms = [
    { id: 1, name: "Ruang Garuda", location: "Lantai 3 — Sayap Timur", capacity: 12, facilities: ["Proyektor", 'TV 55"', "Whiteboard", "VC"], color: "#4f46e5" },
    { id: 2, name: "Ruang Elang", location: "Lantai 3 — Sayap Barat", capacity: 6, facilities: ['TV 43"', "Whiteboard"], color: "#0891b2" },
    { id: 3, name: "Ruang Rajawali", location: "Lantai 5 — Pusat", capacity: 20, facilities: ["Proyektor", "Sound System", "VC", "Podium"], color: "#16a34a" },
    { id: 4, name: "Ruang Merpati", location: "Lantai 2 — Dekat Lobby", capacity: 4, facilities: ['TV 43"'], color: "#d97706" },
  ];

  const usersRaw = [
    { id: 1, name: "Meijohn", username: "tmj", email: "tmj@yopmail.com", department: "Admin IT", password: "123", role: "admin" },
    { id: 2, name: "Admin Grafindo 1", username: "admingrafindo1", email: "asniahramadani@gmail.com", department: "Customer Service", password: "Grafindo@2026!", role: "admin" },
    { id: 3, name: "Admin Grafindo 2", username: "admingrafindo2", email: "admin@gmail.com", department: "Customer Service", password: "Grafindo@2026!", role: "admin" },
    { id: 4, name: "Booker", username: "booker", email: "bookergrafindo@gmail.com", department: "Booker Grafindo", password: "Grafindo@2026!", role: "booker" },
  ];

  const users = await Promise.all(
    usersRaw.map(async (u) => ({ ...u, password: await hashPassword(u.password) })),
  );

  const bookings = [
    { roomId: 1, userId: 1, title: "Sprint Planning Q3", description: "Perencanaan sprint tim produk", startTime: todayAt(9, 0), endTime: todayAt(10, 30) },
    { roomId: 1, userId: 2, title: "Tech Review", description: "", startTime: todayAt(13, 0), endTime: todayAt(14, 0) },
    { roomId: 3, userId: 3, title: "Town Hall Bulanan", description: "All-hands meeting", startTime: todayAt(15, 0), endTime: todayAt(16, 30) },
    { roomId: 2, userId: 4, title: "Interview Kandidat", description: "", startTime: todayAt(11, 0), endTime: todayAt(12, 0) },
  ];

  const lines: string[] = [
    "-- Dihasilkan otomatis oleh scripts/gen-seed.ts — JANGAN diedit manual.",
    "DELETE FROM bookings;",
    "DELETE FROM users;",
    "DELETE FROM rooms;",
    "DELETE FROM sqlite_sequence WHERE name IN ('rooms','users','bookings');",
    "",
  ];

  for (const r of rooms) {
    lines.push(
      `INSERT INTO rooms (id, name, location, capacity, facilities, color, is_active) VALUES (${r.id}, ${q(r.name)}, ${q(r.location)}, ${r.capacity}, ${q(JSON.stringify(r.facilities))}, ${q(r.color)}, 1);`,
    );
  }
  lines.push("");

  for (const u of users) {
    lines.push(
      `INSERT INTO users (id, name, username, email, department, password, role) VALUES (${u.id}, ${q(u.name)}, ${q(u.username)}, ${q(u.email)}, ${q(u.department)}, ${q(u.password)}, ${q(u.role)});`,
    );
  }
  lines.push("");

  for (const b of bookings) {
    lines.push(
      `INSERT INTO bookings (room_id, user_id, title, description, start_time, end_time, status) VALUES (${b.roomId}, ${b.userId}, ${q(b.title)}, ${q(b.description)}, ${q(b.startTime)}, ${q(b.endTime)}, 'confirmed');`,
    );
  }
  lines.push("");

  mkdirSync("drizzle", { recursive: true });
  writeFileSync("drizzle/seed.sql", lines.join("\n"), "utf8");
  console.log(`✅ drizzle/seed.sql dibuat: ${rooms.length} ruangan, ${users.length} user, ${bookings.length} booking.`);
}

main();
