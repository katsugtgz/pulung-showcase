import type { ReactNode } from "react";
import { AppHeader } from "@/components/app-shell/header";
import { BottomNav } from "@/components/app-shell/bottom-nav";
import { SkipLink } from "@/components/ui";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-neutral-50">
      <SkipLink href="#main-content" />
      <AppHeader />
      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-6xl px-4 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-6 outline-none sm:px-6 lg:px-8 lg:pb-14 lg:pt-10"
      >
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
