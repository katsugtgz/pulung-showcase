import type { ReactNode } from "react";
import { AppHeader } from "@/components/app-shell/header";
import { BottomNav } from "@/components/app-shell/bottom-nav";
import { PortalSideRail } from "@/components/ui/portal-side-rail";
import type { PortalNavItem } from "@/components/ui/portal-header";
import { SkipLink } from "@/components/ui";

const STUDENT_RAIL_ITEMS: readonly PortalNavItem[] = [
  { href: "/app", label: "Beranda", exact: true, icon: "home" },
  { href: "/app/jadwal", label: "Jadwal Latihan", icon: "calendar" },
  { href: "/app/invoice", label: "Invoice & Bayar", icon: "invoice" },
  { href: "/app/kartu", label: "Kartu Siswa", icon: "card" },
  { href: "/app/cara-pakai", label: "Panduan", icon: "guide" },
];

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-neutral-100/75">
      <SkipLink href="#main-content" />
      <AppHeader />

      <div className="mx-auto flex w-full max-w-[1440px] flex-1 items-stretch">
        <PortalSideRail
          contextLabel="Siswa"
          navLabel="Navigasi utama siswa"
          items={STUDENT_RAIL_ITEMS}
          quickLinks={[
            { href: "/dashboard", label: "Pusat Portal", icon: "hub" },
          ]}
        />
        <main
          id="main-content"
          tabIndex={-1}
          className="min-w-0 flex-1 px-4 pb-12 pt-5 outline-none sm:px-6 lg:px-8 lg:pb-12 lg:pt-8 xl:px-10"
        >
          <div className="mx-auto w-full max-w-5xl">{children}</div>
        </main>
      </div>

      <BottomNav />
    </div>
  );
}
