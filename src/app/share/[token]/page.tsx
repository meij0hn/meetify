import { format, parseISO } from "date-fns";
import { id as localeId } from "date-fns/locale";
import { ScheduleTimeline } from "@/components/ScheduleTimeline";
import { Card, EmptyState } from "@/components/ui";
import { CalendarIcon } from "@/components/icons";
import { verifyShareToken } from "@/lib/share";
import { getDayTimeline } from "@/lib/timeline";

// Data dibaca per-request (butuh binding D1 saat runtime).
export const dynamic = "force-dynamic";

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-background px-4 py-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6 flex items-center gap-2">
          <span className="text-lg font-semibold tracking-tight text-accent">
            Meetify
          </span>
          <span className="text-sm text-muted">· Jadwal Ruang Meeting</span>
        </div>
        {children}
      </div>
    </main>
  );
}

export default async function SharedTimelinePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const payload = await verifyShareToken(token);

  if (!payload) {
    return (
      <Shell>
        <Card className="p-2">
          <EmptyState
            icon={<CalendarIcon className="h-10 w-10" />}
            title="Link tidak valid atau sudah kadaluarsa"
            description="Minta link share terbaru dari penyelenggara untuk melihat jadwal hari ini."
          />
        </Card>
      </Shell>
    );
  }

  const { rooms, bookings } = await getDayTimeline(payload.date);
  const dateLabel = format(parseISO(`${payload.date}T00:00:00`), "EEEE, d MMMM yyyy", {
    locale: localeId,
  });

  return (
    <Shell>
      <div className="mb-4">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          Jadwal Ruang Meeting
        </h1>
        <p className="mt-1 text-sm text-muted">{dateLabel}</p>
      </div>

      {rooms.length > 0 ? (
        <ScheduleTimeline rooms={rooms} bookings={bookings} />
      ) : (
        <Card className="p-2">
          <EmptyState
            icon={<CalendarIcon className="h-10 w-10" />}
            title="Belum ada ruangan"
            description="Tidak ada ruangan yang dapat ditampilkan."
          />
        </Card>
      )}
    </Shell>
  );
}
