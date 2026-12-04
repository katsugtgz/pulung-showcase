import type { ReactNode } from "react";
import Link from "next/link";
import { AuthProvider } from "@/components/auth-provider";
import { BrandWordmark } from "./brand-wordmark";
import { SkipLink } from "./primitives";
import { FOCUS_RING } from "@/lib/ui";

export interface AuthShellProps {
  children: ReactNode;
  alternateHref: string;
  alternatePrompt: string;
  alternateLabel: string;
}

/**
 * Shared branded shell for /sign-in and /sign-up.
 * Keeps header width aligned with all portals (max-w-6xl), includes SkipLink,
 * avoids repeating BrandWordmark inside the auth card, and displays Pulung's
 * official registration footer (KORLANTAS POLRI & Dishub Surabaya).
 */
export function AuthShell({
  children,
  alternateHref,
  alternatePrompt,
  alternateLabel,
}: AuthShellProps) {
  return (
    <AuthProvider>
      <div className="flex min-h-dvh flex-col bg-neutral-50">
        <SkipLink href="#main-content" />

        <header className="sticky top-0 z-30 border-b border-primary-dark bg-primary text-white shadow-xs">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
            <BrandWordmark href="/" size="sm" surface="primary" />
            <Link
              href="/"
              className={`inline-flex min-h-11 sm:min-h-10 items-center gap-2 rounded-lg border border-white/75 bg-primary-dark/40 px-3.5 py-2 text-sm font-semibold text-white transition hover:border-white hover:bg-primary-dark ${FOCUS_RING.primary}`}
            >
              <svg
                className="h-4 w-4 flex-shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18"
                />
              </svg>
              <span>Kembali ke Beranda</span>
            </Link>
          </div>
        </header>

        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-4 py-10 outline-none sm:px-6 lg:py-14"
        >
          {children}

          <p className="mt-6 text-center text-sm text-neutral-700">
            {alternatePrompt}{" "}
            <Link
              href={alternateHref}
              className={`inline-flex min-h-11 items-center rounded-md px-1 font-semibold text-primary-dark underline underline-offset-4 hover:text-primary ${FOCUS_RING.light}`}
            >
              {alternateLabel}
            </Link>
          </p>

          <p className="mt-4 text-center text-xs font-medium uppercase tracking-widest text-neutral-600">
            Terdaftar KORLANTAS POLRI &amp; Dishub Surabaya
          </p>
        </main>
      </div>
    </AuthProvider>
  );
}
