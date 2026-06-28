import { PageSkeleton } from "@/components/PageSkeleton";

export default function Loading() {
  return (
    <PageSkeleton
      title="Dashboard"
      description="Pantau status & jadwal ruang meeting hari ini"
      variant="grid"
      count={3}
      stats
    />
  );
}
