"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { TABS, isActive } from "@/components/app-shell/tabs";
import { FOCUS_RING } from "@/lib/ui";

/*
 * BottomNav — mobile/tablet tab bar (lg:hidden).
 * High-contrast inactive text (neutral-700 >= 10:1 on white) and primary-dark
 * active indicator bar with safe-area bottom inset.
 */
export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navigasi siswa (mobile)"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-neutral-200 bg-white shadow-[0_-4px_16px_rgba(15,23,42,0.08)] lg:hidden"
    >
      <ul className="mx-auto grid max-w-md grid-cols-4 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1">
        {TABS.map(({ href, label, icon: Icon }) => {
          const active = isActive(pathname, href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`relative flex min-h-13 flex-col items-center justify-center gap-1 rounded-lg px-2 py-1.5 transition ${FOCUS_RING.light} ${
                  active
                    ? "font-bold text-primary-dark"
                    : "font-medium text-neutral-700 hover:bg-neutral-50 hover:text-neutral-900"
                }`}
              >
                {active ? (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-4 top-0 h-0.5 rounded-full bg-primary"
                  />
                ) : null}
                <Icon className="h-5 w-5" />
                <span className="text-xs leading-none">{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
