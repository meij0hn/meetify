import { z } from "zod";
import { OFFICE_END_HOUR, OFFICE_START_HOUR } from "./time";

/** menit lokal sejak tengah malam dari sebuah ISO string */
function localMinutes(iso: string): number {
  const d = new Date(iso);
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Jakarta",
    hour: "numeric",
    minute: "numeric",
    hour12: false,
  }).formatToParts(d);
  const hour = Number(parts.find(p => p.type === "hour")?.value);
  const minute = Number(parts.find(p => p.type === "minute")?.value);
  return hour * 60 + minute;
}

export const roomSchema = z.object({
  name: z.string().min(1, "Nama ruangan wajib diisi"),
  location: z.string().default(""),
  capacity: z.coerce.number().int().min(1, "Kapasitas minimal 1"),
  facilities: z.array(z.string()).default([]),
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, "Warna harus hex")
    .default("#4f46e5"),
  isActive: z.boolean().default(true),
});

export const bookingSchema = z
  .object({
    roomId: z.coerce.number().int().positive("Pilih ruangan"),
    userId: z.coerce.number().int().positive("Pilih PIC"),
    title: z.string().min(1, "Judul meeting wajib diisi"),
    description: z.string().default(""),
    startTime: z.string().min(1, "Waktu mulai wajib diisi"),
    endTime: z.string().min(1, "Waktu selesai wajib diisi"),
  })
  .refine(
    (d) => new Date(d.endTime).getTime() > new Date(d.startTime).getTime(),
    { message: "Waktu selesai harus setelah waktu mulai", path: ["endTime"] },
  )
  .refine(
    (d) =>
      localMinutes(d.startTime) >= OFFICE_START_HOUR * 60 &&
      localMinutes(d.endTime) <= OFFICE_END_HOUR * 60,
    {
      message: `Booking hanya dalam jam operasional ${String(OFFICE_START_HOUR).padStart(2, "0")}:00–${String(OFFICE_END_HOUR).padStart(2, "0")}:00
      `,
      path: ["startTime"],
    },
  );

export const cancelBookingSchema = z.object({
  reason: z.string().max(200, "Alasan maksimal 200 karakter").default(""),
});

export type RoomInput = z.infer<typeof roomSchema>;
export type BookingInput = z.infer<typeof bookingSchema>;
export type CancelBookingInput = z.infer<typeof cancelBookingSchema>;
