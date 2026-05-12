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
            "relative inline-flex h-10 w-10 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-[var(--c-glass)] hover:text-on-surface " +
            (className ?? "")
          }
        >
          <Heart className="h-[18px] w-[18px]" />
          {count > 0 && (
            <Badge
              variant="primary"
              className="absolute -right-1 -top-1 h-5 min-w-5 justify-center px-1 text-[10px]"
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
