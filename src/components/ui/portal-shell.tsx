import type { ReactNode } from "react";
import {
  PortalHeader,
  type PortalNavItem,
  type PortalSecondaryAction,
} from "./portal-header";
import { PortalBottomNav, PortalSideRail } from "./portal-side-rail";
import { SkipLink } from "./primitives";

export interface PortalShellProps {
  contextLabel: string;
  navLabel: string;
  items: readonly PortalNavItem[];
  /** Optional global workspace switcher links for desktop top chrome on sidebar layouts. */
  workspaceItems?: readonly PortalNavItem[];
  /** Optional signed-in identity or mode badge rendered on desktop top bar (lg+). */
  identityBadge?: ReactNode;
  /** "sidebar" enables AstryX frame-first left rail on desktop (lg+) & bottom tab bar on mobile. */
  layout?: "top" | "sidebar";
  hideUserMenuOnDashboard?: boolean;
  hideUserMenu?: boolean;
  secondaryAction?: PortalSecondaryAction;
  quickLinks?: readonly PortalSecondaryAction[];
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
  workspaceItems,
  identityBadge,
  layout = "top",
  hideUserMenuOnDashboard = false,
  hideUserMenu = false,
  secondaryAction,
  quickLinks,
  children,
}: PortalShellProps) {
  const isSidebar = layout === "sidebar";

  return (
    <div className="flex min-h-dvh flex-col bg-neutral-100/75">
      <SkipLink href="#main-content" />
      <PortalHeader
        contextLabel={contextLabel}
        navLabel={navLabel}
        items={items}
        workspaceItems={workspaceItems}
        identityBadge={identityBadge}
        hideDesktopUserMenu={isSidebar}
        maxWidthClass={isSidebar ? "max-w-[1440px]" : "max-w-7xl"}
        showDesktopNav={!isSidebar}
        showMobileNav={!isSidebar}
        hideUserMenuOnDashboard={hideUserMenuOnDashboard}
        hideUserMenu={hideUserMenu}
        secondaryAction={secondaryAction}
      />

      {isSidebar ? (
        <>
          <div className="mx-auto flex w-full max-w-[1440px] flex-1 items-stretch">
            <PortalSideRail
              contextLabel={contextLabel}
              navLabel={navLabel}
              items={items}
              quickLinks={quickLinks}
            />
            <main
              id="main-content"
              tabIndex={-1}
              className="min-w-0 flex-1 px-4 pb-12 pt-5 outline-none sm:px-6 lg:px-8 lg:pb-12 lg:pt-8 xl:px-10"
            >
              <div className="mx-auto w-full max-w-5xl">{children}</div>
            </main>
          </div>
          <PortalBottomNav navLabel={navLabel} items={items} />
        </>
      ) : (
        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 outline-none sm:px-6 lg:px-8 lg:py-8"
        >
          {children}
        </main>
      )}
    </div>
  );
}
