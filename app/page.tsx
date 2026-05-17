import Link from "next/link";
import { ArrowRight, Flame } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Hero } from "@/components/store/hero";
import { ProductGrid } from "@/components/store/product-grid";
import { CategoryTile } from "@/components/store/category-tile";
import { Testimonials } from "@/components/store/testimonials";
import { Newsletter } from "@/components/store/newsletter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Reveal } from "@/components/motion/reveal";
import { getFeaturedProducts, listProducts } from "@/lib/data/products";
import { getAllCategories } from "@/lib/data/taxonomy";

// Storefront re-renders every 5 minutes
export const revalidate = 300;

export default async function Home() {
  const [featured, dealsResult, categories] = await Promise.all([
    getFeaturedProducts(6),
    listProducts({ sort: "price-asc", limit: 4 }),
    getAllCategories(),
  ]);

  // The hero showcases whichever product is currently marked Featured in
  // Admin → Products. Toggle the "Featured" flag on a product to swap it.
  const heroProduct = featured[0]
    ? {
        name: featured[0].name,
        slug: featured[0].slug,
        price: featured[0].price,
        comparePrice: featured[0].comparePrice,
        stock: featured[0].stock,
        badge: featured[0].badge,
        imageUrl: featured[0].images?.[0]?.url ?? null,
        imageAlt: featured[0].images?.[0]?.alt ?? featured[0].name,
      }
    : null;

  return (
    <Container className="flex flex-col gap-32 pb-24">
      <Hero product={heroProduct} />

      {/* Featured */}
      <Reveal as="section">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-3">
            <Badge variant="primary" className="w-fit">Featured</Badge>
            <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              Flagships of the season
            </h2>
            <p className="max-w-md text-sm text-on-surface-variant/80">
              Hand-picked hardware that defined the year. Premium silicon,
              premium materials, premium experience.
            </p>
          </div>
          <Button asChild variant="glass" size="sm">
            <Link href="/shop?featured=true">
              View all
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
        <ProductGrid products={featured} priorityCount={4} />
      </Reveal>

      {/* Categories */}
      <Reveal as="section">
        <div className="mb-10 flex flex-col gap-3">
          <Badge className="w-fit">Browse the showroom</Badge>
          <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Every category, curated.
          </h2>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
          {categories.map((c) => (
            <CategoryTile
              key={c.id}
              slug={c.slug}
              name={c.name}
              icon={c.icon}
              count={c._count.products}
            />
          ))}
        </div>
      </Reveal>

      {/* Flash sale */}
      <Reveal as="section" className="relative overflow-hidden rounded-[28px] glass-strong p-8 sm:p-12">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-20 -top-10 h-72 w-72 rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--c-primary-container)_55%,transparent),transparent_70%)] blur-2xl"
        />
        <div className="relative grid gap-8 lg:grid-cols-[1.2fr_1fr]">
          <div className="flex flex-col items-start gap-4">
            <Badge variant="primary" className="gap-2">
              <Flame className="h-3.5 w-3.5" />
              Flash sale · 48 hours left
            </Badge>
            <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              Up to 25% off curated essentials
            </h2>
            <p className="max-w-md text-sm text-on-surface-variant/80">
              Limited stock on the gear our team is using right now. When it&apos;s gone,
              it&apos;s gone — no waitlist drama.
            </p>
            <Button asChild size="lg">
              <Link href="/shop?sort=price-asc">
                Shop the sale
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
          <ProductGrid
            products={dealsResult.products}
            className="grid-cols-2 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2"
          />
        </div>
      </Reveal>

      <Reveal>
        <Testimonials />
      </Reveal>
      <Reveal>
        <Newsletter />
      </Reveal>
    </Container>
  );
}
