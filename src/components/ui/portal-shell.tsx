import type { ReactNode } from "react";
import { PortalHeader, type PortalNavItem } from "./portal-header";
import { SkipLink } from "./primitives";

export interface PortalShellProps {
  contextLabel: string;
  navLabel: string;
  items: readonly PortalNavItem[];
  children: ReactNode;
}

/**
 * Shared portal layout shell for authenticated areas (`/dashboard`, `/catalog`,
 * `/admin`). Kept outside `@/components/ui/index.ts` per ADR-002 so public
 * landing imports never pull Clerk via `PortalHeader` -> `UserMenu`.
 */
export function PortalShell({
  contextLabel,
  navLabel,
  items,
  children,
}: PortalShellProps) {
  return (
    <div className="min-h-dvh bg-neutral-50">
      <SkipLink href="#main-content" />
      <PortalHeader
        contextLabel={contextLabel}
        navLabel={navLabel}
        items={items}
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
