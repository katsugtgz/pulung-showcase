import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
import { FOCUS_RING } from "@/lib/ui";

/*
 * UserMenu — safe wrapper for Clerk <UserButton/> in authenticated portals.
 *
 * When Clerk keys are absent (demo preview mode, ADR-002), renders an actual
 * interactive link to `/dashboard` labeled "Demo" with WCAG AAA contrast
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
        ? `border border-white bg-primary-dark text-white hover:bg-primary-dark/85 ${FOCUS_RING.primary}`
        : `border border-neutral-500 bg-white text-neutral-800 hover:border-primary hover:text-primary-dark ${FOCUS_RING.light}`;

    return (
      <Link
        href="/dashboard"
        aria-label="Buka Pusat Portal Demo"
        title="Buka Pusat Portal Demo"
        className={`inline-flex min-h-11 min-w-11 sm:min-h-9 sm:min-w-0 flex-shrink-0 items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] font-semibold transition ${surfaceCls}`}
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
            d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z"
          />
        </svg>
        <span>Portal</span>
      </Link>
    );
  }
  return <UserButton />;
}
