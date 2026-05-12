"use client";

import * as React from "react";
import Link from "next/link";
import { signIn, signOut, useSession } from "next-auth/react";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Package,
  ShieldCheck,
  User,
} from "lucide-react";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import { useAppDispatch } from "@/lib/store/hooks";
import { clearCart } from "@/lib/store/cart-slice";
import { clearWishlist } from "@/lib/store/wishlist-slice";

export function UserMenu() {
  const { data: session, status } = useSession();

  // Remount the inner menu whenever the active user id changes so no stale
  // avatar / name / dropdown state can survive a sign-out → sign-in swap.
  const userKey = session?.user?.id ?? "anon";

  if (status === "loading") {
    return <Skeleton className="hidden h-10 w-10 rounded-full md:block" />;
  }

  if (!session?.user) {
    return (
      <Button
        asChild
        variant="glass"
        size="sm"
        className="hidden md:inline-flex"
      >
        <Link href="/login">
          <User className="h-4 w-4" />
          Sign in
        </Link>
      </Button>
    );
  }

  return <SignedInMenu key={userKey} user={session.user} />;
}

interface SessionUser {
  id?: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role?: "USER" | "ADMIN";
}

function SignedInMenu({ user }: { user: SessionUser }) {
  const dispatch = useAppDispatch();
  const [open, setOpen] = React.useState(false);
  const rootRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const initials =
    (user.name ?? user.email ?? "VS")
      .split(/\s+/)
      .map((s) => s.charAt(0))
      .slice(0, 2)
      .join("")
      .toUpperCase() || "VS";

  const handleSignOut = async () => {
    setOpen(false);
    // Wipe local user-specific state so the next account doesn't inherit it
    dispatch(clearCart());
    dispatch(clearWishlist());
    // signOut without redirect, then full hard reload to drop every cache
    await signOut({ redirect: false });
    window.location.assign("/");
  };

  return (
    <div ref={rootRef} className="relative hidden md:block">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-2 rounded-full border border-[var(--c-glass-border)] bg-[var(--c-glass)] py-1 pl-1 pr-3 text-sm text-on-surface backdrop-blur-xl transition-colors hover:border-[var(--c-glass-border-strong)]"
      >
        <Avatar className="h-8 w-8">
          {user.image && <AvatarImage src={user.image} alt="" />}
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>
        <span className="max-w-[120px] truncate font-medium">
          {user.name?.split(" ")[0] ?? user.email?.split("@")[0]}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-on-surface-variant/70 transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-[calc(100%+8px)] z-50 w-64 overflow-hidden rounded-2xl border border-[var(--c-glass-border-strong)] bg-[var(--c-overlay-surface)] p-2 shadow-[var(--shadow-card)] backdrop-blur-2xl"
        >
          <div className="flex items-center gap-3 rounded-xl px-3 py-2.5">
            <Avatar className="h-10 w-10">
              {user.image && <AvatarImage src={user.image} alt="" />}
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">
                {user.name ?? "VoltStore customer"}
              </p>
              <p className="truncate text-xs text-on-surface-variant/70">
                {user.email}
              </p>
            </div>
          </div>

          <div className="my-1 h-px bg-[var(--c-glass-border)]" />

          <MenuLink
            href="/dashboard"
            icon={<LayoutDashboard className="h-4 w-4" />}
            onClick={() => setOpen(false)}
          >
            Dashboard
          </MenuLink>
          <MenuLink
            href="/dashboard/orders"
            icon={<Package className="h-4 w-4" />}
            onClick={() => setOpen(false)}
          >
            My orders
          </MenuLink>
          <MenuLink
            href="/account"
            icon={<User className="h-4 w-4" />}
            onClick={() => setOpen(false)}
          >
            Profile & addresses
          </MenuLink>

          {user.role === "ADMIN" && (
            <>
              <div className="my-1 h-px bg-[var(--c-glass-border)]" />
              <MenuLink
                href="/admin"
                icon={<ShieldCheck className="h-4 w-4" />}
                onClick={() => setOpen(false)}
              >
                Admin panel
              </MenuLink>
            </>
          )}

          <div className="my-1 h-px bg-[var(--c-glass-border)]" />
          <button
            type="button"
            role="menuitem"
            onClick={handleSignOut}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-on-surface-variant transition-colors hover:bg-[var(--c-glass)] hover:text-error"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}

function MenuLink({
  href,
  icon,
  onClick,
  children,
}: {
  href: string;
  icon: React.ReactNode;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      role="menuitem"
      className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-on-surface-variant transition-colors hover:bg-[var(--c-glass)] hover:text-on-surface"
    >
      <span className="text-on-surface-variant/70">{icon}</span>
      {children}
    </Link>
  );
}

export { signIn };
