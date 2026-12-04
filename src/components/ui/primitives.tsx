import type { ReactNode } from "react";
import { badgeClasses, cardClasses, FOCUS_RING, type BadgeTone } from "@/lib/ui";

/* --------------------------------------------------------------------------
 * SkipLink — keyboard-first bypass link (WCAG 2.4.1)
 * ------------------------------------------------------------------------ */

export function SkipLink({
  href = "#main-content",
  label = "Lewati ke konten utama",
}: {
  href?: string;
  label?: string;
}) {
  return (
    <a
      href={href}
      className={`sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2.5 focus:text-sm focus:font-bold focus:text-primary-dark focus:shadow-lg ${FOCUS_RING.light}`}
    >
      {label}
    </a>
  );
}

/* --------------------------------------------------------------------------
 * SectionHeader — unified typographic landing section heading
 * ------------------------------------------------------------------------ */

export interface SectionHeaderProps {
  id?: string;
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  surface?: "light" | "primary";
  showRoadRule?: boolean;
  className?: string;
}

export function SectionHeader({
  id,
  eyebrow,
  title,
  description,
  align = "left",
  surface = "light",
  showRoadRule = true,
  className,
}: SectionHeaderProps) {
  const isPrimary = surface === "primary";
  const alignCls = align === "center" ? "mx-auto text-center" : "";

  return (
    <div className={`max-w-2xl ${alignCls} ${className ?? ""}`.trim()}>
      {eyebrow ? (
        <p
          className={`mb-2 font-display text-sm font-semibold uppercase tracking-[0.14em] ${
            isPrimary ? "text-white" : "text-primary-dark"
          }`}
        >
          {eyebrow}
        </p>
      ) : null}
      <h2
        id={id}
        className={`font-display text-3xl font-bold uppercase leading-[1.06] tracking-[0.01em] text-balance lg:text-4xl ${
          isPrimary ? "text-white" : "text-neutral-900"
        }`}
      >
        {title}
      </h2>
      {showRoadRule ? (
        <div
          aria-hidden="true"
          className={`road-line-x mt-3.5 w-24 ${align === "center" ? "mx-auto" : ""} ${
            isPrimary
              ? "opacity-75 [--road-color:#fff]"
              : "opacity-45 [--road-color:var(--color-primary)]"
          }`}
        />
      ) : null}
      {description ? (
        <p
          className={`mt-4 text-sm leading-relaxed text-pretty lg:text-base ${
            isPrimary ? "text-white/95" : "text-neutral-700"
          }`}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}

/* --------------------------------------------------------------------------
 * PageHeader — shared portal & admin top heading block
 * ------------------------------------------------------------------------ */

export interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description?: string;
  action?: ReactNode;
  actionAlign?: "start" | "end";
  className?: string;
}

export function PageHeader({
  eyebrow,
  title,
  description,
  action,
  actionAlign = "end",
  className,
}: PageHeaderProps) {
  return (
    <header
      className={`flex flex-col gap-4 border-b border-neutral-200 pb-5 sm:flex-row ${
        actionAlign === "start" ? "sm:items-start" : "sm:items-end"
      } sm:justify-between ${className ?? ""}`.trim()}
    >
      <div className="min-w-0">
        <p className="font-display text-sm font-semibold uppercase tracking-[0.14em] text-primary-dark">
          {eyebrow}
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold uppercase leading-[1.06] tracking-[0.01em] text-neutral-900 lg:text-4xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-neutral-600 text-balance">
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="flex-shrink-0">{action}</div> : null}
    </header>
  );
}

/* --------------------------------------------------------------------------
 * StatusBadge — high-contrast status indicator with optional non-color dot
 * ------------------------------------------------------------------------ */

const DOT_COLORS: Record<BadgeTone, string> = {
  primary: "bg-primary",
  accent: "bg-accent",
  success: "bg-emerald-700",
  warning: "bg-amber-700",
  danger: "bg-red-700",
  neutral: "bg-neutral-600",
  inverted: "bg-white",
};

export function StatusBadge({
  tone = "neutral",
  dot = false,
  children,
  className,
}: {
  tone?: BadgeTone;
  dot?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span className={badgeClasses(tone, className)}>
      {dot ? (
        <span
          aria-hidden="true"
          className={`h-1.5 w-1.5 flex-shrink-0 rounded-full ${DOT_COLORS[tone]}`}
        />
      ) : null}
      {children}
    </span>
  );
}

/* --------------------------------------------------------------------------
 * StatTile — KPI card with condensed display numeral + tabular-nums
 * (clean rounded surface without border-l-4 corner distortion)
 * ------------------------------------------------------------------------ */

export interface StatTileProps {
  label: string;
  value: string | number;
  hint?: ReactNode;
  accent?: "primary" | "warning" | "neutral";
}

export function StatTile({
  label,
  value,
  hint,
  accent = "neutral",
}: StatTileProps) {
  const valueTone =
    accent === "warning"
      ? "text-amber-800"
      : accent === "primary"
        ? "text-primary-dark"
        : "text-neutral-900";

  return (
    <div
      className={cardClasses(
        accent === "warning" ? "warning" : "default",
        "flex h-full flex-col p-4 lg:p-5",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-neutral-600">
          {label}
        </p>
        {accent === "warning" ? (
          <span
            aria-hidden="true"
            className="h-2 w-2 flex-shrink-0 rounded-full bg-amber-600"
          />
        ) : accent === "primary" ? (
          <span
            aria-hidden="true"
            className="h-2 w-2 flex-shrink-0 rounded-full bg-primary"
          />
        ) : null}
      </div>
      <p
        className={`mt-2 font-display text-3xl font-bold leading-none tracking-[0.01em] tabular-nums lg:text-4xl ${valueTone}`}
      >
        {value}
      </p>
      {hint ? (
        <p className="mt-2 text-[13px] leading-snug text-neutral-600">{hint}</p>
      ) : null}
    </div>
  );
}

/* --------------------------------------------------------------------------
 * Callout — accessible status/alert banner (replaces raw emoji & ad-hoc boxes)
 * ------------------------------------------------------------------------ */

export type CalloutTone = "info" | "success" | "warning" | "error";

const CALLOUT_STYLES: Record<
  CalloutTone,
  { container: string; icon: string; title: string }
> = {
  info: {
    container: "border-primary/25 bg-primary/[0.06] text-neutral-800",
    icon: "text-primary-dark",
    title: "text-primary-dark",
  },
  success: {
    container: "border-emerald-300 bg-emerald-50 text-emerald-950",
    icon: "text-emerald-700",
    title: "text-emerald-900",
  },
  warning: {
    container: "border-amber-300 bg-amber-50 text-amber-950",
    icon: "text-amber-800",
    title: "text-amber-950",
  },
  error: {
    container: "border-red-300 bg-red-50 text-red-950",
    icon: "text-accent-dark",
    title: "text-accent-dark",
  },
};

function CalloutIcon({
  tone,
  className,
}: {
  tone: CalloutTone;
  className?: string;
}) {
  if (tone === "success") {
    return (
      <svg
        className={className}
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
    );
  }
  if (tone === "error") {
    return (
      <svg
        className={className}
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
        />
      </svg>
    );
  }
  if (tone === "warning") {
    return (
      <svg
        className={className}
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
        />
      </svg>
    );
  }
  return (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z"
      />
    </svg>
  );
}

/**
 * Alert/status callout banner.
 * For dynamic client-side feedback toggled after user actions, prefer
 * `<LiveCallout>` so the ARIA live region node stays mounted in the DOM.
 */
export function Callout({
  tone = "info",
  title,
  children,
  role,
  className,
}: {
  tone?: CalloutTone;
  title?: string;
  children: ReactNode;
  role?: "status" | "alert";
  className?: string;
}) {
  const s = CALLOUT_STYLES[tone];
  return (
    <div
      role={role}
      aria-live={role === "status" ? "polite" : undefined}
      aria-atomic={role ? "true" : undefined}
      className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${s.container} ${className ?? ""}`.trim()}
    >
      <CalloutIcon
        tone={tone}
        className={`mt-0.5 h-5 w-5 flex-shrink-0 ${s.icon}`}
      />
      <div className="min-w-0 flex-1">
        {title ? <p className={`font-bold ${s.title}`}>{title}</p> : null}
        <div
          className={
            title ? "mt-0.5 text-sm leading-relaxed" : "leading-relaxed"
          }
        >
          {children}
        </div>
      </div>
    </div>
  );
}

export interface LiveCalloutProps {
  role: "status" | "alert";
  tone: CalloutTone;
  title?: string;
  message?: string | null;
  className?: string;
}

/**
 * Persistent ARIA live region wrapper around `<Callout>` for client forms and
 * action panels. Keeps the live-region container mounted before any status or
 * error message appears so screen readers announce dynamic updates reliably.
 */
export function LiveCallout({
  role,
  tone,
  title,
  message,
  className,
}: LiveCalloutProps) {
  return (
    <div
      role={role}
      aria-live={role === "status" ? "polite" : undefined}
      aria-atomic="true"
      className={message ? undefined : "empty:m-0"}
    >
      {message ? (
        <Callout tone={tone} title={title} className={className}>
          {message}
        </Callout>
      ) : null}
    </div>
  );
}

/* --------------------------------------------------------------------------
 * EmptyState — consistent zero-data panel
 * ------------------------------------------------------------------------ */

export function EmptyState({
  title,
  description,
  action,
  className,
}: {
  title?: string;
  description: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-2xl border border-dashed border-neutral-400 bg-white px-5 py-8 text-center ${className ?? ""}`.trim()}
    >
      {title ? (
        <p className="text-sm font-bold text-neutral-900">{title}</p>
      ) : null}
      <p
        className={`${title ? "mt-1" : ""} text-sm leading-relaxed text-neutral-600`}
      >
        {description}
      </p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
