import type { ReactNode } from "react";

export interface PortalHeroBandProps {
  eyebrow: string;
  /** Optional right-aligned chip on the eyebrow row (e.g., mobile preview badge). */
  eyebrowRight?: ReactNode;
  title: string;
  description?: string;
  /** Optional metadata chips under the description (e.g., package, branch, status). */
  meta?: ReactNode;
  /** Right-aligned telemetry gauge, status badge, or quick action slot. */
  aside?: ReactNode;
  /** Tightens mobile vertical padding so primary tasks stay above the fold at 390px. */
  compactMobile?: boolean;
  /** Hides the aside container on small screens (< sm) to preserve above-the-fold space. */
  hideAsideOnMobile?: boolean;
  /** Hides the description paragraph on small screens (< sm) when compact mobile density is needed. */
  hideDescriptionOnMobile?: boolean;
  className?: string;
}

/**
 * Pulung Blue architectural hero command band shared across the main dashboards
 * (/dashboard, /app, /admin). Carries the landing page's unmistakable #1E6FB8
 * polarity, blueprint coordinate grid, and Barlow Condensed rambu typography
 * into the authenticated portals with razor-clean rounded corners.
 */
export function PortalHeroBand({
  eyebrow,
  eyebrowRight,
  title,
  description,
  meta,
  aside,
  compactMobile = false,
  hideAsideOnMobile = false,
  hideDescriptionOnMobile = false,
  className,
}: PortalHeroBandProps) {
  const padCls = compactMobile
    ? "px-4 py-3.5 sm:px-7 sm:py-6"
    : "px-5 py-5 sm:px-7 sm:py-6";

  return (
    <header
      className={`t-enter relative overflow-hidden rounded-2xl border border-primary-dark bg-primary text-white shadow-md shadow-primary/15 transit-grid-primary ${padCls} ${className ?? ""}`.trim()}
    >
      <div className="relative flex flex-col gap-3 sm:gap-4 lg:flex-row lg:items-center lg:justify-between lg:gap-5">
        <div className="min-w-0 max-w-2xl">
          <div className="flex items-center justify-between gap-2">
            <p className="inline-flex items-center gap-2 font-display text-xs font-semibold uppercase tracking-[0.14em] text-white sm:text-sm">
              <span
                aria-hidden="true"
                className="inline-block h-0.5 w-4 rounded-full bg-white"
              />
              {eyebrow}
            </p>
            {eyebrowRight}
          </div>
          <h1
            className={`mt-1 font-display font-bold uppercase leading-[1.04] tracking-[0.01em] text-balance text-white ${
              compactMobile
                ? "text-2xl sm:text-4xl"
                : "text-3xl sm:text-4xl"
            }`}
          >
            {title}
          </h1>
          {description ? (
            <p
              className={`mt-1 text-sm leading-relaxed text-white text-pretty sm:mt-1.5 sm:text-[15px] ${
                hideDescriptionOnMobile ? "hidden sm:block" : ""
              }`}
            >
              {description}
            </p>
          ) : null}
          {meta ? (
            <div className="mt-2.5 flex flex-wrap items-center gap-2.5 sm:mt-3">{meta}</div>
          ) : null}
        </div>

        {aside ? (
          <div
            className={`flex-shrink-0 rounded-xl border border-white/30 bg-primary-dark/80 px-3.5 py-2.5 shadow-xs sm:px-4 sm:py-3 ${
              hideAsideOnMobile ? "hidden sm:block" : ""
            }`}
          >
            {aside}
          </div>
        ) : null}
      </div>
    </header>
  );
}
