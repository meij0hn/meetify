import { Card, PageHeader } from "./ui";

/**
 * Skeleton placeholder untuk `loading.tsx` tiap route. Judul halaman langsung
 * tampil saat navigasi sehingga halaman terasa segera berganti, sementara
 * konten utama diisi kartu ber-`animate-pulse` selama data dimuat.
 */
export function PageSkeleton({
  title,
  description,
  variant = "list",
  count = 4,
  stats = false,
}: {
  title: string;
  description?: string;
  variant?: "list" | "grid";
  count?: number;
  stats?: boolean;
}) {
  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader title={title} description={description} />

      {stats && (
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i} className="h-[88px] animate-pulse bg-slate-50">
              <span className="sr-only">Memuat…</span>
            </Card>
          ))}
        </div>
      )}

      {variant === "grid" ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: count }).map((_, i) => (
            <Card key={i} className="h-52 animate-pulse bg-slate-50">
              <span className="sr-only">Memuat…</span>
            </Card>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {Array.from({ length: count }).map((_, i) => (
            <Card key={i} className="h-20 animate-pulse bg-slate-50">
              <span className="sr-only">Memuat…</span>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
