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
 * AppHeader — composes the shared <PortalHeader/> so student portal navigation
 * uses identical width (max-w-6xl), height, WCAG AAA active pills, and wordmark
 * alignment as /dashboard, /catalog, and /admin. Mobile tab navigation stays in
 * <BottomNav/> while the top bar keeps brand context, Katalog link, and Demo menu.
 */
export function AppHeader() {
  return (
    <PortalHeader
      contextLabel="Siswa"
      navLabel="Navigasi utama siswa"
      items={STUDENT_NAV_ITEMS}
      maxWidthClass="max-w-6xl"
      showMobileNav={false}
      secondaryAction={{
        href: "/catalog",
        label: "Katalog Paket",
        mobileLabel: "Katalog",
      }}
    />
  );
}
