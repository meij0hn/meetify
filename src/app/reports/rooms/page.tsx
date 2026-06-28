"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { format, startOfMonth } from "date-fns";
import {
  Badge,
  Card,
  EmptyState,
  Label,
  PageHeader,
} from "@/components/ui";
import { ChartBarIcon, ClockIcon, DoorIcon } from "@/components/icons";
import type { RoomReportRow } from "@/lib/types";

function fmtHours(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}j`;
  return `${h}j ${m}m`;
}

export default function ReportRoomPage() {
  const [report, setReport] = useState<RoomReportRow[]>([]);
  const [loading, setLoading] = useState(true);

  const [from, setFrom] = useState(() =>
    format(startOfMonth(new Date()), "yyyy-MM-dd"),
  );
  const [to, setTo] = useState(() => format(new Date(), "yyyy-MM-dd"));

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ from, to });
    const data: RoomReportRow[] = await fetch(
      `/api/reports/rooms?${params.toString()}`,
    ).then((x) => x.json() as Promise<RoomReportRow[]>);
    setReport(data);
    setLoading(false);
  }, [from, to]);

  useEffect(() => {
    load();
  }, [load]);

  // ruangan dengan pemakaian terbanyak (untuk skala bar)
  const maxMinutes = useMemo(
    () => Math.max(1, ...report.map((r) => r.totalMinutes)),
    [report],
  );

  const totals = useMemo(
    () => ({
      bookings: report.reduce((acc, r) => acc + r.confirmedCount, 0),
      minutes: report.reduce((acc, r) => acc + r.totalMinutes, 0),
    }),
    [report],
  );

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="Report Ruangan"
        description="Rekap pemakaian tiap ruang meeting berdasarkan rentang tanggal"
      />

      {/* Filter */}
      <Card className="mb-6 p-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="from">Dari Tanggal</Label>
            <input
              id="from"
              type="date"
              value={from}
              max={to}
              onChange={(e) => setFrom(e.target.value)}
              className="w-full rounded-lg border border-border bg-white px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
            />
          </div>
          <div>
            <Label htmlFor="to">Sampai Tanggal</Label>
            <input
              id="to"
              type="date"
              value={to}
              min={from}
              onChange={(e) => setTo(e.target.value)}
              className="w-full rounded-lg border border-border bg-white px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
            />
          </div>
        </div>
      </Card>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="flex items-center gap-4 p-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-indigo-50 text-accent">
            <DoorIcon className="h-5 w-5" />
          </div>
          <div>
            <div className="text-2xl font-semibold tabular-nums">
              {report.length}
            </div>
            <div className="text-sm text-muted">Total Ruangan</div>
          </div>
        </Card>
        <Card className="flex items-center gap-4 p-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-indigo-50 text-accent">
            <ChartBarIcon className="h-5 w-5" />
          </div>
          <div>
            <div className="text-2xl font-semibold tabular-nums">
              {totals.bookings}
            </div>
            <div className="text-sm text-muted">Booking Terkonfirmasi</div>
          </div>
        </Card>
        <Card className="flex items-center gap-4 p-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-indigo-50 text-accent">
            <ClockIcon className="h-5 w-5" />
          </div>
          <div>
            <div className="text-2xl font-semibold tabular-nums">
              {fmtHours(totals.minutes)}
            </div>
            <div className="text-sm text-muted">Total Durasi Pakai</div>
          </div>
        </Card>
      </div>

      {/* Table */}
      {loading ? (
        <Card className="h-64 animate-pulse bg-slate-50">
          <span className="sr-only">Memuat…</span>
        </Card>
      ) : report.length === 0 ? (
        <EmptyState
          icon={<DoorIcon className="h-10 w-10" />}
          title="Belum ada ruangan"
          description="Tambahkan ruang meeting terlebih dahulu untuk melihat laporan pemakaian."
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-muted">
                  <th className="px-4 py-3">Ruangan</th>
                  <th className="px-4 py-3 text-right">Booking</th>
                  <th className="px-4 py-3 text-right">Total Durasi</th>
                  <th className="px-4 py-3">Pemakaian</th>
                </tr>
              </thead>
              <tbody>
                {report.map((r) => (
                  <tr
                    key={r.roomId}
                    className="border-b border-border last:border-0 hover:bg-slate-50"
                  >
                    <td className="px-4 py-3 font-medium text-foreground">
                      <span className="inline-flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: r.roomColor }}
                        />
                        {r.roomName}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {r.confirmedCount}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {fmtHours(r.totalMinutes)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-accent"
                          style={{
                            width: `${(r.totalMinutes / maxMinutes) * 100}%`,
                          }}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
