"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  PageHeader,
} from "@/components/ui";
import { RoomForm } from "@/components/RoomForm";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import {
  DoorIcon,
  MapPinIcon,
  PencilIcon,
  PlusIcon,
  TrashIcon,
  UsersIcon,
} from "@/components/icons";
import type { RoomDTO } from "@/lib/types";

export default function RoomsPage() {
  const [rooms, setRooms] = useState<RoomDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<RoomDTO | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<RoomDTO | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const r = await fetch("/api/rooms").then((x) => x.json() as Promise<RoomDTO[]>);
    setRooms(r);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function remove(id: number) {
    await fetch(`/api/rooms/${id}`, { method: "DELETE" });
    load();
  }

  function openNew() {
    setEditing(null);
    setFormOpen(true);
  }
  function openEdit(room: RoomDTO) {
    setEditing(room);
    setFormOpen(true);
  }

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        title="Ruangan"
        description="Kelola daftar ruang meeting & fasilitasnya"
        action={
          <Button onClick={openNew}>
            <PlusIcon className="h-4 w-4" /> Tambah Ruangan
          </Button>
        }
      />

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {[1, 2].map((i) => (
            <Card key={i} className="h-32 animate-pulse bg-slate-50">
              <span className="sr-only">Memuat…</span>
            </Card>
          ))}
        </div>
      ) : rooms.length === 0 ? (
        <EmptyState
          icon={<DoorIcon className="h-10 w-10" />}
          title="Belum ada ruangan"
          description="Tambahkan ruang meeting pertama untuk mulai menerima booking."
          action={
            <Button onClick={openNew}>
              <PlusIcon className="h-4 w-4" /> Tambah Ruangan
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {rooms.map((room) => (
            <Card key={room.id} className="p-5">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <span
                    className="h-10 w-1.5 rounded-full"
                    style={{ backgroundColor: room.color }}
                  />
                  <div>
                    <h3 className="font-semibold text-foreground">
                      {room.name}
                    </h3>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-muted">
                      <MapPinIcon className="h-3.5 w-3.5" />
                      {room.location || "—"}
                    </p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => openEdit(room)}
                    aria-label="Edit"
                  >
                    <PencilIcon className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setDeleteTarget(room)}
                    aria-label="Hapus"
                    className="text-danger hover:bg-red-50"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <Badge tone="neutral">
                  <UsersIcon className="h-3.5 w-3.5" /> {room.capacity} orang
                </Badge>
                {room.facilities.map((f) => (
                  <Badge key={f} tone="neutral">
                    {f}
                  </Badge>
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}

      <RoomForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSaved={load}
        editing={editing}
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Hapus ruangan ini?"
        description={
          deleteTarget
            ? `"${deleteTarget.name}" akan dihapus beserta semua booking terkait. Tindakan ini tidak bisa dibatalkan.`
            : undefined
        }
        confirmLabel="Hapus Ruangan"
        onConfirm={async () => {
          if (deleteTarget) await remove(deleteTarget.id);
        }}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
