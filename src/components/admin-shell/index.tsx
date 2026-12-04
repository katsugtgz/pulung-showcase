import type { ReactNode } from "react";
import { PortalHeader, SkipLink, type PortalNavItem } from "@/components/ui";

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
    <div className="min-h-dvh bg-neutral-50">
      <SkipLink href="#main-content" />
      <PortalHeader
        contextLabel="Admin"
        navLabel="Navigasi admin"
        items={ADMIN_NAV_ITEMS}
        maxWidthClass="max-w-6xl"
      />
      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-6xl px-4 py-6 outline-none sm:px-6 lg:px-8 lg:py-10"
      >
        {children}
      </main>
    </div>
  );
}
