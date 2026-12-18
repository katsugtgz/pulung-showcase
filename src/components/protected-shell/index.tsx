"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import type { PortalNavItem } from "@/components/ui/portal-header";
import { PortalShell } from "@/components/ui/portal-shell";

const PROTECTED_NAV_ITEMS: readonly PortalNavItem[] = [
  { href: "/dashboard", label: "Pusat Portal", mobileLabel: "Portal", exact: true },
  { href: "/app", label: "Portal Siswa", mobileLabel: "Siswa" },
  { href: "/catalog", label: "Katalog Paket", mobileLabel: "Katalog" },
  { href: "/admin", label: "Panel Admin", mobileLabel: "Admin" },
];

export function ProtectedShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "";
  const isCheckoutRoute = /^\/catalog\/[^/]+\/payment(?:\/|$)/.test(pathname);

  if (isCheckoutRoute) {
    return (
      <PortalShell
        contextLabel="Pembayaran"
        navLabel="Navigasi pembayaran"
        items={[]}
        identityBadge="Mode Pratinjau"
        hideUserMenu
        secondaryAction={{
          href: "/",
          label: "Situs Publik",
          mobileLabel: "Situs",
        }}
      >
        {children}
      </PortalShell>
    );
  }

  return (
    <PortalShell
      contextLabel="Portal"
      navLabel="Navigasi portal"
      items={PROTECTED_NAV_ITEMS}
      identityBadge={pathname === "/dashboard" ? undefined : "Mode Pratinjau"}
      hideUserMenuOnDashboard
      secondaryAction={{
        href: "/",
        label: "Situs Publik",
        mobileLabel: "Situs Publik",
      }}
    >
      {children}
    </PortalShell>
  );
}
