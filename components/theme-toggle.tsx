"use client";

import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useTheme } from "./theme-provider";

export function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const isLight = theme === "light";

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label={isLight ? "Switch to dark mode" : "Switch to light mode"}
          onClick={toggle}
          className="relative overflow-hidden"
        >
          <Sun
            className={`absolute h-[18px] w-[18px] transition-all duration-500 ease-[var(--ease-out-expo)] ${
              isLight ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-50 opacity-0"
            }`}
          />
          <Moon
            className={`absolute h-[18px] w-[18px] transition-all duration-500 ease-[var(--ease-out-expo)] ${
              isLight ? "rotate-90 scale-50 opacity-0" : "rotate-0 scale-100 opacity-100"
            }`}
          />
        </Button>
      </TooltipTrigger>
      <TooltipContent>{isLight ? "Dark mode" : "Light mode"}</TooltipContent>
    </Tooltip>
  );
}
