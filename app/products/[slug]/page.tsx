import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  Check,
  PackageCheck,
  ShieldCheck,
  Truck,
} from "lucide-react";

import { Container } from "@/components/layout/container";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

import { Price } from "@/components/store/price";
import { StarRating } from "@/components/store/star-rating";
import { ProductGallery } from "@/components/store/product-gallery";
import { ProductPurchase } from "@/components/store/product-purchase";
import { SpecsTable } from "@/components/store/specs-table";
import { ProductGrid } from "@/components/store/product-grid";

import { getProductBySlug, getRelatedProducts } from "@/lib/data/products";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product not found" };
  return {
    title: product.name,
    description: product.description.slice(0, 160),
    openGraph: {
      title: product.name,
      description: product.description.slice(0, 160),
      images: product.images.map((i) => ({ url: i.url, alt: i.alt ?? product.name })),
    },
  };
}

export default async function ProductPage({ params }: PageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const related = await getRelatedProducts(product.id, product.categoryId, 4);

  const inStock = product.stock > 0;

  return (
    <Container className="py-10 lg:py-16">
      {/* Breadcrumb */}
      <nav className="mb-8 text-xs text-on-surface-variant/70">
        <Link href="/shop" className="hover:text-on-surface">
          Shop
        </Link>
        <span className="px-2">/</span>
        <Link href={`/shop?category=${product.category.slug}`} className="hover:text-on-surface">
          {product.category.name}
        </Link>
        <span className="px-2">/</span>
        <span className="text-on-surface">{product.name}</span>
      </nav>

      <div className="grid gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
        <ProductGallery
          seed={product.slug}
          images={product.images.map((i) => ({ id: i.id, url: i.url, alt: i.alt }))}
          name={product.name}
          badge={product.badge}
        />

        {/* Buy box */}
        <div className="flex flex-col gap-7">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <Badge variant="primary">{product.brand.name}</Badge>
              <Badge variant={inStock ? "tertiary" : "danger"}>
                {inStock ? "In stock" : "Sold out"}
              </Badge>
            </div>
            <h1 className="font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              {product.name}
            </h1>
            <StarRating rating={product.rating} reviewCount={product.reviewCount} size="md" />
          </div>

          <Price amount={product.price} compareAt={product.comparePrice} size="lg" />

          <p className="text-sm leading-relaxed text-on-surface-variant/90">
            {product.description}
          </p>

          <ProductPurchase
            product={{
              id: product.id,
              slug: product.slug,
              name: product.name,
              price: product.price,
              comparePrice: product.comparePrice,
              brand: product.brand,
              stock: product.stock,
              imageUrl: product.images[0]?.url,
            }}
            variants={product.variants.map((v) => ({
              id: v.id,
              type: v.type,
              value: v.value,
              hex: v.hex,
              stock: v.stock,
              price: v.price,
            }))}
          />

          {/* Trust strip */}
          <ul className="grid gap-3 rounded-[20px] border border-[var(--c-glass-border)] bg-[var(--c-glass)] p-5 sm:grid-cols-3">
            <TrustItem icon={<Truck className="h-4 w-4" />} label="Free 48h dispatch" />
            <TrustItem icon={<ShieldCheck className="h-4 w-4" />} label="2-year warranty" />
            <TrustItem icon={<PackageCheck className="h-4 w-4" />} label="Easy 30-day returns" />
          </ul>
        </div>
      </div>

      {/* Tabs — specs / reviews */}
      <section className="mt-20">
        <Tabs defaultValue="specs">
          <TabsList>
            <TabsTrigger value="specs">Specifications</TabsTrigger>
            <TabsTrigger value="reviews">
              Reviews ({product.reviewCount})
            </TabsTrigger>
            <TabsTrigger value="shipping">Shipping</TabsTrigger>
          </TabsList>
          <TabsContent value="specs">
            <SpecsTable specs={product.specs as Record<string, unknown>} />
          </TabsContent>
          <TabsContent value="reviews">
            {product.reviews.length === 0 ? (
              <Card>
                <p className="text-sm text-on-surface-variant/80">
                  No reviews yet. Be the first to share your experience.
                </p>
              </Card>
            ) : (
              <ul className="grid gap-4 md:grid-cols-2">
                {product.reviews.map((r) => {
                  const initials =
                    `${r.user.firstName ?? ""}${r.user.lastName ?? ""}`
                      .replace(/\s/g, "")
                      .slice(0, 2)
                      .toUpperCase() || "VS";
                  return (
                    <li key={r.id}>
                      <Card>
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <Avatar>
                              {r.user.image && <AvatarImage src={r.user.image} alt="" />}
                              <AvatarFallback>{initials}</AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="text-sm font-semibold">
                                {[r.user.firstName, r.user.lastName].filter(Boolean).join(" ") ||
                                  "VoltStore customer"}
                              </p>
                              {r.verified && (
                                <p className="inline-flex items-center gap-1 text-[11px] text-tertiary">
                                  <Check className="h-3 w-3" /> Verified buyer
                                </p>
                              )}
                            </div>
                          </div>
                          <StarRating rating={r.rating} size="xs" />
                        </div>
                        {r.title && (
                          <p className="mt-3 font-display text-sm font-semibold">{r.title}</p>
                        )}
                        <p className="mt-2 text-sm leading-relaxed text-on-surface-variant/85">
                          {r.body}
                        </p>
                      </Card>
                    </li>
                  );
                })}
              </ul>
            )}
          </TabsContent>
          <TabsContent value="shipping">
            <Card>
              <p className="text-sm leading-relaxed text-on-surface-variant/85">
                Express dispatched within 48 hours. Free shipping on orders over
                $99. Insured worldwide delivery in 3–7 business days. Returns
                accepted within 30 days, no questions asked.
              </p>
            </Card>
          </TabsContent>
        </Tabs>
      </section>

      {/* Related */}
      {related.length > 0 && (
        <section className="mt-20">
          <div className="mb-8 flex items-end justify-between gap-4">
            <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
              You may also like
            </h2>
            <Link
              href={`/shop?category=${product.category.slug}`}
              className="text-sm text-primary hover:underline"
            >
              See more in {product.category.name}
            </Link>
          </div>
          <ProductGrid products={related} />
        </section>
      )}
    </Container>
  );
}

function TrustItem({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <li className="flex items-center gap-2.5 text-xs text-on-surface-variant">
      <span className="text-primary">{icon}</span>
      {label}
    </li>
  );
}
