"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FOCUS_RING } from "@/lib/ui";
import type { PortalNavItem, PortalSecondaryAction } from "./portal-header";

export type RailIconName =
  | "home"
  | "users"
  | "instructor"
  | "calendar"
  | "bookings"
  | "export"
  | "invoice"
  | "card"
  | "guide"
  | "catalog"
  | "hub";

export interface PortalSideRailProps {
  contextLabel: string;
  navLabel: string;
  items: readonly PortalNavItem[];
  quickLinks?: readonly PortalSecondaryAction[];
}

function isNavActive(pathname: string, item: PortalNavItem): boolean {
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

function RailGlyph({ icon }: { icon?: RailIconName }) {
  const cls = "h-4 w-4 flex-shrink-0";
  switch (icon) {
    case "users":
      return (
        <svg className={cls} fill="none" stroke="currentColor" strokeWidth={1.9} viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
        </svg>
      );
    case "instructor":
      return (
        <svg className={cls} fill="none" stroke="currentColor" strokeWidth={1.9} viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
        </svg>
      );
    case "calendar":
      return (
        <svg className={cls} fill="none" stroke="currentColor" strokeWidth={1.9} viewBox="0 0 24 24" aria-hidden="true">
          <rect height="18" width="18" rx={2} x={3} y={4} />
          <path strokeLinecap="round" d="M3 9h18M8 2v4M16 2v4" />
        </svg>
      );
    case "bookings":
      return (
        <svg className={cls} fill="none" stroke="currentColor" strokeWidth={1.9} viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      );
    case "export":
      return (
        <svg className={cls} fill="none" stroke="currentColor" strokeWidth={1.9} viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
        </svg>
      );
    case "invoice":
      return (
        <svg className={cls} fill="none" stroke="currentColor" strokeWidth={1.9} viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinejoin="round" d="M7 3h7l5 5v11a2 2 0 01-2 2H7a2 2 0 01-2-2V5a2 2 0 012-2z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M14 3v5h5M9 13h6M9 17h6" />
        </svg>
      );
    case "card":
      return (
        <svg className={cls} fill="none" stroke="currentColor" strokeWidth={1.9} viewBox="0 0 24 24" aria-hidden="true">
          <rect height="15" width="20" rx={2} x={2} y={5} />
          <circle cx={8} cy={11} r={1.6} />
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 16c.5-1.4 1.7-2.2 3-2.2s2.5.8 3 2.2M14 10h4M14 13h4" />
        </svg>
      );
    case "guide":
      return (
        <svg className={cls} fill="none" stroke="currentColor" strokeWidth={1.9} viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
        </svg>
      );
    case "catalog":
      return (
        <svg className={cls} fill="none" stroke="currentColor" strokeWidth={1.9} viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
        </svg>
      );
    case "hub":
      return (
        <svg className={cls} fill="none" stroke="currentColor" strokeWidth={1.9} viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 6.75V15m6-6v8.25m.503 3.498l4.875-2.437c.381-.19.622-.58.622-1.006V4.82c0-.836-.88-1.38-1.628-1.006l-3.869 1.934c-.317.159-.69.159-1.006 0L9.503 3.252a1.125 1.125 0 00-1.006 0L3.622 5.689C3.24 5.88 3 6.27 3 6.695V19.18c0 .836.88 1.38 1.628 1.006l3.869-1.934c.317-.159.69-.159 1.006 0l4.994 2.497c.317.158.69.158 1.006 0z" />
        </svg>
      );
    default:
      return (
        <svg className={cls} fill="none" stroke="currentColor" strokeWidth={1.9} viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 10.5L12 3l9 7.5M5 9.5V20a1 1 0 001 1h4v-6h4v6h4a1 1 0 001-1V9.5" />
        </svg>
      );
  }
}

const RAIL_BADGE_TONE = {
  warning: "border-amber-700 bg-amber-700 text-white",
  primary: "border-primary/25 bg-primary/10 text-primary-dark",
  neutral: "border-neutral-300 bg-neutral-100 text-neutral-800",
} as const;

/**
 * AstryX Frame-First desktop left workspace navigation rail (lg+).
 * Flows naturally from primary menu -> icon-paired Pintasan -> Surabaya
 * 2-corridor network widget with zero awkward mid-rail gap.
 */
export function PortalSideRail({
  contextLabel,
  navLabel,
  items,
  quickLinks,
}: PortalSideRailProps) {
  const pathname = usePathname();

  return (
    <aside
      aria-label={`Panel navigasi ${contextLabel.toLowerCase()}`}
      className="hidden w-64 flex-shrink-0 border-r border-neutral-200 bg-white lg:block"
    >
      <div className="t-scroll-region sticky top-[57px] flex min-h-[calc(100dvh-57px)] max-h-[calc(100dvh-57px)] flex-col gap-5 overflow-y-auto px-3.5 py-5">
        <nav aria-label={navLabel}>
          <p className="mb-2.5 px-2.5 font-display text-xs font-semibold uppercase tracking-[0.14em] text-neutral-700">
            Menu {contextLabel}
          </p>

          <ul className="relative flex flex-col gap-1">
            {items.map((item) => {
              const active = isNavActive(pathname, item);
              const badgeTone = RAIL_BADGE_TONE[item.badgeTone ?? "neutral"];
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`group flex min-h-10 items-center justify-between gap-2.5 rounded-xl px-2.5 py-2 text-sm transition ${FOCUS_RING.light} ${
                      active
                        ? "bg-primary/10 font-bold text-primary-dark"
                        : "font-medium text-neutral-700 hover:bg-neutral-100/90 hover:text-neutral-900"
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={`flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg transition ${
                          active
                            ? "bg-primary text-white shadow-xs"
                            : "bg-neutral-100 text-neutral-600 group-hover:bg-white group-hover:text-primary-dark"
                        }`}
                      >
                        <RailGlyph icon={item.icon} />
                      </span>
                      <span className="truncate">{item.label}</span>
                    </span>

                    {item.badge !== undefined && item.badge !== null ? (
                      <span
                        className={`flex-shrink-0 rounded-md border px-1.5 py-0.5 text-xs font-bold leading-none tabular-nums ${badgeTone}`}
                      >
                        {item.badge}
                      </span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {quickLinks && quickLinks.length > 0 ? (
          <div className="border-t border-neutral-200 pt-4">
            <p className="mb-2 px-2.5 font-display text-xs font-semibold uppercase tracking-[0.14em] text-neutral-700">
              Ganti Portal
            </p>
            <ul className="flex flex-col gap-1">
              {quickLinks.map((link) => {
                const active = pathname === link.href;
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      className={`group flex min-h-10 items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-[13px] font-semibold transition ${FOCUS_RING.light} ${
                        active
                          ? "bg-primary/10 text-primary-dark"
                          : "text-neutral-700 hover:bg-neutral-100 hover:text-primary-dark"
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-md bg-neutral-100 text-neutral-600 transition group-hover:bg-white group-hover:text-primary-dark">
                          <RailGlyph icon={link.icon ?? "hub"} />
                        </span>
                        <span className="truncate">{link.label}</span>
                      </span>
                      <svg
                        className="h-3.5 w-3.5 flex-shrink-0 text-neutral-500 transition group-hover:translate-x-0.5 group-hover:text-primary-dark motion-reduce:transform-none"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2.2}
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M9 5l7 7-7 7"
                        />
                      </svg>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}

        {/* Role-tailored Surabaya corridor summary card pinned cleanly to viewport rail bottom */}
        <div className="mt-auto border-t border-neutral-200 pt-4">
          {contextLabel === "Siswa" ? (
            <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <p className="font-display text-xs font-bold uppercase tracking-[0.12em] text-primary-dark">
                  Koridor Kamu
                </p>
                <span className="inline-flex items-center gap-1 rounded border border-emerald-600/70 bg-emerald-50 px-1.5 py-0.5 text-xs font-bold leading-none text-emerald-900">
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-emerald-800" />
                  Aktif
                </span>
              </div>
              <p className="mt-2 flex items-center gap-1.5 text-xs font-bold text-neutral-900">
                <span
                  aria-hidden="true"
                  className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-primary font-display text-[10px] font-bold leading-none text-white"
                >
                  A
                </span>
                <span>Koridor A · MERR</span>
              </p>
              <p className="mt-1 text-xs font-medium text-neutral-700">
                Cabang Gunung Anyar · Surabaya
              </p>
            </div>
          ) : (
            <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <p className="font-display text-xs font-bold uppercase tracking-[0.12em] text-primary-dark">
                  Jaringan Surabaya
                </p>
                <span className="inline-flex items-center gap-1 rounded border border-emerald-600/70 bg-emerald-50 px-1.5 py-0.5 text-xs font-bold leading-none text-emerald-900">
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-emerald-800" />
                  Aktif
                </span>
              </div>
              <dl className="mt-2.5 flex flex-col gap-1.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <dt className="inline-flex items-center gap-1.5 font-medium text-neutral-700">
                    <span
                      aria-hidden="true"
                      className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-primary font-display text-[10px] font-bold leading-none text-white"
                    >
                      A
                    </span>
                    Koridor A · MERR
                  </dt>
                  <dd className="font-semibold tabular-nums text-neutral-900">
                    3 cabang
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="inline-flex items-center gap-1.5 font-medium text-neutral-700">
                    <span
                      aria-hidden="true"
                      className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-accent font-display text-[10px] font-bold leading-none text-white"
                    >
                      B
                    </span>
                    Koridor B · Manyar
                  </dt>
                  <dd className="font-semibold tabular-nums text-neutral-900">
                    2 cabang
                  </dd>
                </div>
              </dl>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}

/**
 * Material 3 style mobile bottom tab bar paired with <PortalSideRail/> on
 * sidebar workspaces (e.g., Admin Back Office) so Student & Admin mobile
 * ergonomics share one consistent thumb-reachable navigation grammar.
 */
export function PortalBottomNav({
  navLabel,
  items,
}: {
  navLabel: string;
  items: readonly PortalNavItem[];
}) {
  const pathname = usePathname();
  const visibleItems = items.filter((item) => !item.hideOnMobile);
  const colsCls =
    visibleItems.length >= 5
      ? "grid-cols-5"
      : visibleItems.length === 4
        ? "grid-cols-4"
        : "grid-cols-3";

  return (
    <nav
      aria-label={`${navLabel} (mobile)`}
      className="sticky bottom-0 z-30 border-t-2 border-neutral-200 bg-white shadow-[0_-8px_24px_rgba(15,23,42,0.12)] lg:hidden"
    >
      <ul
        className={`mx-auto grid max-w-lg ${colsCls} px-1.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] pt-1.5`}
      >
        {visibleItems.map((item) => {
          const active = isNavActive(pathname, item);
          const hasWarningBadge =
            item.badgeTone === "warning" &&
            item.badge !== undefined &&
            item.badge !== null;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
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
                  <span className="relative inline-flex items-center justify-center">
                    <RailGlyph icon={item.icon} />
                    {hasWarningBadge ? (
                      <span
                        aria-hidden="true"
                        className="absolute -right-2.5 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full border-2 border-white bg-amber-700 px-1 text-[10px] font-bold leading-none text-white"
                      >
                        {item.badge}
                      </span>
                    ) : null}
                  </span>
                </span>
                <span className="whitespace-nowrap text-[11px] leading-none">
                  {item.mobileLabel ?? item.label}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
