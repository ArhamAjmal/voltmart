"use client";

import * as React from "react";
import { Toaster } from "sonner";
import { SessionProvider } from "next-auth/react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider, useTheme } from "./theme-provider";
import { CommandPaletteProvider } from "@/components/search/command-palette";
import { StoreProvider } from "@/lib/store/StoreProvider";
import { QueryProvider } from "@/lib/query/QueryProvider";

function ThemedToaster() {
  const { theme } = useTheme();
  return (
    <Toaster
      position="bottom-right"
      theme={theme}
      toastOptions={{
        style: {
          background:
            theme === "light"
              ? "rgba(255,255,255,0.85)"
              : "rgba(19,19,27,0.92)",
          border:
            theme === "light"
              ? "1px solid rgba(15,23,42,0.08)"
              : "1px solid rgba(255,255,255,0.12)",
          backdropFilter: "blur(20px)",
          color: theme === "light" ? "#131b2e" : "#e4e1ed",
          borderRadius: "16px",
        },
      }}
    />
  );
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <StoreProvider>
        <QueryProvider>
          <ThemeProvider>
            <TooltipProvider delayDuration={120}>
              <CommandPaletteProvider>
                {children}
                <ThemedToaster />
              </CommandPaletteProvider>
            </TooltipProvider>
          </ThemeProvider>
        </QueryProvider>
      </StoreProvider>
    </SessionProvider>
  );
}
