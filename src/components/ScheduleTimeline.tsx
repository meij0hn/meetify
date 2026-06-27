"use client";

import { Card } from "./ui";
import { OFFICE_END_HOUR, OFFICE_START_HOUR, fmtRange } from "@/lib/time";
import type { BookingDTO, RoomDTO } from "@/lib/types";

type Props = {
  rooms: RoomDTO[];
  bookings: BookingDTO[];
  onBlockClick?: (booking: BookingDTO) => void;
};

const TOTAL_HOURS = OFFICE_END_HOUR - OFFICE_START_HOUR;

/** posisi (kiri & lebar) dalam persen berdasarkan jam kantor */
function position(startIso: string, endIso: string) {
  const s = new Date(startIso);
  const e = new Date(endIso);
  const startH = s.getHours() + s.getMinutes() / 60;
  const endH = e.getHours() + e.getMinutes() / 60;
  const left = ((startH - OFFICE_START_HOUR) / TOTAL_HOURS) * 100;
  const width = ((endH - startH) / TOTAL_HOURS) * 100;
  return {
    left: `${Math.max(0, left)}%`,
    width: `${Math.min(100 - Math.max(0, left), width)}%`,
  };
}

export function ScheduleTimeline({ rooms, bookings, onBlockClick }: Props) {
  const hours = Array.from(
    { length: TOTAL_HOURS + 1 },
    (_, i) => OFFICE_START_HOUR + i,
  );

  return (
    <Card className="overflow-hidden">
      <div className="border-b border-border px-5 py-3">
        <h2 className="text-sm font-semibold">Timeline Hari Ini</h2>
        <p className="text-xs text-muted">
          Jam operasional {OFFICE_START_HOUR}:00 – {OFFICE_END_HOUR}:00
        </p>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[720px]">
          {/* header jam */}
          <div className="flex border-b border-border">
            <div className="w-40 shrink-0 border-r border-border px-4 py-2 text-xs font-medium text-muted">
              Ruangan
            </div>
            <div className="relative flex-1">
              <div className="flex">
                {hours.slice(0, -1).map((h) => (
                  <div
                    key={h}
                    className="flex-1 border-r border-border/60 px-2 py-2 text-xs text-muted"
                  >
                    {String(h).padStart(2, "0")}:00
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* baris per ruangan */}
          {rooms.map((room) => {
            const roomBookings = bookings.filter((b) => b.roomId === room.id);
            return (
              <div
                key={room.id}
                className="flex border-b border-border last:border-b-0"
              >
                <div className="flex w-40 shrink-0 items-center gap-2 border-r border-border px-4 py-3">
                  <span
                    className="h-6 w-1 rounded-full"
                    style={{ backgroundColor: room.color }}
                  />
                  <span className="truncate text-sm font-medium">
                    {room.name}
                  </span>
                </div>
                <div className="relative h-14 flex-1">
                  {/* grid background */}
                  <div className="absolute inset-0 flex">
                    {hours.slice(0, -1).map((h) => (
                      <div
                        key={h}
                        className="flex-1 border-r border-border/40"
                      />
                    ))}
                  </div>
                  {/* blok booking */}
                  {roomBookings.map((b) => {
                    const pos = position(b.startTime, b.endTime);
                    return (
                      <button
                        key={b.id}
                        onClick={() => onBlockClick?.(b)}
                        style={{
                          left: pos.left,
                          width: pos.width,
                          backgroundColor: `${room.color}1a`,
                          borderColor: room.color,
                        }}
                        className="absolute top-2 bottom-2 overflow-hidden rounded-md border-l-[3px] px-2 py-1 text-left transition-shadow hover:shadow-sm"
                        title={`${b.title} · ${fmtRange(b.startTime, b.endTime)}`}
                      >
                        <span className="block truncate text-xs font-semibold text-foreground">
                          {b.title}
                        </span>
                        <span className="block truncate text-[10px] text-muted">
                          {fmtRange(b.startTime, b.endTime)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
}
