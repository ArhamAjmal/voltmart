"use client";

import { ShoppingBag } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { selectCartCount } from "@/lib/store/cart-slice";
import { setCartOpen } from "@/lib/store/ui-slice";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function CartButton() {
  const dispatch = useAppDispatch();
  const count = useAppSelector(selectCartCount);

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label="Open cart"
          onClick={() => dispatch(setCartOpen(true))}
          className="relative inline-flex h-9 w-9 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-[var(--c-glass)] hover:text-on-surface sm:h-10 sm:w-10"
        >
          <ShoppingBag className="h-[18px] w-[18px]" />
          {count > 0 && (
            <Badge
              variant="primary"
              className="pointer-events-none absolute right-0.5 top-0.5 h-4 min-w-4 justify-center px-1 text-[9px] leading-none"
            >
              {count > 99 ? "99+" : count}
            </Badge>
          )}
        </button>
      </TooltipTrigger>
      <TooltipContent>Cart</TooltipContent>
    </Tooltip>
  );
}
