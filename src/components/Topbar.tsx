"use client";

import { format } from "date-fns";
import { id as localeId } from "date-fns/locale";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { SessionUser } from "@/lib/session";
import { MobileNav } from "./Sidebar";

function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

const roleLabel: Record<SessionUser["role"], string> = {
  admin: "Admin",
  booker: "Booker",
};

export function Topbar({ user }: { user: SessionUser }) {
  const router = useRouter();
  const [now, setNow] = useState<Date | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // dihitung di client untuk menghindari hydration mismatch
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 1_000);
    return () => clearInterval(t);
  }, []);

  // tutup dropdown saat klik di luar atau tekan Escape
  useEffect(() => {
    if (!menuOpen) return;
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") setMenuOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [menuOpen]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/login");
    router.refresh();
  }

  return (
    <header className="flex h-16 items-center justify-between border-b border-border bg-surface px-6 lg:px-8">
      <div className="flex items-center gap-2 md:hidden">
        <MobileNav role={user.role} />
        <Image src="/meetify.svg" alt="Meetify" width={28} height={28} />
        <span className="text-lg font-semibold tracking-tight">Meetify</span>
      </div>
      <div className="hidden text-sm text-muted md:block">
        {now ? format(now, "EEEE, d MMMM yyyy", { locale: localeId }) : " "}
      </div>
      <div className="flex items-center gap-3">
        <span className="text-sm font-medium tabular-nums text-foreground">
          {now ? format(now, "HH:mm:ss") : " "}
        </span>
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            aria-label="Menu pengguna"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-50 text-sm font-semibold text-accent transition-shadow hover:ring-2 hover:ring-accent/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
          >
            {initials(user.name)}
          </button>
          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-lg border border-border bg-surface shadow-lg"
            >
              <div className="border-b border-border px-4 py-3 leading-tight">
                <div className="text-sm font-medium text-foreground">{user.name}</div>
                <div className="text-xs text-muted">{roleLabel[user.role]}</div>
              </div>
              <button
                role="menuitem"
                onClick={handleLogout}
                className="block w-full px-4 py-2.5 text-left text-sm font-medium text-muted transition-colors hover:bg-slate-100 hover:text-foreground"
              >
                Keluar
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}