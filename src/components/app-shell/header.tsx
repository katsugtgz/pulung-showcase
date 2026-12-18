"use client";

import { PortalHeader, type PortalNavItem } from "@/components/ui/portal-header";
import { TABS } from "@/components/app-shell/tabs";

const STUDENT_NAV_ITEMS: readonly PortalNavItem[] = TABS.map(
  ({ href, label }) => ({
    href,
    label,
    exact: href === "/app",
  }),
);

/*
 * AppHeader — focused single-role top chrome for Student Portal.
 * Keeps role boundaries clean (no Panel Admin leak in student nav), surfaces
 * signed-in student identity on desktop, and pairs with <PortalSideRail/> & <BottomNav/>.
 */
export function AppHeader() {
  return (
    <PortalHeader
      contextLabel="Siswa"
      navLabel="Navigasi utama siswa"
      items={STUDENT_NAV_ITEMS}
      identityBadge={
        <>
          <span>Rizki Pratama</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono">PLG-2026-001</span>
          <span aria-hidden="true">·</span>
          <span>Pratinjau</span>
        </>
      }
      hideDesktopUserMenu
      maxWidthClass="max-w-[1440px]"
      showDesktopNav={false}
      showMobileNav={false}
      secondaryAction={{
        href: "/",
        label: "Situs Publik",
        mobileLabel: "Situs",
      }}
    />
  );
}
