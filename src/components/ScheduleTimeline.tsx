"use client";

import {
  Dialog,
  DialogPanel,
  DialogTitle,
  Transition,
  TransitionChild,
} from "@headlessui/react";
import { Fragment, useState } from "react";
import { Badge, Card, Input } from "./ui";
import { ClockIcon, DoorIcon, MapPinIcon, UsersIcon, XIcon } from "./icons";
import {
  OFFICE_END_HOUR,
  OFFICE_START_HOUR,
  durationMinutes,
  fmtDate,
  fmtRange,
} from "@/lib/time";
import type { BookingDTO, RoomDTO } from "@/lib/types";
import { cn } from "@/lib/utils";

type Props = {
  rooms: RoomDTO[];
  bookings: BookingDTO[];
  onBlockClick?: (booking: BookingDTO) => void;
  /** tanggal terpilih (yyyy-MM-dd); jika diisi, menampilkan date picker */
  date?: string;
  onDateChange?: (date: string) => void;
  /** menampilkan overlay loading pada tabel saat data di-refetch */
  loading?: boolean;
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

export function ScheduleTimeline({
  rooms,
  bookings,
  onBlockClick,
  date,
  onDateChange,
  loading = false,
}: Props) {
  const hours = Array.from(
    { length: TOTAL_HOURS + 1 },
    (_, i) => OFFICE_START_HOUR + i,
  );

  const [selected, setSelected] = useState<BookingDTO | null>(null);

  function handleClick(b: BookingDTO) {
    setSelected(b);
    onBlockClick?.(b);
  }

  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-3">
        <div>
          <h2 className="text-sm font-semibold">Timeline</h2>
          <p className="text-xs text-muted">
            Jam operasional {OFFICE_START_HOUR}:00 – {OFFICE_END_HOUR}:00
          </p>
        </div>
        {onDateChange && (
          <Input
            type="date"
            value={date ?? ""}
            onChange={(e) => onDateChange(e.target.value)}
            className="h-9 w-auto text-sm"
            aria-label="Pilih tanggal timeline"
          />
        )}
      </div>

      <div className="relative">
        {loading && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-surface/60">
            <span
              className="h-6 w-6 animate-spin rounded-full border-2 border-accent border-t-transparent"
              aria-hidden="true"
            />
            <span className="sr-only">Memuat jadwal…</span>
          </div>
        )}
        <div
          className={cn(
            "overflow-x-auto transition-opacity",
            loading && "pointer-events-none opacity-50",
          )}
        >
          <div className="min-w-[720px]">
            {/* header jam */}
            <div className="flex border-b border-border">
              <div className="w-50 shrink-0 border-r border-border px-4 py-2 text-xs font-medium text-muted">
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
                  <div className="flex w-50 shrink-0 items-center gap-2 border-r border-border px-4 py-3">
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
                          onClick={() => handleClick(b)}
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
      </div>

      <BookingDetailDialog
        booking={selected}
        onClose={() => setSelected(null)}
      />
    </Card>
  );
}

/* --------------------- Popup detail booking --------------------- */

function BookingDetailDialog({
  booking,
  onClose,
}: {
  booking: BookingDTO | null;
  onClose: () => void;
}) {
  return (
    <Transition show={!!booking} as={Fragment}>
      <Dialog onClose={onClose} className="relative z-50">
        <TransitionChild
          as={Fragment}
          enter="ease-out duration-200"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-150"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-slate-900/40" aria-hidden="true" />
        </TransitionChild>

        <div className="fixed inset-0 flex items-center justify-center p-4">
          <TransitionChild
            as={Fragment}
            enter="ease-out duration-200"
            enterFrom="opacity-0 translate-y-2 scale-95"
            enterTo="opacity-100 translate-y-0 scale-100"
            leave="ease-in duration-150"
            leaveFrom="opacity-100 scale-100"
            leaveTo="opacity-0 scale-95"
          >
            <DialogPanel className="w-full max-w-md rounded-xl border border-border bg-surface p-6 shadow-xl">
              {/* Data booking dipertahankan saat animasi tutup */}
              {booking && (
                <>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <DialogTitle className="truncate text-base font-semibold text-foreground">
                        {booking.title}
                      </DialogTitle>
                      <Badge
                        tone={
                          booking.status === "confirmed" ? "success" : "danger"
                        }
                        className="mt-2"
                      >
                        {booking.status === "confirmed"
                          ? "Terkonfirmasi"
                          : "Dibatalkan"}
                      </Badge>
                    </div>
                    <button
                      type="button"
                      onClick={onClose}
                      className="shrink-0 rounded-md p-1 text-muted transition-colors hover:bg-slate-100 hover:text-foreground"
                      aria-label="Tutup"
                    >
                      <XIcon className="h-5 w-5" />
                    </button>
                  </div>

                  <dl className="mt-5 space-y-3 text-sm">
                    <div className="flex items-center gap-3">
                      <DoorIcon className="h-4 w-4 shrink-0 text-muted" />
                      <span className="flex items-center gap-2 text-foreground">
                        {booking.roomColor && (
                          <span
                            className="h-3 w-3 shrink-0 rounded-full"
                            style={{ backgroundColor: booking.roomColor }}
                          />
                        )}
                        {booking.roomName ?? "Ruangan tidak diketahui"}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <ClockIcon className="h-4 w-4 shrink-0 text-muted" />
                      <span className="text-foreground">
                        {fmtDate(booking.startTime)} ·{" "}
                        {fmtRange(booking.startTime, booking.endTime)}{" "}
                        <span className="text-muted">
                          ({durationMinutes(booking.startTime, booking.endTime)}{" "}
                          menit)
                        </span>
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <UsersIcon className="h-4 w-4 shrink-0 text-muted" />
                      <span className="text-foreground">
                        {booking.userName ?? "Tidak diketahui"}
                      </span>
                    </div>

                    {booking.description && (
                      <div className="flex items-start gap-3">
                        <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-muted" />
                        <span className="whitespace-pre-line text-muted">
                          {booking.description}
                        </span>
                      </div>
                    )}
                  </dl>
                </>
              )}
            </DialogPanel>
          </TransitionChild>
        </div>
      </Dialog>
    </Transition>
  );
}
