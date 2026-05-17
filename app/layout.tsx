import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { ThemeScript } from "@/components/theme-provider";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { SkipLink } from "@/components/layout/skip-link";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://voltstore.local"),
  title: {
    default: "VoltStore — Premium gadgets, cinematic experience",
    template: "%s · VoltStore",
  },
  description:
    "VoltStore is a premium gadget marketplace — phones, laptops, audio, gaming and smart devices, presented like luxury hardware.",
  applicationName: "VoltStore",
  keywords: [
    "gadgets",
    "premium electronics",
    "smartphones",
    "laptops",
    "audio",
    "gaming",
    "VoltStore",
  ],
  authors: [{ name: "VoltStore" }],
  icons: {
    icon: "/favicon.ico",
  },
  openGraph: {
    title: "VoltStore — Premium gadgets, cinematic experience",
    description:
      "Discover the future of consumer technology, packaged like luxury hardware.",
    siteName: "VoltStore",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf8ff" },
    { media: "(prefers-color-scheme: dark)", color: "#080810" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-theme="light"
      className={`${spaceGrotesk.variable} ${inter.variable}`}
      suppressHydrationWarning
    >
      <head>
        <ThemeScript />
      </head>
      <body className="font-sans">
        <Providers>
          <SkipLink />
          <div className="relative z-[2] flex min-h-dvh flex-col">
            <Navbar />
            <main id="main" tabIndex={-1} className="flex-1 outline-none">
              {children}
            </main>
            <Footer />
          </div>
        </Providers>
      </body>
    </html>
  );
}
