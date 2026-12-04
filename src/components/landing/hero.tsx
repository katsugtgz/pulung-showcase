import Image from "next/image";
import {
  getActiveHeroVariant,
  getCta,
  getHeroCopy,
  getSeoCopy,
} from "@/lib/copy";
import { FOCUS_RING } from "@/lib/ui";
import { CheckIcon, ForwardArrowIcon } from "./icons";
import { HoverTilt } from "./hover-tilt";

/*
 * Hero — solid #1E6FB8 Pulung banner field (Primary Band #1 of max 2),
 * semantic <header id="hero"> inside <main> (preserves QA selectors header h1
 * and header a), compact ADR-004 white wordmark pill in the eyebrow,
 * white-framed conversion-red CTA (#lokasi) for >5:1 boundary
 * contrast on blue (WCAG 1.4.11), and a crisp flat editorial vector illustration
 * with an honest visible "Contoh" chip.
 *
 * Intentionally NOT wrapped in <Reveal> to protect LCP (design-contract §10).
 */
export function Hero() {
  const headline = getActiveHeroVariant().headline;
  const { subheadline, trustBar, coverageSummary, fleetBadge } = getHeroCopy();
  const cta = getCta();

  return (
    <header
      id="hero"
      className="relative overflow-hidden bg-primary px-4 pb-14 pt-7 text-white sm:px-6 lg:px-8 lg:pb-20 lg:pt-14"
    >
      <div className="mx-auto grid max-w-md items-center gap-9 lg:max-w-7xl lg:grid-cols-[1.12fr_0.88fr] lg:gap-12">
        <div>
          {/* Compact ADR-004 white wordmark pill + category eyebrow */}
          <p className="inline-flex flex-wrap items-center gap-2.5 font-display text-xs font-semibold uppercase tracking-[0.16em] text-white/95 sm:text-sm">
            <span
              aria-hidden="true"
              className="inline-block h-0.5 w-5 rounded-full bg-white"
            />
            <span className="rounded-md bg-white px-2 py-0.5 font-bold tracking-[0.18em] text-accent shadow-xs">
              PULUNG
            </span>
            <span aria-hidden="true" className="text-white/70">
              ·
            </span>
            <span>{getSeoCopy().keywords[0]}</span>
          </p>

          <h1 className="mt-4 font-display text-[2.25rem] font-bold uppercase leading-[1.03] tracking-[0.01em] text-balance sm:mt-5 sm:text-5xl lg:text-[3.4rem]">
            {headline}
          </h1>

          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-white text-pretty sm:mt-5 sm:text-base lg:text-lg">
            {subheadline}
          </p>

          {/* Clean inline checkmark highlights (avoids stacking redundant pill boxes on mobile) */}
          <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2.5 sm:mt-6">
            {trustBar.map((item) => (
              <li
                key={item.id}
                className="inline-flex items-center gap-2 text-sm font-semibold text-white"
              >
                <CheckIcon className="h-4 w-4 flex-shrink-0 text-white" />
                <span>{item.label}</span>
              </li>
            ))}
          </ul>

          {/* Primary conversion-red CTA with crisp white plate border (WCAG 1.4.11) + secondary outline CTA */}
          <div className="mt-7 flex w-full flex-col gap-3 sm:mt-8 sm:w-auto sm:flex-row">
            <a
              href={cta.primaryHref}
              className={`t-action group inline-flex min-h-12 items-center justify-center gap-2 whitespace-nowrap rounded-xl border-2 border-white bg-accent px-5 py-3 text-sm font-bold uppercase tracking-wide text-white shadow-lg shadow-primary-dark/40 sm:px-6 sm:py-3.5 sm:text-base ${FOCUS_RING.primary}`}
            >
              {cta.primary}
              <ForwardArrowIcon className="h-4 w-4 flex-shrink-0 transition-transform group-hover:translate-x-0.5" />
            </a>
            <a
              href={cta.secondaryHref}
              className={`t-action t-action-secondary inline-flex min-h-12 items-center justify-center whitespace-nowrap rounded-xl border-2 border-white/85 px-5 py-3 text-sm font-semibold text-white sm:px-6 sm:py-3.5 sm:text-base ${FOCUS_RING.primary}`}
            >
              {cta.secondary}
            </a>
          </div>
        </div>

        {/* Right column: flat editorial rambu vector graphic with honest "Contoh" tag */}
        <figure className="relative">
          <HoverTilt maxDegrees={5}>
            <div className="overflow-hidden rounded-2xl border border-white/40 bg-white p-3.5 text-neutral-900 shadow-2xl shadow-primary-dark/40 sm:p-4">
              <div className="relative aspect-[10/7] w-full overflow-hidden rounded-xl bg-neutral-50">
                <Image
                  src="/images/hero-placeholder.svg"
                  alt="Ilustrasi skematis kemudi dan rute latihan Safe Drive Training Kursus Mengemudi Pulung Surabaya"
                  fill
                  priority
                  sizes="(min-width: 1024px) 42vw, 100vw"
                  className="object-contain object-center"
                />
                <figcaption className="absolute left-2.5 top-2.5 rounded-md border border-neutral-300 bg-white/95 px-2.5 py-1 font-display text-xs font-semibold uppercase tracking-[0.12em] text-neutral-700 shadow-xs">
                  Contoh
                </figcaption>
              </div>

              {/* Practical fleet & coverage bar — zero duplication with CredibilityStrip */}
              <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-neutral-200 px-1 pt-3 text-[13px] font-semibold text-neutral-800">
                <span>{coverageSummary}</span>
                <span className="rounded-md bg-primary/10 px-2.5 py-1 font-display text-xs font-bold uppercase tracking-wider text-primary-dark">
                  {fleetBadge}
                </span>
              </div>
            </div>
          </HoverTilt>
        </figure>
      </div>
    </header>
  );
}
