import { format, parseISO } from "date-fns";
import { id as localeId } from "date-fns/locale";

/** Jam operasional kantor (untuk timeline) */
export const OFFICE_START_HOUR = 8;
export const OFFICE_END_HOUR = 18;

/** Dua interval [aStart,aEnd) dan [bStart,bEnd) bentrok? */
export function isOverlap(
  aStart: string,
  aEnd: string,
  bStart: string,
  bEnd: string,
): boolean {
  const as = new Date(aStart).getTime();
  const ae = new Date(aEnd).getTime();
  const bs = new Date(bStart).getTime();
  const be = new Date(bEnd).getTime();
  return as < be && bs < ae;
}

/** Format jam: "09:00" */
export function fmtTime(iso: string): string {
  return format(parseISO(iso), "HH:mm");
}

/** Format tanggal lengkap Indonesia: "Kamis, 26 Jun 2026" */
export function fmtDate(iso: string): string {
  return format(parseISO(iso), "EEEE, d MMM yyyy", { locale: localeId });
}

/** Rentang "09:00 – 10:30" */
export function fmtRange(startIso: string, endIso: string): string {
  return `${fmtTime(startIso)} – ${fmtTime(endIso)}`;
}

/** YYYY-MM-DD untuk input date / filter */
export function toDateKey(d: Date): string {
  return format(d, "yyyy-MM-dd");
}

/** Durasi menit antar dua ISO */
export function durationMinutes(startIso: string, endIso: string): number {
  return Math.round(
    (new Date(endIso).getTime() - new Date(startIso).getTime()) / 60000,
  );
}
