"use client";

import { Badge, Button, Card } from "./ui";
import { ClockIcon, MapPinIcon, PlusIcon, UsersIcon } from "./icons";
import { fmtRange } from "@/lib/time";
import type { BookingDTO, RoomDTO } from "@/lib/types";

type Props = {
  room: RoomDTO;
  bookings: BookingDTO[]; // booking hari ini untuk ruangan ini
  onBook: (roomId: number) => void;
};

export function RoomCard({ room, bookings, onBook }: Props) {
  const now = Date.now();
  const sorted = [...bookings].sort(
    (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime(),
  );
  const ongoing = sorted.find(
    (b) =>
      new Date(b.startTime).getTime() <= now &&
      new Date(b.endTime).getTime() > now,
  );
  const next = sorted.find((b) => new Date(b.startTime).getTime() > now);

  return (
    <Card className="flex flex-col p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            className="mt-0.5 h-10 w-1.5 rounded-full"
            style={{ backgroundColor: room.color }}
          />
          <div>
            <h3 className="font-semibold text-foreground">{room.name}</h3>
            <p className="mt-0.5 flex items-center gap-1 text-xs text-muted">
              <MapPinIcon className="h-3.5 w-3.5" />
              {room.location || "—"}
            </p>
          </div>
        </div>
        {ongoing ? (
          <Badge tone="danger">● Terisi</Badge>
        ) : (
          <Badge tone="success">● Kosong</Badge>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Badge tone="neutral">
          <UsersIcon className="h-3.5 w-3.5" /> {room.capacity} orang
        </Badge>
        {room.facilities.slice(0, 3).map((f) => (
          <Badge key={f} tone="neutral">
            {f}
          </Badge>
        ))}
        {room.facilities.length > 3 && (
          <Badge tone="neutral">+{room.facilities.length - 3}</Badge>
        )}
      </div>

      <div className="mt-4 min-h-[44px] rounded-lg bg-slate-50 px-3 py-2 text-sm">
        {ongoing ? (
          <div className="flex items-center gap-2 text-foreground">
            <ClockIcon className="h-4 w-4 text-danger" />
            <span className="font-medium">{ongoing.title}</span>
            <span className="text-muted">
              · sampai {fmtRange(ongoing.startTime, ongoing.endTime).split(" – ")[1]}
            </span>
          </div>
        ) : next ? (
          <div className="flex items-center gap-2 text-muted">
            <ClockIcon className="h-4 w-4" />
            Berikutnya: <span className="font-medium text-foreground">{next.title}</span>{" "}
            {fmtRange(next.startTime, next.endTime)}
          </div>
        ) : (
          <div className="flex items-center gap-2 text-muted">
            <ClockIcon className="h-4 w-4" />
            Tidak ada jadwal hari ini
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between">
        <span className="text-xs text-muted">
          {sorted.length} booking hari ini
        </span>
        <Button size="sm" variant="secondary" onClick={() => onBook(room.id)}>
          <PlusIcon className="h-4 w-4" /> Booking
        </Button>
      </div>
    </Card>
  );
}
