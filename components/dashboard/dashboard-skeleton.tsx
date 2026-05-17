import { Skeleton } from "@/components/ui/skeleton";
import { Container } from "@/components/layout/container";

export function DashboardSkeleton({
  cards = 4,
  rows = 5,
}: {
  cards?: number;
  rows?: number;
}) {
  return (
    <Container className="py-8 lg:py-12">
      <div className="grid gap-8 lg:grid-cols-[260px_1fr] lg:gap-10">
        <aside className="hidden lg:block">
          <div className="rounded-[24px] border border-[var(--c-glass-border)] bg-[var(--c-glass)] p-3 backdrop-blur-xl">
            <Skeleton className="m-3 h-3 w-24" />
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="my-1 h-9 w-full rounded-xl" />
            ))}
          </div>
        </aside>
        <div className="flex flex-col gap-8">
          <header className="flex flex-col gap-3">
            <Skeleton className="h-10 w-72" />
            <Skeleton className="h-3 w-96 max-w-full" />
          </header>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: cards }).map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-[20px]" />
            ))}
          </div>
          <div className="flex flex-col gap-3">
            {Array.from({ length: rows }).map((_, i) => (
              <Skeleton key={i} className="h-20 rounded-2xl" />
            ))}
          </div>
        </div>
      </div>
    </Container>
  );
}
