"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  CalendarIcon,
  ChartBarIcon,
  ChevronDownIcon,
  DoorIcon,
  GridIcon,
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

export function Sidebar({ role }: { role: UserRole }) {
  const pathname = usePathname();
  const items = nav.filter((n) => !n.adminOnly || role === "admin");

  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r border-border bg-surface md:flex">
      <div className="flex h-16 items-center gap-2 border-b border-border px-6">
        <Image src="/meetify.svg" alt="Meetify" width={28} height={28} />
        <span className="text-lg font-semibold tracking-tight">Meetify</span>
      </div>

      <nav className="flex flex-1 flex-col gap-1 p-3">
        {items.map((item) =>
          item.children ? (
            <NavGroup key={item.href} item={item} pathname={pathname} />
          ) : (
            <NavLink
              key={item.href}
              href={item.href}
              icon={item.icon}
              label={item.label}
              active={
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href)
              }
            />
          ),
        )}
      </nav>

      <div className="border-t border-border p-4 text-xs text-muted">
        Meetify v1.0 · Jadwal Ruang Meeting
      </div>
    </aside>
  );
}

function NavLink({
  href,
  icon: Icon,
  label,
  active,
}: {
  href: string;
  icon: Icon;
  label: string;
  active: boolean;
}) {
  return (
    <Link
      href={href}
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
}: {
  item: NavItem;
  pathname: string;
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
