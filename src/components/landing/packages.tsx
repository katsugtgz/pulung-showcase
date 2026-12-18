import Link from "next/link";
import { getPackages } from "@/lib/catalog-data";
import type { Package, TransmissionType } from "@/lib/catalog-data";
import {
  getSamplePriceDisclaimer,
  getSectionBody,
  getSectionHeader,
} from "@/lib/copy";
import { formatIDR } from "@/lib/format";
import { CheckIcon, transmissionIconByKey } from "@/components/landing";
import { SectionHeader } from "@/components/ui";
import { FOCUS_RING } from "@/lib/ui";

const TRANSMISSION_LABEL: Record<TransmissionType, string> = {
  manual: "Manual",
  matic: "Matic",
  mixed: "Kombinasi",
};

const TRANSMISSION_CHIP_CLASS: Record<TransmissionType, string> = {
  manual: "border-neutral-300 bg-neutral-100 text-neutral-900",
  matic: "border-neutral-300 bg-neutral-100 text-neutral-900",
  mixed: "border-white/40 bg-primary text-white",
};

const PACKAGE_TONE_STYLES = {
  mixed: {
    article:
      "relative flex h-full flex-col overflow-hidden rounded-2xl border-2 border-primary bg-primary-dark p-6 text-white shadow-xl shadow-primary/20 transition duration-200 hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0",
    heading: "text-white",
    specGrid: "divide-white/25 border-white/25",
    mutedLabel: "text-white/95",
    strongValue: "text-white",
    featureText: "text-white",
    featureIcon: "text-white",
    footerBorder: "border-white/25",
    cta: `inline-flex min-h-11 items-center justify-center rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-primary-dark shadow-xs transition hover:bg-neutral-100 active:scale-[0.98] motion-reduce:transition-none ${FOCUS_RING.dark}`,
  },
  standard: {
    article:
      "flex h-full flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white p-6 text-neutral-900 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-primary/45 hover:shadow-md motion-reduce:transition-none motion-reduce:hover:translate-y-0",
    heading: "text-neutral-900",
    specGrid: "divide-neutral-200 border-neutral-200",
    mutedLabel: "text-neutral-600",
    strongValue: "text-neutral-900",
    featureText: "text-neutral-700",
    featureIcon: "text-primary-dark",
    footerBorder: "border-neutral-200",
    cta: `inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-primary-dark active:scale-[0.98] motion-reduce:transition-none ${FOCUS_RING.light}`,
  },
} as const;

/*
 * Paket (#packages) — tiga kartu dari getPackages(): Manual, Matic, Kombinasi.
 *
 * Struktur vertikal seragam di ketiga kartu tanpa sticker dekoratif asimetris.
 * Kartu Kombinasi memakai bg-primary-dark (#185A99) + border-primary dengan
 * badge faktual "2 Transmisi" (tanpa klaim popularitas).
 */
export interface PackageCardProps {
  pkg: Package;
  headingLevel?: "h2" | "h3";
  ctaLabel?: string;
  ctaAriaLabel?: string;
}

export function PackageCard({
  pkg,
  headingLevel = "h3",
  ctaLabel = "Pelajari",
  ctaAriaLabel = `${ctaLabel} ${pkg.name}`,
}: PackageCardProps) {
  const isMixed = pkg.transmission === "mixed";
  const tone = PACKAGE_TONE_STYLES[isMixed ? "mixed" : "standard"];
  const TransmissionIcon = transmissionIconByKey(pkg.transmission);
  const sampleDisclaimer = getSamplePriceDisclaimer();
  const Heading = headingLevel;
  const headingClass =
    headingLevel === "h2"
      ? "font-display text-[1.3rem] font-bold uppercase leading-[1.15] tracking-[0.01em]"
      : "font-display text-2xl font-bold uppercase leading-[1.12] tracking-[0.01em]";

  return (
    <article className={tone.article}>
      {/* Top meta strip — identical height across all 3 cards */}
      <div className="mb-4 flex min-h-8 items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-display text-[13px] font-semibold uppercase tracking-[0.08em] ${TRANSMISSION_CHIP_CLASS[pkg.transmission]}`}
        >
          <TransmissionIcon className="h-3.5 w-3.5" />
          {TRANSMISSION_LABEL[pkg.transmission]}
        </span>

        {isMixed ? (
          <span className="rounded-full bg-white px-2.5 py-1 font-display text-xs font-bold uppercase tracking-[0.08em] text-primary-dark">
            2 Transmisi
          </span>
        ) : null}
      </div>

      {/* Balanced title slot */}
      <Heading className={`${headingClass} ${tone.heading}`}>
        {pkg.name}
      </Heading>

      {/* 3-column spec strip — unified baseline across Sesi, Durasi, Mobil */}
      <dl
        className={`my-5 grid grid-cols-3 divide-x border-y py-3.5 text-center ${tone.specGrid}`}
      >
        <div className="px-1">
          <dt
            className={`text-xs font-semibold uppercase tracking-wider ${tone.mutedLabel}`}
          >
            Sesi
          </dt>
          <dd
            className={`mt-1.5 font-display text-xl font-bold leading-none tabular-nums ${tone.strongValue}`}
          >
            {pkg.sessionCount}x
          </dd>
        </div>
        <div className="px-1">
          <dt
            className={`text-xs font-semibold uppercase tracking-wider ${tone.mutedLabel}`}
          >
            Durasi
          </dt>
          <dd
            className={`mt-1.5 font-display text-xl font-bold leading-none tabular-nums ${tone.strongValue}`}
          >
            {pkg.durationHours} jam
          </dd>
        </div>
        <div className="px-1">
          <dt
            className={`text-xs font-semibold uppercase tracking-wider ${tone.mutedLabel}`}
          >
            Armada
          </dt>
          <dd
            className={`mt-1.5 font-display text-xl font-bold leading-none ${tone.strongValue}`}
          >
            {pkg.vehicle.replace(/^Mobil\s+/, "")}
          </dd>
        </div>
      </dl>

      {/* Feature checklist */}
      <ul className="mb-6 flex flex-col gap-2.5">
        {pkg.features.map((feature) => (
          <li
            key={feature}
            className={`flex items-start gap-2.5 text-sm leading-snug ${tone.featureText}`}
          >
            <CheckIcon
              className={`mt-0.5 h-4 w-4 flex-shrink-0 ${tone.featureIcon}`}
            />
            <span>{feature}</span>
          </li>
        ))}
      </ul>

      {/* Price + CTA footer */}
      <div
        className={`mt-auto flex items-end justify-between gap-3 border-t pt-5 ${tone.footerBorder}`}
      >
        <div className="flex flex-col">
          <span
            className={`text-xs font-semibold uppercase tracking-wide ${tone.mutedLabel}`}
          >
            Mulai dari
          </span>
          <span
            className={`mt-1 font-display text-3xl font-bold leading-none tracking-[0.01em] tabular-nums ${tone.strongValue}`}
          >
            {formatIDR(pkg.priceIdr)}
          </span>
          <span className={`mt-1 text-xs italic ${tone.mutedLabel}`}>
            {sampleDisclaimer}
          </span>
        </div>

        <Link
          href={`/catalog/${pkg.id}`}
          aria-label={ctaAriaLabel}
          className={tone.cta}
        >
          {ctaLabel}
        </Link>
      </div>
    </article>
  );
}

export function Packages() {
  const packages = getPackages();

  return (
    <section
      id="packages"
      aria-labelledby="packages-heading"
      className="scroll-mt-32 bg-neutral-50 px-4 py-14 sm:px-6 lg:scroll-mt-24 lg:px-8 lg:py-20"
    >
      <div className="mx-auto max-w-md md:max-w-5xl lg:max-w-7xl">
        <SectionHeader
          id="packages-heading"
          eyebrow="Pilihan Program"
          title={getSectionHeader("paket")}
          description={getSectionBody("paket")}
        />

        <ul className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {packages.map((pkg) => (
            <li key={pkg.id} className="h-full">
              <PackageCard pkg={pkg} />
            </li>
          ))}
        </ul>

        <p className="mt-6 text-[13px] text-neutral-600">
          Harga aktual bersifat dinamis dan dapat dikonfirmasi ke admin cabang
          via WhatsApp.
        </p>
      </div>
    </section>
  );
}
