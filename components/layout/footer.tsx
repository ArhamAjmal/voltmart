import Link from "next/link";
import { Globe, Mail, MessageCircle, Send } from "lucide-react";
import { Container } from "./container";
import { Logo } from "./logo";

const SECTIONS = [
  {
    title: "Shop",
    links: [
      { href: "/shop", label: "All products" },
      { href: "/categories/phones", label: "Phones" },
      { href: "/categories/laptops", label: "Laptops" },
      { href: "/categories/audio", label: "Audio" },
      { href: "/categories/gaming", label: "Gaming" },
    ],
  },
  {
    title: "Support",
    links: [
      { href: "/help", label: "Help center" },
      { href: "/shipping", label: "Shipping" },
      { href: "/returns", label: "Returns" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About" },
      { href: "/careers", label: "Careers" },
      { href: "/press", label: "Press" },
      { href: "/blog", label: "Blog" },
    ],
  },
];

const SOCIALS = [
  { href: "#", label: "Twitter", Icon: Send },
  { href: "#", label: "Instagram", Icon: MessageCircle },
  { href: "#", label: "YouTube", Icon: Globe },
  { href: "#", label: "Newsletter", Icon: Mail },
];

export function Footer() {
  return (
    <footer className="relative mt-32 border-t border-[var(--c-glass-border)] pt-20 pb-10">
      <div className="pointer-events-none absolute inset-x-0 -top-px h-px bg-[linear-gradient(90deg,transparent,rgba(253,169,255,0.4),rgba(60,215,255,0.4),transparent)]" />
      <Container>
        <div className="grid gap-12 lg:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div className="flex flex-col gap-5">
            <Logo />
            <p className="max-w-xs text-sm leading-relaxed text-on-surface-variant/80">
              Premium gadgets, cinematic experience. Discover the future of consumer technology.
            </p>
            <div className="flex items-center gap-2">
              {SOCIALS.map(({ href, label, Icon }) => (
                <Link
                  key={label}
                  href={href}
                  aria-label={label}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--c-glass-border)] text-on-surface-variant transition-all hover:border-primary hover:text-primary hover:shadow-[0_0_18px_-4px_rgba(253,169,255,0.5)]"
                >
                  <Icon className="h-4 w-4" />
                </Link>
              ))}
            </div>
          </div>

          {SECTIONS.map((section) => (
            <div key={section.title} className="flex flex-col gap-4">
              <p className="text-xs font-semibold uppercase tracking-[0.15em] text-on-surface-variant/60">
                {section.title}
              </p>
              <ul className="flex flex-col gap-2.5">
                {section.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-on-surface-variant transition-colors hover:text-primary"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-16 flex flex-col items-start justify-between gap-4 border-t border-[var(--c-glass-border)] pt-8 sm:flex-row sm:items-center">
          <p className="text-xs text-on-surface-variant/60">
            © {new Date().getFullYear()} VoltStore. All rights reserved.
          </p>
          <div className="flex items-center gap-5 text-xs text-on-surface-variant/60">
            <Link href="/privacy" className="hover:text-on-surface">Privacy</Link>
            <Link href="/terms" className="hover:text-on-surface">Terms</Link>
            <Link href="/cookies" className="hover:text-on-surface">Cookies</Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}
