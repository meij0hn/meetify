import { db } from "./index";
import { bookings, rooms, users } from "./schema";
import { hashPassword } from "../lib/password";

/** Buat ISO string untuk hari ini jam tertentu (waktu lokal) */
function todayAt(hour: number, minute = 0): string {
  const d = new Date();
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

async function seed() {
  console.log("🌱 Seeding database...");

  // Bersihkan (urut: bookings dulu karena FK)
  db.delete(bookings).run();
  db.delete(rooms).run();
  db.delete(users).run();

  const insertedRooms = db
    .insert(rooms)
    .values([
      {
        name: "Ruang Garuda",
        location: "Lantai 3 — Sayap Timur",
        capacity: 12,
        facilities: JSON.stringify(["Proyektor", "TV 55\"", "Whiteboard", "VC"]),
        color: "#4f46e5",
      },
      {
        name: "Ruang Elang",
        location: "Lantai 3 — Sayap Barat",
        capacity: 6,
        facilities: JSON.stringify(["TV 43\"", "Whiteboard"]),
        color: "#0891b2",
      },
      {
        name: "Ruang Rajawali",
        location: "Lantai 5 — Pusat",
        capacity: 20,
        facilities: JSON.stringify(["Proyektor", "Sound System", "VC", "Podium"]),
        color: "#16a34a",
      },
      {
        name: "Ruang Merpati",
        location: "Lantai 2 — Dekat Lobby",
        capacity: 4,
        facilities: JSON.stringify(["TV 43\""]),
        color: "#d97706",
      },
    ])
    .returning()
    .all();

  const insertedUsers = db
    .insert(users)
    .values([
      {
        name: "Meijohn",
        username: "tmj",
        email: "tmj@yopmail.com",
        department: "Admin IT",
        password: hashPassword("123"),
        role: "admin",
      },
      {
        name: "Admin Grafindo 1",
        username: "admingrafindo1",
        email: "asniahramadani@gmail.com",
        department: "Customer Service",
        password: hashPassword("Grafindo@2026!"),
        role: "admin",
      },
      {
        name: "Admin Grafindo 2",
        username: "admingrafindo2",
        email: "admin@gmail.com",
        department: "Customer Service",
        password: hashPassword("Grafindo@2026!"),
        role: "admin",
      },
      {
        name: "Booker",
        username: "booker",
        email: "bookergrafindo@gmail.com",
        department: "Booker Grafindo",
        password: hashPassword("Grafindo@2026!"),
        role: "booker",
      }
    ])
    .returning()
    .all();

  db.insert(bookings)
    .values([
      {
        roomId: insertedRooms[0].id,
        userId: insertedUsers[0].id,
        title: "Sprint Planning Q3",
        description: "Perencanaan sprint tim produk",
        startTime: todayAt(9, 0),
        endTime: todayAt(10, 30),
      },
      {
        roomId: insertedRooms[0].id,
        userId: insertedUsers[1].id,
        title: "Tech Review",
        startTime: todayAt(13, 0),
        endTime: todayAt(14, 0),
      },
      {
        roomId: insertedRooms[2].id,
        userId: insertedUsers[2].id,
        title: "Town Hall Bulanan",
        description: "All-hands meeting",
        startTime: todayAt(15, 0),
        endTime: todayAt(16, 30),
      },
      {
        roomId: insertedRooms[1].id,
        userId: insertedUsers[3].id,
        title: "Interview Kandidat",
        startTime: todayAt(11, 0),
        endTime: todayAt(12, 0),
      },
    ])
    .run();

  console.log(
    `✅ Seed selesai: ${insertedRooms.length} ruangan, ${insertedUsers.length} user, 4 booking.`,
  );
}

seed();
