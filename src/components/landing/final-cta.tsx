import { getCta, getSectionBody, getSectionHeader } from "@/lib/copy";
import { ForwardArrowIcon } from "@/components/landing/icons";
import { FOCUS_RING } from "@/lib/ui";

/*
 * Final-cta — closing conversion band after FAQ (Primary Band #2 of max 2 per
 * design-contract §5). Pure editorial typography (zero cartoon clipart) paired
 * with a white-framed conversion-red CTA (#lokasi) and a non-red secondary
 * outline link (#packages) per design-contract §13.
 */
export function FinalCta() {
  const cta = getCta();
  const header = getSectionHeader("final-cta");
  const body = getSectionBody("final-cta");

  return (
    <section
      id="final-cta"
      aria-label="Penutup — mulai kursus mengemudi"
      className="relative overflow-hidden bg-primary px-4 py-16 text-white sm:px-6 lg:px-8 lg:py-22"
    >
      <div className="relative mx-auto max-w-md lg:max-w-3xl">
        <div className="flex flex-col items-center text-center">
          <p className="font-display text-sm font-semibold uppercase tracking-[0.14em] text-white">
            Langkah Selanjutnya
          </p>
          <h2 className="mx-auto mt-2.5 max-w-2xl font-display text-3xl font-bold uppercase leading-[1.05] tracking-[0.01em] text-balance text-white sm:text-4xl lg:text-5xl">
            {header}
          </h2>
          <div
            aria-hidden="true"
            className="road-line-x mx-auto mt-5 w-24 opacity-75 [--road-color:#fff]"
          />
          <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-pretty text-white lg:text-base">
            {body}
          </p>

          <div className="mt-8 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
            <a
              href={cta.primaryHref}
              className={`t-action group inline-flex min-h-12 items-center justify-center gap-2.5 rounded-xl border-2 border-white bg-accent px-7 py-3.5 text-base font-bold uppercase tracking-wide text-white shadow-lg shadow-primary-dark/35 transition hover:bg-accent-dark active:scale-[0.98] ${FOCUS_RING.primary}`}
            >
              {cta.primary}
              <ForwardArrowIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </a>
            <a
              href={cta.secondaryHref}
              className={`t-action t-action-secondary inline-flex min-h-12 items-center justify-center rounded-xl border-2 border-white/85 px-6 py-3.5 text-base font-semibold text-white transition active:scale-[0.98] ${FOCUS_RING.primary}`}
            >
              {cta.secondary}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
