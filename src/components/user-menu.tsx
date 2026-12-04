import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
import { FOCUS_RING } from "@/lib/ui";

/*
 * UserMenu — safe wrapper for Clerk <UserButton/> in authenticated portals.
 *
 * When Clerk keys are absent (demo preview mode, ADR-002), renders an actual
 * interactive link to `/dashboard` labeled "Mode Demo" with WCAG AAA contrast
 * instead of a non-interactive fake avatar button.
 */
const clerkEnabled = Boolean(
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
);

export interface UserMenuProps {
  /** Surface tone where the menu sits so demo control keeps WCAG AA/AAA contrast. */
  tone?: "light" | "on-primary";
}

export function UserMenu({ tone = "light" }: UserMenuProps) {
  if (!clerkEnabled) {
    const surfaceCls =
      tone === "on-primary"
        ? `border border-white/75 bg-primary-dark text-white hover:border-white hover:bg-primary-dark/90 ${FOCUS_RING.primary}`
        : `border border-neutral-500 bg-white text-neutral-800 hover:border-primary hover:text-primary-dark ${FOCUS_RING.light}`;

    return (
      <Link
        href="/dashboard"
        aria-label="Portal Demo — ganti tampilan akun"
        title="Buka Pusat Portal Demo"
        className={`inline-flex min-h-11 min-w-11 sm:min-h-9 sm:min-w-0 flex-shrink-0 items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] font-semibold transition ${surfaceCls}`}
      >
        <svg
          className="h-4 w-4 flex-shrink-0"
          fill="currentColor"
          viewBox="0 0 20 20"
          aria-hidden="true"
        >
          <path d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" />
        </svg>
        <span className="hidden sm:inline">Demo</span>
      </Link>
    );
  }
  return <UserButton />;
}
