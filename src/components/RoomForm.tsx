"use client";

import {
  Dialog,
  DialogPanel,
  DialogTitle,
  Transition,
  TransitionChild,
} from "@headlessui/react";
import { Fragment, useEffect, useState } from "react";
import { Button, Input, Label } from "./ui";
import { XIcon } from "./icons";
import { cn } from "@/lib/utils";
import type { RoomDTO } from "@/lib/types";

const COLORS = [
  "#4f46e5",
  "#0891b2",
  "#16a34a",
  "#d97706",
  "#db2777",
  "#7c3aed",
];

type Props = {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  editing?: RoomDTO | null;
};

export function RoomForm({ open, onClose, onSaved, editing }: Props) {
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [capacity, setCapacity] = useState("4");
  const [facilities, setFacilities] = useState("");
  const [color, setColor] = useState(COLORS[0]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError("");
    if (editing) {
      setName(editing.name);
      setLocation(editing.location);
      setCapacity(String(editing.capacity));
      setFacilities(editing.facilities.join(", "));
      setColor(editing.color);
    } else {
      setName("");
      setLocation("");
      setCapacity("4");
      setFacilities("");
      setColor(COLORS[0]);
    }
  }, [open, editing]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setError("Nama ruangan wajib diisi.");
    setSaving(true);
    try {
      const url = editing ? `/api/rooms/${editing.id}` : "/api/rooms";
      const res = await fetch(url, {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          location,
          capacity: Number(capacity),
          facilities: facilities
            .split(",")
            .map((f) => f.trim())
            .filter(Boolean),
          color,
          isActive: true,
        }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setError(data.error ?? "Gagal menyimpan ruangan.");
        return;
      }
      onSaved();
      onClose();
    } finally {
      setSaving(false);
    }
  }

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
            <DialogPanel className="w-full max-w-md rounded-xl border border-border bg-surface shadow-xl">
              <div className="flex items-center justify-between border-b border-border px-5 py-4">
                <DialogTitle className="text-base font-semibold">
                  {editing ? "Edit Ruangan" : "Tambah Ruangan"}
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
                  <Label>Nama Ruangan</Label>
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Masukkan Nama Ruangan"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Lokasi</Label>
                    <Input
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="Lantai 3"
                    />
                  </div>
                  <div>
                    <Label>Kapasitas</Label>
                    <Input
                      type="number"
                      min={1}
                      value={capacity}
                      onChange={(e) => setCapacity(e.target.value)}
                    />
                  </div>
                </div>
                <div>
                  <Label>Fasilitas (pisah dengan koma)</Label>
                  <Input
                    value={facilities}
                    onChange={(e) => setFacilities(e.target.value)}
                    placeholder="Proyektor, TV, Whiteboard"
                  />
                </div>
                <div>
                  <Label>Warna Identitas</Label>
                  <div className="flex gap-2">
                    {COLORS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setColor(c)}
                        style={{ backgroundColor: c }}
                        className={cn(
                          "h-8 w-8 rounded-full transition-transform",
                          color === c
                            ? "ring-2 ring-offset-2 ring-slate-400 scale-110"
                            : "hover:scale-105",
                        )}
                        aria-label={`Warna ${c}`}
                      />
                    ))}
                  </div>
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
                    {saving ? "Menyimpan…" : "Simpan"}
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
