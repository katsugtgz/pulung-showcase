"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserMenu } from "@/components/user-menu";
import { FOCUS_RING } from "@/lib/ui";
import { BrandWordmark } from "./brand-wordmark";
import type { RailIconName } from "./portal-side-rail";

export interface PortalNavItem {
  href: string;
  label: string;
  mobileLabel?: string;
  exact?: boolean;
  icon?: RailIconName;
  badge?: string | number;
  badgeTone?: "warning" | "primary" | "neutral";
  hideOnMobile?: boolean;
}

export interface PortalSecondaryAction {
  href: string;
  label: string;
  mobileLabel?: string;
  icon?: RailIconName;
}

export interface PortalHeaderProps {
  contextLabel: string;
  navLabel: string;
  items: readonly PortalNavItem[];
  /** Optional global workspace links shown in the desktop header on sidebar shells. */
  workspaceItems?: readonly PortalNavItem[];
  /** Optional signed-in identity or workspace mode pill rendered cleanly on desktop (lg+). */
  identityBadge?: ReactNode;
  /** Hides the desktop top-right UserMenu when sidebar Pintasan already exposes Pusat Portal. */
  hideDesktopUserMenu?: boolean;
  maxWidthClass?: string;
  showDesktopNav?: boolean;
  showMobileNav?: boolean;
  /** Hides the top-right Portal switcher button when already on /dashboard. */
  hideUserMenuOnDashboard?: boolean;
  /** Completely hides the top-right UserMenu (e.g., focused checkout routes). */
  hideUserMenu?: boolean;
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
 * Uses opaque bg-primary (#1E6FB8), single crisp WCAG AAA active pill
 * (bg-white text-primary-dark), >=44px mobile touch targets, and unambiguously
 * labeled public-site exit ("Situs Publik" / "Situs") to prevent "Beranda"
 * collision with in-portal home tabs.
 */
function DesktopPortalNav({
  items,
  label,
  pathname,
}: {
  items: readonly PortalNavItem[];
  label: string;
  pathname: string;
}) {
  if (items.length === 0) return null;
  return (
    <nav aria-label={label} className="hidden items-center gap-1 lg:flex">
      {items.map((item) => {
        const active = isNavActive(pathname, item);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex min-h-10 items-center gap-2 rounded-lg px-3.5 py-2 text-sm transition ${FOCUS_RING.primary} ${
              active
                ? "bg-white font-bold text-primary-dark shadow-xs"
                : "font-medium text-white hover:bg-primary-dark/65"
            }`}
          >
            <span>{item.label}</span>
            {item.badge !== undefined && item.badge !== null ? (
              <span
                className={`rounded px-1.5 py-0.5 text-xs font-bold leading-none tabular-nums ${
                  active
                    ? "bg-primary/15 text-primary-dark"
                    : "bg-white/15 text-white"
                }`}
              >
                {item.badge}
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}

function MobilePortalNav({
  items,
  label,
  maxWidthClass,
  pathname,
}: {
  items: readonly PortalNavItem[];
  label: string;
  maxWidthClass: string;
  pathname: string;
}) {
  if (items.length === 0) return null;
  return (
    <nav
      aria-label={`${label} (mobile)`}
      className="border-t border-white/15 bg-primary-dark lg:hidden"
    >
      <ul
        className={`mx-auto grid ${maxWidthClass} grid-cols-4 gap-1.5 px-3 py-2 sm:px-6`}
      >
        {items.map((item) => {
          const active = isNavActive(pathname, item);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-11 items-center justify-center whitespace-nowrap rounded-lg px-2 py-2 text-center text-xs transition sm:px-3 sm:text-[13px] ${FOCUS_RING.dark} ${
                  active
                    ? "bg-white font-bold text-primary-dark shadow-xs"
                    : "font-semibold text-white hover:bg-primary/65"
                }`}
              >
                {item.mobileLabel ?? item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function PortalHeaderActions({
  identityBadge,
  secondaryAction,
  showUserMenu,
  hideUserMenuOnLg,
}: {
  identityBadge?: ReactNode;
  secondaryAction?: PortalSecondaryAction;
  showUserMenu: boolean;
  hideUserMenuOnLg: boolean;
}) {
  return (
    <div className="flex items-center gap-2.5">
      {identityBadge ? (
        <span className="hidden min-h-10 items-center gap-2 rounded-lg bg-[#144B80] px-3.5 py-2 text-xs font-semibold text-white lg:inline-flex">
          <span
            aria-hidden="true"
            className="h-2 w-2 rounded-full bg-emerald-300"
          />
          <span className="inline-flex items-center gap-1.5">{identityBadge}</span>
        </span>
      ) : null}
      {secondaryAction ? (
        <Link
          href={secondaryAction.href}
          className={`inline-flex min-h-11 sm:min-h-10 items-center gap-1.5 rounded-lg border border-white bg-primary-dark/45 px-3 py-1.5 text-[13px] font-semibold text-white transition hover:bg-primary-dark ${FOCUS_RING.primary}`}
        >
          <svg
            className="h-3.5 w-3.5 flex-shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle cx={12} cy={12} r={9} />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3.6 9h16.8M3.6 15h16.8M12 3a14.5 14.5 0 010 18M12 3a14.5 14.5 0 000 18"
            />
          </svg>
          <span className="sm:hidden">
            {secondaryAction.mobileLabel ?? secondaryAction.label}
          </span>
          <span className="hidden sm:inline">{secondaryAction.label}</span>
        </Link>
      ) : null}
      {showUserMenu ? (
        <span className={hideUserMenuOnLg ? "lg:hidden" : undefined}>
          <UserMenu tone="on-primary" />
        </span>
      ) : null}
    </div>
  );
}

export function PortalHeader({
  contextLabel,
  navLabel,
  items,
  workspaceItems,
  identityBadge,
  hideDesktopUserMenu = false,
  maxWidthClass = "max-w-7xl",
  showDesktopNav = true,
  showMobileNav = true,
  hideUserMenuOnDashboard = false,
  hideUserMenu = false,
  secondaryAction = { href: "/", label: "Situs Publik", mobileLabel: "Situs" },
}: PortalHeaderProps) {
  const pathname = usePathname();
  const stickyCls = showMobileNav ? "relative lg:sticky lg:top-0" : "sticky top-0";
  const desktopNavItems = workspaceItems?.length
    ? workspaceItems
    : showDesktopNav
      ? items
      : [];
  const desktopNavLabel = workspaceItems?.length ? "Pindah portal" : navLabel;
  const showUserMenu =
    !hideUserMenu && !(hideUserMenuOnDashboard && pathname === "/dashboard");
  const hideUserMenuOnLg =
    hideDesktopUserMenu ||
    desktopNavItems.some((item) => item.href === "/dashboard");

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

        <DesktopPortalNav
          items={desktopNavItems}
          label={desktopNavLabel}
          pathname={pathname}
        />

        <PortalHeaderActions
          identityBadge={identityBadge}
          secondaryAction={secondaryAction}
          showUserMenu={showUserMenu}
          hideUserMenuOnLg={hideUserMenuOnLg}
        />
      </div>

      {showMobileNav ? (
        <MobilePortalNav
          items={items}
          label={navLabel}
          maxWidthClass={maxWidthClass}
          pathname={pathname}
        />
      ) : null}
    </header>
  );
}
