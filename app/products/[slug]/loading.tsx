import { Container } from "@/components/layout/container";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <Container className="py-10 lg:py-16">
      <Skeleton className="mb-8 h-3 w-64" />
      <div className="grid gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
        <Skeleton className="aspect-[5/4] w-full rounded-[28px]" />
        <div className="flex flex-col gap-6">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-24 w-full rounded-2xl" />
          <Skeleton className="h-12 w-full rounded-full" />
        </div>
      </div>
    </Container>
  );
}
