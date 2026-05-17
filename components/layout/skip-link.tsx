/**
 * Accessibility: lets keyboard users jump past the navbar straight to the
 * main content. Visible only on focus.
 */
export function SkipLink() {
  return (
    <a
      href="#main"
      className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-full focus:bg-[image:var(--grad-brand)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-[0_0_24px_-4px_color-mix(in_srgb,var(--c-primary)_60%,transparent)]"
    >
      Skip to content
    </a>
  );
}
