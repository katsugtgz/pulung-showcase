"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserMenu } from "@/components/user-menu";
import { FOCUS_RING } from "@/lib/ui";
import { BrandWordmark } from "./brand-wordmark";

export interface PortalNavItem {
  href: string;
  label: string;
  mobileLabel?: string;
  exact?: boolean;
}

export interface PortalSecondaryAction {
  href: string;
  label: string;
  mobileLabel?: string;
}

export interface PortalHeaderProps {
  contextLabel: string;
  navLabel: string;
  items: readonly PortalNavItem[];
  maxWidthClass?: string;
  showMobileNav?: boolean;
  secondaryAction?: PortalSecondaryAction;
}

function isNavActive(pathname: string, item: PortalNavItem): boolean {
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

/**
 * Unified sticky brand header shared by ALL authenticated portals
 * (/dashboard, /catalog, /app, /admin).
 *
 * Uses opaque bg-primary (#1E6FB8), WCAG AAA active pills (bg-white text-primary-dark),
 * WCAG AAA inactive mobile pills (bg-primary-dark text-white), >=44px mobile touch
 * targets, and a locked max-w-6xl rail so navigation geometry never shifts across tabs.
 */
export function PortalHeader({
  contextLabel,
  navLabel,
  items,
  maxWidthClass = "max-w-6xl",
  showMobileNav = true,
  secondaryAction = { href: "/", label: "Beranda Publik", mobileLabel: "Beranda" },
}: PortalHeaderProps) {
  const pathname = usePathname();

  const stickyCls = showMobileNav ? "relative lg:sticky lg:top-0" : "sticky top-0";

  return (
    <header
      className={`${stickyCls} z-30 border-b border-primary-dark bg-primary text-white shadow-xs`}
    >
      <div
        className={`mx-auto flex ${maxWidthClass} items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8`}
      >
        <BrandWordmark
          href="/"
          size="sm"
          surface="primary"
          contextLabel={contextLabel}
        />

        <nav
          aria-label={navLabel}
          className="hidden items-center gap-1 lg:flex"
        >
          {items.map((item) => {
            const active = isNavActive(pathname, item);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-10 items-center rounded-lg px-3.5 py-2 text-sm transition ${FOCUS_RING.primary} ${
                  active
                    ? "bg-white font-bold text-primary-dark shadow-xs"
                    : "font-medium text-white hover:bg-primary-dark/70"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {secondaryAction ? (
            <Link
              href={secondaryAction.href}
              className={`inline-flex min-h-11 sm:min-h-9 items-center rounded-lg border border-white/75 bg-primary-dark/40 px-3 py-1.5 text-[13px] font-semibold text-white transition hover:border-white hover:bg-primary-dark ${FOCUS_RING.primary}`}
            >
              <span className="sm:hidden">
                {secondaryAction.mobileLabel ?? secondaryAction.label}
              </span>
              <span className="hidden sm:inline">{secondaryAction.label}</span>
            </Link>
          ) : null}
          <UserMenu tone="on-primary" />
        </div>
      </div>

      {showMobileNav && items.length > 0 ? (
        <nav
          aria-label={`${navLabel} (mobile)`}
          className="border-t border-white/15 bg-primary-dark lg:hidden"
        >
          <ul
            className={`mx-auto flex ${maxWidthClass} flex-wrap justify-between gap-1 px-3 py-1.5 sm:px-6`}
          >
            {items.map((item) => {
              const active = isNavActive(pathname, item);
              return (
                <li key={item.href} className="flex-auto">
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`flex min-h-11 items-center justify-center whitespace-nowrap rounded-lg px-2 py-2 text-center text-xs transition sm:px-3 sm:text-[13px] ${FOCUS_RING.dark} ${
                      active
                        ? "bg-white font-bold text-primary-dark shadow-xs"
                        : "font-semibold text-white/95 hover:bg-primary/65 hover:text-white"
                    }`}
                  >
                    {item.mobileLabel ?? item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
