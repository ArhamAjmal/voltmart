"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { useAppSelector } from "@/lib/store/hooks";
import { selectWishlistCount } from "@/lib/store/wishlist-slice";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function WishlistButton({ className }: { className?: string }) {
  const count = useAppSelector(selectWishlistCount);

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Link
          href="/wishlist"
          aria-label="Wishlist"
          className={
            "relative inline-flex h-9 w-9 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-[var(--c-glass)] hover:text-on-surface sm:h-10 sm:w-10 " +
            (className ?? "")
          }
        >
          <Heart className="h-[18px] w-[18px]" />
          {count > 0 && (
            <Badge
              variant="primary"
              className="pointer-events-none absolute right-0.5 top-0.5 h-4 min-w-4 justify-center px-1 text-[9px] leading-none"
            >
              {count > 99 ? "99+" : count}
            </Badge>
          )}
        </Link>
      </TooltipTrigger>
      <TooltipContent>Wishlist</TooltipContent>
    </Tooltip>
  );
}
