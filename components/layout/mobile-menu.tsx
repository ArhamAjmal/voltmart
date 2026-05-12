"use client";

import * as React from "react";
import Link from "next/link";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Logo } from "./logo";

interface MobileMenuProps {
  links: { href: string; label: string }[];
}

export function MobileMenu({ links }: MobileMenuProps) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Open menu"
          className="lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="flex flex-col gap-8 pt-8">
        <SheetHeader>
          <Logo />
          <SheetTitle className="sr-only">Navigation</SheetTitle>
        </SheetHeader>
        <nav className="flex flex-col gap-1">
          {links.map((link) => (
            <SheetClose asChild key={link.href}>
              <Link
                href={link.href}
                className="flex items-center justify-between rounded-xl px-4 py-3 text-base font-medium text-on-surface-variant transition-colors hover:bg-[var(--c-glass)] hover:text-on-surface"
              >
                {link.label}
                <span aria-hidden className="text-xs text-on-surface-variant/60">
                  →
                </span>
              </Link>
            </SheetClose>
          ))}
        </nav>
        <div className="mt-auto flex flex-col gap-3">
          <Button asChild variant="primary" size="lg">
            <Link href="/signup">Create account</Link>
          </Button>
          <Button asChild variant="glass" size="lg">
            <Link href="/login">Sign in</Link>
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
