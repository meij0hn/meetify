"use client";

import { useCallback, useEffect, useState } from "react";
import { format } from "date-fns";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  PageHeader,
  Textarea,
} from "@/components/ui";
import { BookingForm } from "@/components/BookingForm";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import {
  CalendarIcon,
  ClockIcon,
  PencilIcon,
  PlusIcon,
  TrashIcon,
  UsersIcon,
} from "@/components/icons";
import { fmtRange } from "@/lib/time";
import type { BookingDTO, RoomDTO, UserDTO } from "@/lib/types";

export default function BookingsPage() {
  const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [rooms, setRooms] = useState<RoomDTO[]>([]);
  const [users, setUsers] = useState<UserDTO[]>([]);
  const [bookings, setBookings] = useState<BookingDTO[]>([]);
  const [loading, setLoading] = useState(true);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<BookingDTO | null>(null);
  const [cancelTarget, setCancelTarget] = useState<BookingDTO | null>(null);
  const [cancelReason, setCancelReason] = useState("");

  const loadMeta = useCallback(async () => {
    const [r, u] = await Promise.all([
      fetch("/api/rooms").then((x) => x.json() as Promise<RoomDTO[]>),
      fetch("/api/users").then((x) => x.json() as Promise<UserDTO[]>),
    ]);
    setRooms(r);
    setUsers(u);
  }, []);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    const b = await fetch(`/api/bookings?date=${date}`).then(
      (x) => x.json() as Promise<BookingDTO[]>,
    );
    setBookings(b);
    setLoading(false);
  }, [date]);

  useEffect(() => {
    loadMeta();
  }, [loadMeta]);
  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  async function cancelBooking(id: number, reason: string) {
    await fetch(`/api/bookings/${id}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason }),
    });
    loadBookings();
  }

  function openNew() {
    setEditing(null);
    setFormOpen(true);
  }
  function openEdit(b: BookingDTO) {
    setEditing(b);
    setFormOpen(true);
  }

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        title="Booking"
        description="Kelola seluruh jadwal booking ruang meeting"
        action={
          <Button onClick={openNew}>
            <PlusIcon className="h-4 w-4" /> Booking Baru
          </Button>
        }
      />

      <div className="mb-5 flex items-center gap-3">
        <label className="text-sm font-medium text-foreground">Tanggal</label>
        <Input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="w-auto"
        />
        <Badge tone="accent">{bookings.length} booking</Badge>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="h-20 animate-pulse bg-slate-50" >
              <span className="sr-only">Memuat…</span>
            </Card>
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={<CalendarIcon className="h-10 w-10" />}
          title="Belum ada booking"
          description="Tidak ada jadwal meeting pada tanggal ini. Buat booking baru untuk mengisi slot."
          action={
            <Button onClick={openNew}>
              <PlusIcon className="h-4 w-4" /> Booking Baru
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {bookings.map((b) => {
            const isPast = new Date(b.endTime).getTime() < Date.now();
            return (
            <Card
              key={b.id}
              className="flex items-start gap-3 p-4 sm:items-center sm:gap-4"
            >
              <div
                className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-lg text-white sm:h-12 sm:w-12"
                style={{ backgroundColor: b.roomColor ?? "#4f46e5" }}
              >
                <ClockIcon className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <h3 className="truncate font-semibold text-foreground">
                    {b.title}
                  </h3>
                  <Badge tone="neutral" className="whitespace-nowrap">
                    {b.roomName}
                  </Badge>
                </div>
                <div className="mt-1 flex flex-col gap-1 text-sm text-muted sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-4">
                  <span className="flex items-center gap-1">
                    <ClockIcon className="h-3.5 w-3.5" />
                    {fmtRange(b.startTime, b.endTime)}
                  </span>
                  <span className="flex items-center gap-1">
                    <UsersIcon className="h-3.5 w-3.5" />
                    {b.userName}
                  </span>
                </div>
              </div>
              <div className="-mr-1 -mt-1 flex shrink-0 gap-1 sm:mr-0 sm:mt-0">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => openEdit(b)}
                  aria-label="Edit"
                >
                  <PencilIcon className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setCancelTarget(b)}
                  aria-label="Batalkan"
                  className="text-danger hover:bg-red-50"
                  disabled={isPast}
                  title={
                    isPast
                      ? "Booking sudah lewat, tidak bisa dibatalkan"
                      : "Batalkan"
                  }
                >
                  <TrashIcon className="h-4 w-4" />
                </Button>
              </div>
            </Card>
            );
          })}
        </div>
      )}

      <BookingForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSaved={loadBookings}
        rooms={rooms}
        users={users}
        editing={editing}
        defaultDate={date}
      />

      <ConfirmDialog
        open={cancelTarget !== null}
        title="Batalkan booking ini?"
        description={
          cancelTarget
            ? `"${cancelTarget.title}" akan ditandai dibatalkan dan slot ruangan menjadi bebas.`
            : undefined
        }
        confirmLabel="Batalkan Booking"
        onConfirm={async () => {
          if (cancelTarget) await cancelBooking(cancelTarget.id, cancelReason);
        }}
        onClose={() => {
          setCancelTarget(null);
          setCancelReason("");
        }}
      >
        <label className="block text-sm font-medium text-foreground">
          Alasan pembatalan{" "}
          <span className="font-normal text-muted">(opsional)</span>
        </label>
        <Textarea
          className="mt-1"
          rows={2}
          maxLength={200}
          placeholder="Masukkan alasan pembatalan…"
          value={cancelReason}
          onChange={(e) => setCancelReason(e.target.value)}
        />
      </ConfirmDialog>
    </div>
  );
}
