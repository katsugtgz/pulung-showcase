import type { ReactNode } from "react";
import { PortalHeader, SkipLink, type PortalNavItem } from "@/components/ui";

const PROTECTED_NAV_ITEMS: readonly PortalNavItem[] = [
  { href: "/dashboard", label: "Portal Demo", mobileLabel: "Portal", exact: true },
  { href: "/catalog", label: "Katalog Paket", mobileLabel: "Katalog" },
  { href: "/app", label: "Portal Siswa", mobileLabel: "Siswa" },
  { href: "/admin", label: "Panel Admin", mobileLabel: "Admin" },
];

export function ProtectedShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-neutral-50">
      <SkipLink href="#main-content" />
      <PortalHeader
        contextLabel="Portal"
        navLabel="Navigasi portal"
        items={PROTECTED_NAV_ITEMS}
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
