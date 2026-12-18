"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { TABS, isActive, type TabDef } from "@/components/app-shell/tabs";
import { FOCUS_RING } from "@/lib/ui";

function GuideTabIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25"
      />
    </svg>
  );
}

const MOBILE_TABS: readonly TabDef[] = [
  ...TABS,
  { href: "/app/cara-pakai", label: "Panduan", icon: GuideTabIcon },
];

/*
 * BottomNav — Material 3 style mobile/tablet tab bar (lg:hidden).
 * Includes all 4 core tabs plus Panduan (78px each at 390px) so the student
 * guide & corridor WhatsApp contacts stay reachable from every mobile page.
 */
export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navigasi siswa (mobile)"
      className="sticky bottom-0 z-30 border-t-2 border-neutral-200 bg-white shadow-[0_-8px_24px_rgba(15,23,42,0.12)] lg:hidden"
    >
      <ul className="mx-auto grid max-w-md grid-cols-5 px-1.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] pt-1.5">
        {MOBILE_TABS.map(({ href, label, icon: Icon }) => {
          const active = isActive(pathname, href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`relative flex min-h-13 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1 transition ${FOCUS_RING.light} ${
                  active
                    ? "font-bold text-primary-dark"
                    : "font-medium text-neutral-700 hover:bg-neutral-50 hover:text-neutral-900"
                }`}
              >
                <span
                  className={`flex h-7 w-12 items-center justify-center rounded-full transition ${
                    active ? "bg-primary text-white shadow-xs" : ""
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <span className="text-[11px] leading-none">{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
