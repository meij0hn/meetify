"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import {
  CalendarIcon,
  ChartBarIcon,
  ChevronDownIcon,
  DoorIcon,
  GridIcon,
  MenuIcon,
  XIcon,
} from "./icons";
import type { ComponentType, SVGProps } from "react";
import Image from "next/image";
import type { UserRole } from "@/lib/session";

type Icon = ComponentType<SVGProps<SVGSVGElement>>;

type NavChild = { href: string; label: string };
type NavItem = {
  href: string;
  label: string;
  icon: Icon;
  adminOnly: boolean;
  children?: NavChild[];
};

const nav: NavItem[] = [
  { href: "/", label: "Dashboard", icon: GridIcon, adminOnly: false },
  { href: "/bookings", label: "Booking", icon: CalendarIcon, adminOnly: false },
  { href: "/rooms", label: "Ruangan", icon: DoorIcon, adminOnly: true },
  {
    href: "/reports",
    label: "Report",
    icon: ChartBarIcon,
    adminOnly: true,
    children: [
      { href: "/reports/bookings", label: "Report Booking" },
      { href: "/reports/rooms", label: "Report Ruangan" },
    ],
  },
];

const linkBase =
  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors";

function NavItems({
  role,
  pathname,
  onNavigate,
}: {
  role: UserRole;
  pathname: string;
  onNavigate?: () => void;
}) {
  const items = nav.filter((n) => !n.adminOnly || role === "admin");
  return (
    <>
      {items.map((item) =>
        item.children ? (
          <NavGroup
            key={item.href}
            item={item}
            pathname={pathname}
            onNavigate={onNavigate}
          />
        ) : (
          <NavLink
            key={item.href}
            href={item.href}
            icon={item.icon}
            label={item.label}
            onNavigate={onNavigate}
            active={
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href)
            }
          />
        ),
      )}
    </>
  );
}

export function Sidebar({ role }: { role: UserRole }) {
  const pathname = usePathname();

  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r border-border bg-surface md:flex">
      <div className="flex h-16 items-center gap-2 border-b border-border px-6">
        <Image src="/meetify.svg" alt="Meetify" width={28} height={28} />
        <span className="text-lg font-semibold tracking-tight">Meetify</span>
      </div>

      <nav className="flex flex-1 flex-col gap-1 p-3">
        <NavItems role={role} pathname={pathname} />
      </nav>

      <div className="border-t border-border p-4 text-xs text-muted">
        <div>
          Meetify v{process.env.NEXT_PUBLIC_APP_VERSION} ·{" "}
          <span className="font-mono">{process.env.NEXT_PUBLIC_APP_SHA}</span>
        </div>
        <div>Jadwal Ruang Meeting</div>
      </div>
    </aside>
  );
}

/** Tombol hamburger + drawer navigasi untuk layar HP (md ke bawah). */
export function MobileNav({ role }: { role: UserRole }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // kunci scroll body + tutup dengan Escape saat drawer terbuka
  useEffect(() => {
    if (!open) return;
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Buka menu navigasi"
        className="flex h-9 w-9 items-center justify-center rounded-lg text-muted transition-colors hover:bg-slate-100 hover:text-foreground md:hidden"
      >
        <MenuIcon className="h-5 w-5" />
      </button>

      <div
        className={cn(
          "fixed inset-0 z-50 md:hidden",
          open ? "pointer-events-auto" : "pointer-events-none",
        )}
        aria-hidden={!open}
      >
        <div
          className={cn(
            "absolute inset-0 bg-slate-900/40 transition-opacity duration-300 ease-out",
            open ? "opacity-100" : "opacity-0",
          )}
          onClick={() => setOpen(false)}
          aria-hidden="true"
        />
        <aside
          className={cn(
            "absolute inset-y-0 left-0 flex w-64 max-w-[80%] flex-col border-r border-border bg-surface shadow-xl transition-transform duration-300 ease-out",
            open ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <div className="flex h-16 items-center justify-between border-b border-border px-4">
            <div className="flex items-center gap-2">
              <Image src="/meetify.svg" alt="Meetify" width={28} height={28} />
              <span className="text-lg font-semibold tracking-tight">
                Meetify
              </span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Tutup menu"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-muted transition-colors hover:bg-slate-100 hover:text-foreground"
            >
              <XIcon className="h-5 w-5" />
            </button>
          </div>

          <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-3">
            <NavItems
              role={role}
              pathname={pathname}
              onNavigate={() => setOpen(false)}
            />
          </nav>
        </aside>
      </div>
    </>
  );
}

function NavLink({
  href,
  icon: Icon,
  label,
  active,
  onNavigate,
}: {
  href: string;
  icon: Icon;
  label: string;
  active: boolean;
  onNavigate?: () => void;
}) {
  return (
    <Link
      href={href}
      prefetch
      onClick={onNavigate}
      className={cn(
        linkBase,
        active
          ? "bg-indigo-50 text-accent"
          : "text-muted hover:bg-slate-100 hover:text-foreground",
      )}
    >
      <Icon className="h-[18px] w-[18px]" />
      {label}
    </Link>
  );
}

function NavGroup({
  item,
  pathname,
  onNavigate,
}: {
  item: NavItem;
  pathname: string;
  onNavigate?: () => void;
}) {
  const groupActive = pathname.startsWith(item.href);
  const [open, setOpen] = useState(groupActive);
  const Icon = item.icon;

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className={cn(
          linkBase,
          "w-full",
          groupActive
            ? "text-foreground"
            : "text-muted hover:bg-slate-100 hover:text-foreground",
        )}
      >
        <Icon className="h-[18px] w-[18px]" />
        <span className="flex-1 text-left">{item.label}</span>
        <ChevronDownIcon
          className={cn(
            "h-4 w-4 transition-transform",
            open ? "rotate-180" : "",
          )}
        />
      </button>

      {open && (
        <div className="mt-1 flex flex-col gap-1 pl-7">
          {item.children!.map((child) => {
            const active = pathname === child.href;
            return (
              <Link
                key={child.href}
                href={child.href}
                prefetch
                onClick={onNavigate}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-indigo-50 text-accent"
                    : "text-muted hover:bg-slate-100 hover:text-foreground",
                )}
              >
                {child.label}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
