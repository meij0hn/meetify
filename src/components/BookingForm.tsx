"use client";

import {
  Combobox,
  ComboboxButton,
  ComboboxInput,
  ComboboxOption,
  ComboboxOptions,
  Dialog,
  DialogPanel,
  DialogTitle,
  Transition,
  TransitionChild,
} from "@headlessui/react";
import { Fragment, useEffect, useState } from "react";
import { format } from "date-fns";
import { Button, Input, Label, Select, Textarea, fieldBase } from "./ui";
import { cn } from "@/lib/utils";
import { CheckIcon, ChevronDownIcon, XIcon } from "./icons";
import { OFFICE_END_HOUR, OFFICE_START_HOUR } from "@/lib/time";
import type { BookingDTO, RoomDTO, UserDTO } from "@/lib/types";

/** "HH:mm" -> menit sejak tengah malam */
function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

const fmtHour = (h: number) => `${String(h).padStart(2, "0")}:00`;

/** "YYYY-MM-DD" + "HH:mm" -> ISO dengan offset timezone (default GMT+7) */
function toISOWithTimezone(dateStr: string, timeStr: string, offset = 7): string {
  const sign = offset >= 0 ? "+" : "-";
  const abs = Math.abs(offset);
  const hh = String(Math.trunc(abs)).padStart(2, "0");
  const mm = String(Math.round((abs - Math.trunc(abs)) * 60)).padStart(2, "0");
  return `${dateStr}T${timeStr}:00.000${sign}${hh}:${mm}`;
}

type Props = {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  rooms: RoomDTO[];
  users: UserDTO[];
  editing?: BookingDTO | null;
  defaultRoomId?: number;
  defaultDate?: string; // YYYY-MM-DD
};

function isoToParts(iso: string) {
  const d = new Date(iso);
  return {
    date: format(d, "yyyy-MM-dd"),
    time: format(d, "HH:mm"),
  };
}

export function BookingForm({
  open,
  onClose,
  onSaved,
  rooms,
  users,
  editing,
  defaultRoomId,
  defaultDate,
}: Props) {
  const [roomId, setRoomId] = useState("");
  // PIC autocomplete: user terpilih dari daftar (null jika mengetik nama baru)
  const [pic, setPic] = useState<UserDTO | null>(null);
  const [picQuery, setPicQuery] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [start, setStart] = useState("09:00");
  const [end, setEnd] = useState("10:00");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // reset / isi form saat dibuka
  useEffect(() => {
    if (!open) return;
    setError("");
    if (editing) {
      const s = isoToParts(editing.startTime);
      const e = isoToParts(editing.endTime);
      const u = users.find((x) => x.id === editing.userId) ?? null;
      setRoomId(String(editing.roomId));
      setPic(u);
      setPicQuery(u?.name ?? "");
      setTitle(editing.title);
      setDescription(editing.description);
      setDate(s.date);
      setStart(s.time);
      setEnd(e.time);
    } else {
      setRoomId(defaultRoomId ? String(defaultRoomId) : "");
      setPic(null);
      setPicQuery("");
      setTitle("");
      setDescription("");
      setDate(defaultDate ?? format(new Date(), "yyyy-MM-dd"));
      setStart("09:00");
      setEnd("10:00");
    }
  }, [open, editing, defaultRoomId, defaultDate, users]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!roomId) return setError("Pilih ruangan terlebih dahulu.");
    const picNameTrim = picQuery.trim();
    if (!pic && !picNameTrim) return setError("Pilih atau ketik nama PIC.");
    if (!title.trim()) return setError("Judul meeting wajib diisi.");

    const startMin = toMinutes(start);
    const endMin = toMinutes(end);
    const openMin = OFFICE_START_HOUR * 60;
    const closeMin = OFFICE_END_HOUR * 60;

    if (endMin <= startMin) {
      return setError("Jam selesai harus lebih besar dari jam mulai.");
    }
    if (startMin < openMin || endMin > closeMin) {
      return setError(
        `Booking hanya dalam jam operasional ${fmtHour(OFFICE_START_HOUR)}–${fmtHour(OFFICE_END_HOUR)}.`,
      );
    }

    const startTime = toISOWithTimezone(date, start);
    const endTime = toISOWithTimezone(date, end);

    setSaving(true);
    try {
      // Resolusi PIC: pakai user terpilih; jika nama diketik & belum ada,
      // buat user baru agar muncul di daftar lain kali.
      let resolvedUserId: number;
      const existing =
        pic ??
        users.find(
          (u) => u.name.toLowerCase() === picNameTrim.toLowerCase(),
        ) ??
        null;
      if (existing) {
        resolvedUserId = existing.id;
      } else {
        const ures = await fetch("/api/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: picNameTrim }),
        });
        if (!ures.ok) {
          const data = (await ures.json().catch(() => ({}))) as {
            error?: string;
          };
          setError(data.error ?? "Gagal menambah PIC baru.");
          return;
        }
        const newUser = (await ures.json()) as { id: number };
        resolvedUserId = newUser.id;
      }

      const url = editing ? `/api/bookings/${editing.id}` : "/api/bookings";
      const method = editing ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomId: Number(roomId),
          userId: resolvedUserId,
          title,
          description,
          startTime,
          endTime,
        }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setError(data.error ?? "Gagal menyimpan booking.");
        return;
      }
      onSaved();
      onClose();
    } finally {
      setSaving(false);
    }
  }

  const picQ = picQuery.trim().toLowerCase();
  const filteredUsers = picQ
    ? users.filter((u) => u.name.toLowerCase().includes(picQ))
    : users;
  const picExactMatch = users.some((u) => u.name.toLowerCase() === picQ);

  return (
    <Transition show={open} as={Fragment}>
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
            <DialogPanel className="w-full max-w-lg rounded-xl border border-border bg-surface shadow-xl">
              <div className="flex items-center justify-between border-b border-border px-5 py-4">
                <DialogTitle className="text-base font-semibold">
                  {editing ? "Edit Booking" : "Booking Ruangan"}
                </DialogTitle>
                <button
                  onClick={onClose}
                  className="rounded-lg p-1 text-muted hover:bg-slate-100"
                >
                  <XIcon className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4 px-5 py-5">
                <div>
                  <Label>Judul Meeting</Label>
                  <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Masukkan Judul Meeting"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Ruangan</Label>
                    <Select
                      value={roomId}
                      onChange={(e) => setRoomId(e.target.value)}
                    >
                      <option value="">Pilih ruangan…</option>
                      {rooms.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <div>
                    <Label>PIC</Label>
                    <Combobox
                      value={pic}
                      onChange={(u: UserDTO | null) => {
                        setPic(u);
                        if (u) setPicQuery(u.name);
                      }}
                      immediate
                    >
                      <div className="relative">
                        <ComboboxInput
                          className={cn(fieldBase, "pr-9")}
                          placeholder="Cari atau ketik nama PIC…"
                          autoComplete="off"
                          displayValue={(u: UserDTO | null) =>
                            u?.name ?? picQuery
                          }
                          onChange={(e) => {
                            setPicQuery(e.target.value);
                            setPic(null);
                          }}
                        />
                        <ComboboxButton className="absolute inset-y-0 right-0 flex items-center pr-2.5 text-muted">
                          <ChevronDownIcon className="h-4 w-4" />
                        </ComboboxButton>
                        <ComboboxOptions className="absolute z-10 mt-1 max-h-56 w-full overflow-auto rounded-lg border border-border bg-white py-1 text-sm shadow-lg focus:outline-none">
                          {filteredUsers.map((u) => (
                            <ComboboxOption
                              key={u.id}
                              value={u}
                              className="group flex cursor-pointer items-center justify-between px-3 py-2 data-[focus]:bg-slate-100"
                            >
                              <span className="truncate">{u.name}</span>
                              <CheckIcon className="hidden h-4 w-4 text-accent group-data-[selected]:block" />
                            </ComboboxOption>
                          ))}
                          {picQuery.trim() && !picExactMatch && (
                            <div className="px-3 py-2 text-xs text-muted">
                              Simpan untuk menambah PIC baru:{" "}
                              <span className="font-medium text-foreground">
                                “{picQuery.trim()}”
                              </span>
                            </div>
                          )}
                          {filteredUsers.length === 0 &&
                            !picQuery.trim() && (
                              <div className="px-3 py-2 text-muted">
                                Belum ada PIC.
                              </div>
                            )}
                        </ComboboxOptions>
                      </div>
                    </Combobox>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label>Tanggal</Label>
                    <Input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Mulai</Label>
                    <Input
                      type="time"
                      value={start}
                      onChange={(e) => {
                        setStart(e.target.value)
                        console.log("START", e.target.value)
                      }
                        
                      }
                    />
                  </div>
                  <div>
                    <Label>Selesai</Label>
                    <Input
                      type="time"
                      value={end}
                      onChange={(e) => {
                        setEnd(e.target.value)
                        console.log("END", e.target.value)
                      }}
                    />
                  </div>
                </div>

                <div>
                  <Label>Catatan (opsional)</Label>
                  <Textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Agenda / keterangan tambahan"
                  />
                </div>

                {error && (
                  <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-danger">
                    {error}
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-1">
                  <Button type="button" variant="secondary" onClick={onClose}>
                    Batal
                  </Button>
                  <Button type="submit" disabled={saving}>
                    {saving ? "Menyimpan…" : editing ? "Simpan" : "Booking"}
                  </Button>
                </div>
              </form>
            </DialogPanel>
          </TransitionChild>
        </div>
      </Dialog>
    </Transition>
  );
}
