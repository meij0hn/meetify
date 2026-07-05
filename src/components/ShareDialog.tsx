"use client";

import {
  Dialog,
  DialogPanel,
  DialogTitle,
  Transition,
  TransitionChild,
} from "@headlessui/react";
import { Fragment, useEffect, useState } from "react";
import { format, parseISO } from "date-fns";
import { id as localeId } from "date-fns/locale";
import { Button, Input } from "./ui";
import { ShareIcon } from "./icons";

type Props = {
  open: boolean;
  onClose: () => void;
  /** tanggal timeline yang dibagikan (yyyy-MM-dd) */
  date?: string;
};

export function ShareDialog({ open, onClose, date }: Props) {
  const dateLabel = date
    ? format(parseISO(`${date}T00:00:00`), "EEEE, d MMMM yyyy", {
        locale: localeId,
      })
    : null;
  const [loading, setLoading] = useState(true);
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Buat link baru setiap kali dialog dibuka.
  useEffect(() => {
    if (!open) return;
    let active = true;
    setLoading(true);
    setError(null);
    setCopied(false);
    setUrl("");

    (async () => {
      try {
        const res = await fetch("/api/share", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ date }),
        });
        if (!res.ok) throw new Error("Gagal membuat link");
        const data = (await res.json()) as { url: string };
        if (active) setUrl(`${window.location.origin}${data.url}`);
      } catch {
        if (active) setError("Gagal membuat link share. Coba lagi.");
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [open, date]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // abaikan: pengguna bisa salin manual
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
            <DialogPanel className="w-full max-w-md rounded-xl border border-border bg-surface p-6 shadow-xl">
              <div className="flex gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-accent">
                  <ShareIcon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <DialogTitle className="text-base font-semibold text-foreground">
                    Bagikan Timeline
                  </DialogTitle>
                  <p className="mt-1 text-sm text-muted">
                    Siapa pun dengan link ini dapat melihat jadwal
                    {dateLabel ? ` ${dateLabel}` : " hari ini"} tanpa perlu
                    login. Link berlaku 1 hari.
                  </p>
                </div>
              </div>

              <div className="mt-5">
                {error ? (
                  <p className="text-sm text-danger">{error}</p>
                ) : (
                  <div className="flex gap-2">
                    <Input
                      readOnly
                      value={loading ? "Membuat link…" : url}
                      onFocus={(e) => e.currentTarget.select()}
                    />
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={copy}
                      disabled={loading || !url}
                    >
                      {copied ? "Tersalin" : "Salin"}
                    </Button>
                  </div>
                )}
              </div>

              <div className="mt-6 flex justify-end">
                <Button type="button" variant="secondary" onClick={onClose}>
                  Tutup
                </Button>
              </div>
            </DialogPanel>
          </TransitionChild>
        </div>
      </Dialog>
    </Transition>
  );
}
