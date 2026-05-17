import { Container } from "@/components/layout/container";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <Container className="py-10 lg:py-16">
      <div className="mb-10 flex flex-col gap-3">
        <Skeleton className="h-3 w-32" />
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-3 w-72" />
      </div>
      <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr]">
        <div className="flex flex-col gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-44 w-full rounded-[24px]" />
          ))}
        </div>
        <Skeleton className="h-[520px] w-full rounded-[20px]" />
      </div>
    </Container>
  );
}
