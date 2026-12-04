import type { ReactNode } from "react";
import type { PortalNavItem } from "@/components/ui/portal-header";
import { PortalShell } from "@/components/ui/portal-shell";

const ADMIN_NAV_ITEMS: readonly PortalNavItem[] = [
  { href: "/admin", label: "Dasbor", mobileLabel: "Dasbor", exact: true },
  { href: "/admin/siswa", label: "Data Siswa", mobileLabel: "Siswa" },
  {
    href: "/admin/jadwal-instruktur",
    label: "Jadwal Instruktur",
    mobileLabel: "Instruktur",
  },
  {
    href: "/admin/jadwal-siswa",
    label: "Jadwal Siswa",
    mobileLabel: "Jadwal",
  },
  { href: "/admin/ekspor", label: "Ekspor Excel", mobileLabel: "Ekspor" },
];

export function AdminShell({ children }: { children: ReactNode }) {
  return (
    <PortalShell
      contextLabel="Admin"
      navLabel="Navigasi admin"
      items={ADMIN_NAV_ITEMS}
    >
      {children}
    </PortalShell>
  );
}
