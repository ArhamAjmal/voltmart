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
          className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-[var(--c-glass)] hover:text-on-surface"
        >
          <ShoppingBag className="h-[18px] w-[18px]" />
          {count > 0 && (
            <Badge
              variant="primary"
              className="absolute -right-1 -top-1 h-5 min-w-5 justify-center px-1 text-[10px]"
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
