import { DashboardSkeleton } from "@/components/dashboard/dashboard-skeleton";

export default function Loading() {
  return <DashboardSkeleton cards={4} rows={4} />;
}
