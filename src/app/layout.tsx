import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Sidebar } from "@/components/Sidebar";
import { Topbar } from "@/components/Topbar";
import { getSession } from "@/lib/auth";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Meetify — Jadwal Ruang Meeting",
  description: "Aplikasi penjadwalan & booking ruang meeting kantor",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const session = await getSession();

  return (
    <html lang="id" className={inter.variable}>
      <body
        className="min-h-screen bg-background text-foreground antialiased"
        suppressHydrationWarning
      >
        {session ? (
          <div className="flex min-h-screen">
            <Sidebar role={session.role} />
            <div className="flex min-w-0 flex-1 flex-col">
              <Topbar user={session} />
              <main className="flex-1 px-6 py-6 lg:px-8">{children}</main>
            </div>
          </div>
        ) : (
          // halaman tanpa session (mis. /login) tampil tanpa shell
          children
        )}
      </body>
    </html>
  );
}