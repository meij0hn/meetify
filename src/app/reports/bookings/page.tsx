"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { format, startOfMonth } from "date-fns";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Label,
  PageHeader,
  Select,
} from "@/components/ui";
import {
  CalendarIcon,
  ChartBarIcon,
  ClockIcon,
  DownloadIcon,
} from "@/components/icons";
import { fmtDate, fmtRange } from "@/lib/time";
import type { BookingDTO, BookingReport, RoomDTO } from "@/lib/types";

const STATUS_LABEL: Record<BookingDTO["status"], string> = {
  confirmed: "Terkonfirmasi",
  cancelled: "Dibatalkan",
};

function fmtHours(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}j`;
  return `${h}j ${m}m`;
}

/** Escape nilai sel agar aman dimasukkan ke markup tabel HTML. */
function escapeCell(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/**
 * Unduh baris report sebagai berkas .xls (tabel HTML yang dibuka Excel
 * sebagai spreadsheet) — tanpa dependency tambahan.
 */
function downloadExcel(rows: BookingDTO[], fileName: string) {
  const headers = [
    "Judul",
    "Ruangan",
    "Pemesan",
    "Tanggal",
    "Waktu",
    "Status",
    "Catatan",
  ];
  const cellStyle = "border:0.5pt solid #000;padding:4px;";
  const head = `<tr>${headers
    .map(
      (h) =>
        `<th style="${cellStyle}background:#eef2ff;text-align:left;">${h}</th>`,
    )
    .join("")}</tr>`;
  const body = rows
    .map((b) => {
      const cells = [
        b.title,
        b.roomName ?? "",
        b.userName ?? "",
        fmtDate(b.startTime),
        fmtRange(b.startTime, b.endTime),
        STATUS_LABEL[b.status],
        b.status === "cancelled" && b.cancelReason
          ? `Dibatalkan: ${b.cancelReason}`
          : b.description ?? "",
      ];
      return `<tr>${cells
        .map((c) => `<td style="${cellStyle}">${escapeCell(String(c))}</td>`)
        .join("")}</tr>`;
    })
    .join("");

  // Blok XML "mso" menjaga gridlines worksheet tetap tampil saat dibuka Excel
  // (secara default Excel menonaktifkan gridlines saat mengimpor HTML).
  const worksheetOptions = `<!--[if gte mso 9]><xml>
 <x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet>
  <x:Name>Report Booking</x:Name>
  <x:WorksheetOptions><x:Panes></x:Panes><x:Print><x:Gridlines/></x:Print></x:WorksheetOptions>
 </x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook>
</xml><![endif]-->`;
  const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="UTF-8">${worksheetOptions}</head><body><table style="border-collapse:collapse;" border="1">${head}${body}</table></body></html>`;

  const blob = new Blob(["﻿", html], {
    type: "application/vnd.ms-excel;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ReportBookingPage() {
  const [rooms, setRooms] = useState<RoomDTO[]>([]);
  const [report, setReport] = useState<BookingReport | null>(null);
  const [loading, setLoading] = useState(true);

  const [from, setFrom] = useState(() =>
    format(startOfMonth(new Date()), "yyyy-MM-dd"),
  );
  const [to, setTo] = useState(() => format(new Date(), "yyyy-MM-dd"));
  const [roomId, setRoomId] = useState("");
  const [status, setStatus] = useState("all");

  useEffect(() => {
    fetch("/api/rooms")
      .then((x) => x.json() as Promise<RoomDTO[]>)
      .then(setRooms);
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ from, to, status });
    if (roomId) params.set("roomId", roomId);
    const data: BookingReport = await fetch(
      `/api/reports/bookings?${params.toString()}`,
    ).then((x) => x.json() as Promise<BookingReport>);
    setReport(data);
    setLoading(false);
  }, [from, to, roomId, status]);

  useEffect(() => {
    load();
  }, [load]);

  const stats = useMemo(() => {
    const s = report?.summary;
    const total = s?.total ?? 0;
    const confirmed = s?.confirmed ?? 0;
    const minutes = s?.totalMinutes ?? 0;
    return [
      { label: "Total Booking", value: total, icon: CalendarIcon },
      {
        label: "Total Durasi",
        value: fmtHours(minutes),
        icon: ClockIcon,
      },
      {
        label: "Rata-rata Durasi",
        value: fmtHours(confirmed > 0 ? Math.round(minutes / confirmed) : 0),
        icon: ChartBarIcon,
      },
    ];
  }, [report]);

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="Report Booking"
        description="Rekap booking ruang meeting berdasarkan rentang tanggal"
        action={
          <Button
            variant="secondary"
            disabled={!report || report.rows.length === 0}
            onClick={() =>
              report &&
              downloadExcel(
                report.rows,
                `report-booking-${from}_sd_${to}.xls`,
              )
            }
          >
            <DownloadIcon className="h-4 w-4" /> XLSX
          </Button>
        }
      />

      {/* Filter */}
      <Card className="mb-6 p-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
          <div>
            <Label htmlFor="room">Ruangan</Label>
            <Select
              id="room"
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
            >
              <option value="">Semua Ruangan</option>
              {rooms.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="status">Status</Label>
            <Select
              id="status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="all">Semua Status</option>
              <option value="confirmed">Terkonfirmasi</option>
              <option value="cancelled">Dibatalkan</option>
            </Select>
          </div>
        </div>
      </Card>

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

      {/* Table */}
      {loading ? (
        <Card className="h-64 animate-pulse bg-slate-50">
          <span className="sr-only">Memuat…</span>
        </Card>
      ) : !report || report.rows.length === 0 ? (
        <EmptyState
          icon={<ChartBarIcon className="h-10 w-10" />}
          title="Tidak ada data"
          description="Tidak ada booking pada rentang tanggal & filter yang dipilih."
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-muted">
                  <th className="px-4 py-3">Judul</th>
                  <th className="px-4 py-3">Ruangan</th>
                  <th className="px-4 py-3">Pemesan</th>
                  <th className="px-4 py-3">Tanggal</th>
                  <th className="px-4 py-3">Waktu</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {report.rows.map((b) => (
                  <tr
                    key={b.id}
                    className="border-b border-border last:border-0 hover:bg-slate-50"
                  >
                    <td className="px-4 py-3 font-medium text-foreground">
                      {b.title}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: b.roomColor ?? "#94a3b8" }}
                        />
                        {b.roomName ?? "—"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted">{b.userName ?? "—"}</td>
                    <td className="px-4 py-3 text-muted">
                      {fmtDate(b.startTime)}
                    </td>
                    <td className="px-4 py-3 tabular-nums text-muted">
                      {fmtRange(b.startTime, b.endTime)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        title={
                          b.status === "cancelled" && b.cancelReason
                            ? b.cancelReason
                            : undefined
                        }
                      >
                        <Badge
                          tone={b.status === "cancelled" ? "danger" : "success"}
                        >
                          {STATUS_LABEL[b.status]}
                        </Badge>
                      </span>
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
