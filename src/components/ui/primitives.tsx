import type { ReactNode } from "react";
import { badgeClasses, cardClasses, FOCUS_RING, type BadgeTone } from "@/lib/ui";
import { SegmentedMeter, type MeterSegment } from "@/components/portal/telemetry-widgets";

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
  eyebrow: ReactNode;
  title: string;
  description?: string;
  titleBadge?: ReactNode;
  action?: ReactNode;
  actionAlign?: "start" | "center" | "end";
  className?: string;
}

export function PageHeader({
  eyebrow,
  title,
  description,
  titleBadge,
  action,
  actionAlign = "center",
  className,
}: PageHeaderProps) {
  const alignCls =
    actionAlign === "start"
      ? "sm:items-start"
      : actionAlign === "end"
        ? "sm:items-end"
        : "sm:items-center";

  return (
    <header
      className={`flex flex-col gap-3 sm:flex-row ${alignCls} sm:justify-between ${className ?? ""}`.trim()}
    >
      <div className="min-w-0">
        <p className="inline-flex items-center gap-2 font-display text-sm font-semibold uppercase tracking-[0.14em] text-primary-dark">
          <span
            aria-hidden="true"
            className="inline-block h-2 w-2 rounded-full bg-primary"
          />
          {eyebrow}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-3">
          <h1 className="font-display text-3xl font-bold uppercase leading-[1.06] tracking-[0.01em] text-neutral-900 lg:text-4xl">
            {title}
          </h1>
          {titleBadge}
        </div>
        {description ? (
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-neutral-700 text-balance">
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="flex-shrink-0">{action}</div> : null}
    </header>
  );
}

/* --------------------------------------------------------------------------
 * StatusBadge — WCAG 1.4.1 non-color semantic micro-icons + high-contrast text
 * ------------------------------------------------------------------------ */

const DOT_COLORS: Record<BadgeTone, string> = {
  primary: "text-primary-dark",
  accent: "text-accent-dark",
  success: "text-emerald-900",
  warning: "text-amber-900",
  danger: "text-red-900",
  neutral: "text-neutral-700",
  inverted: "text-white",
};

function StatusGlyph({ tone }: { tone: BadgeTone }) {
  const cls = `h-3 w-3 flex-shrink-0 ${DOT_COLORS[tone]}`;
  if (tone === "success") {
    return (
      <svg className={cls} fill="none" stroke="currentColor" strokeWidth={2.8} viewBox="0 0 16 16" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.5 8.5l3 3 6-6.5" />
      </svg>
    );
  }
  if (tone === "warning") {
    return (
      <svg className={cls} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 16 16" aria-hidden="true">
        <circle cx={8} cy={8} r={5.75} />
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 5v3.25l2 1.25" />
      </svg>
    );
  }
  if (tone === "danger") {
    return (
      <svg className={cls} fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 16 16" aria-hidden="true">
        <path strokeLinecap="round" d="M4.5 4.5l7 7m0-7l-7 7" />
      </svg>
    );
  }
  if (tone === "primary") {
    return (
      <svg className={cls} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 16 16" aria-hidden="true">
        <rect x={2.25} y={3.25} width={11.5} height={10.5} rx={2} />
        <path strokeLinecap="round" d="M5.25 1.75v2.5M10.75 1.75v2.5M2.25 6.5h11.5" />
      </svg>
    );
  }
  return (
    <span
      aria-hidden="true"
      className={`h-1.5 w-1.5 flex-shrink-0 rounded-full ${
        tone === "inverted" ? "bg-white" : tone === "accent" ? "bg-accent" : "bg-neutral-700"
      }`}
    />
  );
}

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
      {dot ? <StatusGlyph tone={tone} /> : null}
      {children}
    </span>
  );
}

/* --------------------------------------------------------------------------
 * StatTile — KPI card with condensed display numeral + tabular-nums
 * Uses calm white elevation across all tiles (amber value accent only when
 * warning > 0) to prevent competing colored card spam above the fold.
 * ------------------------------------------------------------------------ */

export interface StatTileProps {
  label: string;
  value: string | number;
  hint?: ReactNode;
  accent?: "primary" | "warning" | "neutral";
  /** Optional proportional telemetry segments (OpenDota-inspired bar inside tile). */
  segments?: readonly MeterSegment[];
  segmentsAriaLabel?: string;
}

export function StatTile({
  label,
  value,
  hint,
  accent = "neutral",
  segments,
  segmentsAriaLabel,
}: StatTileProps) {
  const valueTone =
    accent === "warning"
      ? "text-amber-900"
      : "text-neutral-900";

  return (
    <div
      className={cardClasses(
        accent === "warning" ? "warning" : "default",
        `flex h-full flex-col p-4 lg:p-5 ${
          accent === "warning" ? "border-amber-600/75 bg-amber-50/85" : ""
        }`.trim(),
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-neutral-700">
          {label}
        </p>
      </div>
      <p
        className={`mt-2.5 font-display text-3xl font-bold leading-none tracking-[0.01em] tabular-nums lg:text-4xl ${valueTone}`}
      >
        {value}
      </p>
      {segments && segments.length > 0 ? (
        <SegmentedMeter
          segments={segments}
          ariaLabel={segmentsAriaLabel ?? `Distribusi ${label}`}
          className="mt-3"
        />
      ) : null}
      {hint ? (
        <p className="mt-auto pt-2.5 text-[13px] leading-snug text-neutral-700">
          {hint}
        </p>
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
      className={`flex flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-300 bg-white px-5 py-8 text-center ${className ?? ""}`.trim()}
    >
      <span
        aria-hidden="true"
        className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary-dark"
      >
        <svg
          className="h-5 w-5"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          viewBox="0 0 24 24"
        >
          <circle cx={12} cy={12} r={8} />
          <circle cx={12} cy={12} r={2.5} />
          <path strokeLinecap="round" d="M12 4v5.5M4.5 12H9.5M14.5 12h5" />
        </svg>
      </span>
      {title ? (
        <p className="text-sm font-bold text-neutral-900">{title}</p>
      ) : null}
      <p
        className={`${title ? "mt-1" : ""} max-w-md text-sm leading-relaxed text-neutral-600`}
      >
        {description}
      </p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
