import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <Container className="flex min-h-[70vh] flex-col items-center justify-center py-20 text-center">
      <p className="font-display text-[160px] font-bold leading-none tracking-tighter">
        <span className="text-gradient-brand">404</span>
      </p>
      <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
        This page slipped through the void.
      </h1>
      <p className="mt-3 max-w-md text-sm text-on-surface-variant/80">
        The page you&apos;re looking for doesn&apos;t exist — or it was retired
        with last season&apos;s flagship. Try the storefront or search instead.
      </p>
      <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
        <Button asChild size="lg">
          <Link href="/">
            Back home
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
        <Button asChild size="lg" variant="glass">
          <Link href="/shop">
            <Search className="h-4 w-4" />
            Browse all products
          </Link>
        </Button>
      </div>
    </Container>
  );
}
