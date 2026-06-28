import { PageSkeleton } from "@/components/PageSkeleton";

export default function Loading() {
  return (
    <PageSkeleton
      title="Ruangan"
      description="Kelola daftar ruang meeting & fasilitasnya"
      variant="grid"
      count={6}
    />
  );
}
