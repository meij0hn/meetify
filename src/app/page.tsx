"use client";

import { useCallback, useEffect, useState } from "react";
import { format } from "date-fns";
import { Button, Card, PageHeader } from "@/components/ui";
import { RoomCard } from "@/components/RoomCard";
import { ScheduleTimeline } from "@/components/ScheduleTimeline";
import { BookingForm } from "@/components/BookingForm";
import { ShareDialog } from "@/components/ShareDialog";
import {
  CalendarIcon,
  ClockIcon,
  DoorIcon,
  PlusIcon,
  ShareIcon,
} from "@/components/icons";
import type { BookingDTO, RoomDTO, UserDTO } from "@/lib/types";

export default function DashboardPage() {
  const today = format(new Date(), "yyyy-MM-dd");
  const [date, setDate] = useState(today);
  const [rooms, setRooms] = useState<RoomDTO[]>([]);
  const [users, setUsers] = useState<UserDTO[]>([]);
  const [bookings, setBookings] = useState<BookingDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [defaultRoomId, setDefaultRoomId] = useState<number | undefined>();

  const load = useCallback(async () => {
    setRefreshing(true);
    try {
      const [r, u, b] = await Promise.all([
        fetch("/api/rooms").then((x) => x.json() as Promise<RoomDTO[]>),
        fetch("/api/users").then((x) => x.json() as Promise<UserDTO[]>),
        fetch(`/api/bookings?date=${date}`).then(
          (x) => x.json() as Promise<BookingDTO[]>,
        ),
      ]);
      setRooms(r);
      setUsers(u);
      setBookings(b);
      setLoading(false);
    } finally {
      setRefreshing(false);
    }
  }, [date]);

  useEffect(() => {
    load();
  }, [load]);

  function openBooking(roomId?: number) {
    setDefaultRoomId(roomId);
    setFormOpen(true);
  }

  const now = Date.now();
  const ongoingCount = bookings.filter(
    (b) =>
      new Date(b.startTime).getTime() <= now &&
      new Date(b.endTime).getTime() > now,
  ).length;

  const stats = [
    { label: "Total Ruangan", value: rooms.length, icon: DoorIcon },
    {
      label: date === today ? "Booking Hari Ini" : "Booking Tanggal Ini",
      value: bookings.length,
      icon: CalendarIcon,
    },
    { label: "Sedang Berlangsung", value: ongoingCount, icon: ClockIcon },
  ];

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader
        title="Dashboard"
        description="Pantau status & jadwal ruang meeting hari ini"
        action={
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setShareOpen(true)}>
              <ShareIcon className="h-4 w-4" /> Bagikan
            </Button>
            <Button onClick={() => openBooking()}>
              <PlusIcon className="h-4 w-4" /> Booking Ruangan
            </Button>
          </div>
        }
      />

      {/* Stats */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {stats.map(({ label, value, icon: Icon }) => (
          <Card key={label} className="flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-indigo-50 text-accent">
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <div className="text-2xl font-semibold tabular-nums">{value}</div>
              <div className="text-sm text-muted">{label}</div>
            </div>
          </Card>
        ))}
      </div>

      {/* Timeline */}
      {!loading && rooms.length > 0 && (
        <div className="mb-6">
          <ScheduleTimeline
            rooms={rooms}
            bookings={bookings}
            date={date}
            onDateChange={setDate}
            loading={refreshing}
          />
        </div>
      )}

      {/* Room cards */}
      <h2 className="mb-3 text-sm font-semibold text-foreground">
        Daftar Ruangan
      </h2>
      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="h-52 animate-pulse bg-slate-50">
              <span className="sr-only">Memuat…</span>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {rooms.map((room) => (
            <RoomCard
              key={room.id}
              room={room}
              bookings={bookings.filter((b) => b.roomId === room.id)}
              onBook={openBooking}
            />
          ))}
        </div>
      )}

      <BookingForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSaved={load}
        rooms={rooms}
        users={users}
        defaultRoomId={defaultRoomId}
        defaultDate={date}
      />

      <ShareDialog
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        date={date}
      />
    </div>
  );
}
