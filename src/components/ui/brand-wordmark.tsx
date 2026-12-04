import Link from "next/link";
import { FOCUS_RING, type FocusSurface } from "@/lib/ui";

export interface BrandWordmarkProps {
  /** When provided, renders as a Next.js Link; otherwise a static div. */
  href?: string;
  /** Accessible label when rendered as a Link. Defaults to "PULUNG — beranda". */
  ariaLabel?: string;
  /** Visual scale: "sm" for sticky navbars, "md" for footer/ID card. */
  size?: "sm" | "md";
  /** Background surface behind the plate (determines shadow & focus ring). */
  surface?: FocusSurface;
  /** Optional compact context tag beside the plate (e.g., "Admin", "Siswa"). */
  contextLabel?: string;
  className?: string;
}

const PLATE_SIZE = {
  sm: {
    plate: "rounded-lg px-3.5 py-1.5",
    word: "text-xl sm:text-2xl",
  },
  md: {
    plate: "rounded-lg px-4 py-2",
    word: "text-2xl sm:text-[1.75rem]",
  },
} as const;

/**
 * Canonical PULUNG brand wordmark lockup (DECISIONS.md ADR-004).
 *
 * Strictly pure typography — no invented monogram, icon, or emblem.
 * Preserves Pulung's 25-year red (#D22B3A) wordmark on a restrained crisp white
 * plate (~5.06:1 WCAG AA contrast on white) so it never sits directly on the
 * iso-luminant primary blue field.
 */
export function BrandWordmark({
  href,
  ariaLabel = "PULUNG — beranda",
  size = "sm",
  surface = "primary",
  contextLabel,
  className,
}: BrandWordmarkProps) {
  const s = PLATE_SIZE[size];
  const shadow =
    surface === "dark"
      ? "shadow-md shadow-black/25"
      : surface === "primary"
        ? "shadow-sm shadow-primary-dark/30"
        : "border border-neutral-300 shadow-xs";

  const plateContent = (
    <span
      className={`font-display font-bold uppercase leading-none tracking-[0.14em] text-accent ${s.word}`}
    >
      PULUNG
    </span>
  );

  const plateClasses = [
    href
      ? "inline-flex min-h-11 sm:min-h-9 select-none items-center justify-center bg-white transition"
      : "inline-flex min-h-9 select-none items-center justify-center bg-white transition",
    s.plate,
    shadow,
    href ? `hover:bg-neutral-50 ${FOCUS_RING[surface]}` : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  const plateNode = href ? (
    <Link href={href} aria-label={ariaLabel} className={plateClasses}>
      {plateContent}
    </Link>
  ) : (
    <div className={plateClasses}>{plateContent}</div>
  );

  if (!contextLabel) return plateNode;

  return (
    <div className="inline-flex items-center gap-2">
      {plateNode}
      <span
        className={
          surface === "primary" || surface === "dark"
            ? "inline-flex items-center rounded-md border border-white/40 bg-primary-dark px-2 py-1 font-display text-xs font-semibold uppercase tracking-[0.12em] text-white"
            : "inline-flex items-center rounded-md border border-primary/25 bg-primary/10 px-2 py-1 font-display text-xs font-semibold uppercase tracking-[0.12em] text-primary-dark"
        }
      >
        {contextLabel}
      </span>
    </div>
  );
}
