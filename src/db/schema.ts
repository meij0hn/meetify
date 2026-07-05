import { sql } from "drizzle-orm";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

/* ---------------------------------------------------------------
   Ruangan
--------------------------------------------------------------- */
export const rooms = sqliteTable("rooms", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  location: text("location").notNull().default(""),
  capacity: integer("capacity").notNull().default(4),
  // fasilitas disimpan sebagai JSON string: ["Proyektor","TV","Whiteboard"]
  facilities: text("facilities").notNull().default("[]"),
  // warna aksen kartu ruangan (hex), untuk identitas visual
  color: text("color").notNull().default("#4f46e5"),
  isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
  createdAt: text("created_at")
    .notNull()
    .default(sql`(datetime('now'))`),
});

/* ---------------------------------------------------------------
   User / PIC (tanpa auth — dipilih dari dropdown)
--------------------------------------------------------------- */
export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  // username untuk login (unik)
  username: text("username").notNull().unique(),
  email: text("email").notNull().default(""),
  department: text("department").notNull().default(""),
  // kredensial login sederhana (plaintext untuk demo)
  password: text("password").notNull().default(""),
  role: text("role", { enum: ["admin", "booker"] })
    .notNull()
    .default("booker"),
  isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
});

export type UserRole = "admin" | "booker";

/* ---------------------------------------------------------------
   Booking
   start_time / end_time disimpan ISO string (UTC).
--------------------------------------------------------------- */
export const bookings = sqliteTable("bookings", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  roomId: integer("room_id")
    .notNull()
    .references(() => rooms.id, { onDelete: "cascade" }),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  startTime: text("start_time").notNull(), // ISO 8601
  endTime: text("end_time").notNull(), // ISO 8601
  status: text("status", { enum: ["confirmed", "cancelled"] })
    .notNull()
    .default("confirmed"),
  // alasan pembatalan (kosong bila belum/tidak dibatalkan)
  cancelReason: text("cancel_reason").notNull().default(""),
  // waktu pembatalan ISO 8601, null bila belum dibatalkan (audit)
  cancelledAt: text("cancelled_at"),
  createdAt: text("created_at")
    .notNull()
    .default(sql`(datetime('now'))`),
});

export type Room = typeof rooms.$inferSelect;
export type NewRoom = typeof rooms.$inferInsert;
export type User = typeof users.$inferSelect;
export type Booking = typeof bookings.$inferSelect;
export type NewBooking = typeof bookings.$inferInsert;
