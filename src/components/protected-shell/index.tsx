import type { ReactNode } from "react";
import type { PortalNavItem } from "@/components/ui/portal-header";
import { PortalShell } from "@/components/ui/portal-shell";

const PROTECTED_NAV_ITEMS: readonly PortalNavItem[] = [
  { href: "/dashboard", label: "Portal Demo", mobileLabel: "Portal", exact: true },
  { href: "/catalog", label: "Katalog Paket", mobileLabel: "Katalog" },
  { href: "/app", label: "Portal Siswa", mobileLabel: "Siswa" },
  { href: "/admin", label: "Panel Admin", mobileLabel: "Admin" },
];

export function ProtectedShell({ children }: { children: ReactNode }) {
  return (
    <PortalShell
      contextLabel="Portal"
      navLabel="Navigasi portal"
      items={PROTECTED_NAV_ITEMS}
    >
      {children}
    </PortalShell>
  );
}
