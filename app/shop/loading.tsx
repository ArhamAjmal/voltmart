import { Container } from "@/components/layout/container";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductGridSkeleton } from "@/components/store/product-card-skeleton";

export default function Loading() {
  return (
    <Container className="py-12 lg:py-16">
      <div className="mb-10 flex flex-col gap-3">
        <Skeleton className="h-3 w-32" />
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-3 w-56" />
      </div>
      <div className="grid gap-10 lg:grid-cols-[260px_1fr]">
        <div className="hidden flex-col gap-6 lg:flex">
          <Skeleton className="h-40 w-full rounded-2xl" />
          <Skeleton className="h-40 w-full rounded-2xl" />
        </div>
        <div className="flex flex-col gap-6">
          <Skeleton className="h-10 w-40 self-end" />
          <ProductGridSkeleton count={8} />
        </div>
      </div>
    </Container>
  );
}
