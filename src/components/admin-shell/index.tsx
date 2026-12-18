import type { ReactNode } from "react";
import { getDomainSummary } from "@/lib/domain";
import type { PortalNavItem } from "@/components/ui/portal-header";
import { PortalShell } from "@/components/ui/portal-shell";

export function AdminShell({ children }: { children: ReactNode }) {
  const summary = getDomainSummary();

  const adminNavItems: readonly PortalNavItem[] = [
    {
      href: "/admin",
      label: "Dasbor",
      mobileLabel: "Dasbor",
      exact: true,
      icon: "home",
      badge:
        summary.pembayaranMenungguKonfirmasi > 0
          ? summary.pembayaranMenungguKonfirmasi
          : undefined,
      badgeTone: "warning",
    },
    {
      href: "/admin/siswa",
      label: "Data Siswa",
      mobileLabel: "Siswa",
      icon: "users",
    },
    {
      href: "/admin/jadwal-instruktur",
      label: "Jadwal Instruktur",
      mobileLabel: "Instruktur",
      icon: "instructor",
    },
    {
      href: "/admin/jadwal-siswa",
      label: "Jadwal Siswa",
      mobileLabel: "Jadwal",
      icon: "calendar",
    },
    {
      href: "/admin/ekspor",
      label: "Ekspor Excel",
      mobileLabel: "Ekspor",
      icon: "export",
    },
  ];

  return (
    <PortalShell
      contextLabel="Admin"
      navLabel="Navigasi admin"
      items={adminNavItems}
      identityBadge="Admin Surabaya · Mode Pratinjau"
      layout="sidebar"
      secondaryAction={{
        href: "/",
        label: "Situs Publik",
        mobileLabel: "Situs",
      }}
      quickLinks={[
        { href: "/dashboard", label: "Pusat Portal", icon: "hub" },
      ]}
    >
      {children}
    </PortalShell>
  );
}
