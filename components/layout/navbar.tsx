"use client";

import * as React from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { Logo } from "./logo";
import { Container } from "./container";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { CartButton } from "@/components/cart/cart-button";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { WishlistButton } from "@/components/wishlist/wishlist-button";
import { MobileMenu } from "./mobile-menu";
import { ThemeToggle } from "@/components/theme-toggle";
import { SearchTrigger } from "@/components/search/command-palette";
import { UserMenu } from "@/components/auth/user-menu";
import { cn } from "@/lib/utils";

// Categories/Deals/About land as dedicated pages in later phases — kept out
// of the visible nav until they exist to avoid 404s.
const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/shop?featured=true", label: "Flagships" },
  { href: "/shop?sort=price-asc", label: "Deals" },
];

export function Navbar() {
  const [scrolled, setScrolled] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full transition-all duration-500",
        scrolled
          ? "border-b border-[var(--c-glass-border)] bg-[color-mix(in_srgb,var(--c-void)_75%,transparent)] backdrop-blur-xl backdrop-saturate-150"
          : "bg-transparent"
      )}
    >
      <Container className="flex h-16 items-center justify-between gap-6 lg:h-20">
        <div className="flex items-center gap-8">
          <Logo />
          <nav className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="group relative rounded-full px-3 py-2 text-sm font-medium text-on-surface-variant transition-colors hover:text-on-surface"
              >
                {link.label}
                <span className="pointer-events-none absolute inset-x-3 -bottom-px h-px scale-x-0 bg-[linear-gradient(90deg,transparent,#fda9ff,#3cd7ff,transparent)] transition-transform duration-300 group-hover:scale-x-100" />
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />

          <Tooltip>
            <TooltipTrigger asChild>
              <SearchTrigger
                aria-label="Search"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-[var(--c-glass)] hover:text-on-surface"
              >
                <Search className="h-[18px] w-[18px]" />
              </SearchTrigger>
            </TooltipTrigger>
            <TooltipContent>Search · ⌘K</TooltipContent>
          </Tooltip>

          <WishlistButton className="hidden sm:inline-flex" />
          <CartButton />

          <UserMenu />

          <MobileMenu links={NAV_LINKS} />
        </div>
      </Container>
      <CartDrawer />
    </header>
  );
}
