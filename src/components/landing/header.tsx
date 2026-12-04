import Link from "next/link";
import { BrandWordmark } from "@/components/ui";
import { FOCUS_RING } from "@/lib/ui";

const NAV_ITEMS = [
  ["#cara-kerja", "Cara Kerja"],
  ["#packages", "Paket"],
  ["#lokasi", "Lokasi"],
  ["#faq", "FAQ"],
] as const;

/*
 * Header — opaque brand bar fused cleanly with the blue Hero band (sticky on desktop lg+; non-sticky 2-row on mobile to preserve viewport height alongside StickyCta).
 * Wordmark uses the canonical ADR-004 white plate with red PULUNG display
 * lettering (zero invented monogram). Auth links stay static <Link> (ADR-002:
 * zero Clerk JS on `/`). All links meet WCAG AA/AAA text contrast and >=44px
 * touch targets on mobile.
 */
export function Header() {
  return (
    <header className="relative z-30 border-b border-primary-dark bg-primary text-white shadow-xs lg:sticky lg:top-0">
      <div className="px-4 py-2.5 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-md items-center justify-between gap-3 lg:max-w-7xl">
          <BrandWordmark
            href="/"
            ariaLabel="PULUNG — beranda"
            size="sm"
            surface="primary"
          />

          {/* Desktop nav (lg+) — Cara Kerja, Paket, Lokasi, FAQ */}
          <nav aria-label="Navigasi utama" className="hidden items-center gap-1 lg:flex">
            {NAV_ITEMS.map(([href, label]) => (
              <Link
                key={href}
                href={href}
                className={`t-nav-link group relative inline-flex min-h-10 items-center rounded-lg px-3.5 py-2 text-sm font-medium text-white transition hover:bg-primary-dark/70 ${FOCUS_RING.primary}`}
              >
                {label}
                <span
                  aria-hidden="true"
                  className="road-line-x absolute bottom-0.5 left-3.5 right-3.5 scale-x-0 opacity-0 transition-transform duration-300 group-hover:scale-x-100 group-hover:opacity-100 group-focus-visible:scale-x-100 group-focus-visible:opacity-100 motion-reduce:transition-none [--road-color:#fff]"
                />
              </Link>
            ))}
          </nav>

          {/* Static auth links (ADR-002); compact on mobile (ticket #55) with >=44px touch height */}
          <div className="flex items-center gap-2">
            <Link
              href="/sign-in"
              className={`t-header-action inline-flex min-h-11 sm:min-h-10 items-center rounded-lg border border-white/80 bg-primary-dark/30 px-3 py-2 text-xs font-semibold text-white transition hover:border-white hover:bg-primary-dark sm:px-3.5 sm:text-sm ${FOCUS_RING.primary}`}
            >
              Masuk
            </Link>
            <Link
              href="/sign-up"
              className={`t-header-action inline-flex min-h-11 sm:min-h-10 items-center rounded-lg bg-white px-3.5 py-2 text-xs font-bold text-primary-dark shadow-xs transition hover:bg-neutral-100 sm:px-4 sm:text-sm ${FOCUS_RING.primary}`}
            >
              Daftar
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile anchor nav (ticket #55) — sleek borderless dark-blue sub-bar, reflows cleanly at 320px/200% zoom */}
      <nav
        aria-label="Navigasi section (mobile)"
        className="border-t border-white/15 bg-primary-dark lg:hidden"
      >
        <ul className="mx-auto flex max-w-md flex-wrap justify-between gap-1 px-3 py-1">
          {NAV_ITEMS.map(([href, label]) => (
            <li key={href} className="flex-auto">
              <Link
                href={href}
                className={`flex min-h-11 items-center justify-center whitespace-nowrap rounded-lg px-2.5 py-2 text-[13px] font-semibold text-white transition hover:bg-primary/70 active:scale-[0.98] ${FOCUS_RING.dark}`}
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
