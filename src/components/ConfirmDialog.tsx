"use client";

import {
  Dialog,
  DialogPanel,
  DialogTitle,
  Transition,
  TransitionChild,
} from "@headlessui/react";
import { Fragment, useRef, useState, type ReactNode } from "react";
import { Button } from "./ui";
import { AlertTriangleIcon } from "./icons";

type Props = {
  open: boolean;
  title: string;
  description?: string;
  /** label tombol konfirmasi (default "Hapus") */
  confirmLabel?: string;
  cancelLabel?: string;
  /** tampilkan tombol konfirmasi sebagai aksi berbahaya (merah) */
  danger?: boolean;
  /** konten tambahan (mis. input alasan) di bawah deskripsi */
  children?: ReactNode;
  onConfirm: () => void | Promise<void>;
  onClose: () => void;
};

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Hapus",
  cancelLabel = "Batal",
  danger = true,
  children,
  onConfirm,
  onClose,
}: Props) {
  const [loading, setLoading] = useState(false);
  const confirmRef = useRef<HTMLButtonElement>(null);

  async function handleConfirm() {
    setLoading(true);
    try {
      await onConfirm();
      onClose();
    } finally {
      setLoading(false);
    }
  }

  return (
    <Transition show={open} as={Fragment}>
      <Dialog
        onClose={loading ? () => {} : onClose}
        initialFocus={confirmRef}
        className="relative z-50"
      >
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
            <DialogPanel
              className="w-full max-w-sm rounded-xl border border-border bg-surface p-6 shadow-xl"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !loading) {
                  e.preventDefault();
                  void handleConfirm();
                }
              }}
            >
              <div className="flex gap-4">
                <div
                  className={
                    danger
                      ? "flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-50 text-danger"
                      : "flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-accent"
                  }
                >
                  <AlertTriangleIcon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <DialogTitle className="text-base font-semibold text-foreground">
                    {title}
                  </DialogTitle>
                  {description && (
                    <p className="mt-1 text-sm text-muted">{description}</p>
                  )}
                  {children && <div className="mt-3">{children}</div>}
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={onClose}
                  disabled={loading}
                >
                  {cancelLabel}
                </Button>
                <Button
                  ref={confirmRef}
                  type="button"
                  variant={danger ? "danger" : "primary"}
                  onClick={handleConfirm}
                  disabled={loading}
                >
                  {loading ? "Memproses…" : confirmLabel}
                </Button>
              </div>
            </DialogPanel>
          </TransitionChild>
        </div>
      </Dialog>
    </Transition>
  );
}
