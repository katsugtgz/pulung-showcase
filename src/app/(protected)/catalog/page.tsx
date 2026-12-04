import Link from "next/link";
import { getPackages } from "@/lib/catalog-data";
import type { TransmissionType } from "@/lib/catalog-data";
import { getSamplePriceDisclaimer } from "@/lib/copy";
import { formatIDR } from "@/lib/format";
import { CheckIcon, transmissionIconByKey } from "@/components/landing";
import { PageHeader } from "@/components/ui";
import { FOCUS_RING } from "@/lib/ui";

const TRANSMISSION_LABEL: Record<TransmissionType, string> = {
  manual: "Manual",
  matic: "Matic",
  mixed: "Kombinasi",
};

export default function CatalogPage() {
  const packages = getPackages();
  const sampleDisclaimer = getSamplePriceDisclaimer();

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Kursus Mengemudi Pulung"
        title="Katalog Paket"
        description="Pilih paket Manual, Matic, atau Kombinasi dengan armada Full AC sesuai kebutuhanmu."
      />

      {/* Aligned 3-column package grid matching public landing grammar */}
      <section aria-label="Daftar paket kursus">
        <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {packages.map((pkg) => {
            const isMixed = pkg.transmission === "mixed";
            const TransmissionIcon = transmissionIconByKey(pkg.transmission);
            return (
              <li key={pkg.id} className="h-full">
                <article
                  className={
                    isMixed
                      ? "flex h-full flex-col overflow-hidden rounded-2xl border-2 border-primary bg-primary-dark p-6 text-white shadow-xl shadow-primary/20 transition duration-200 hover:-translate-y-0.5"
                      : "flex h-full flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white p-6 text-neutral-900 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-primary/45 hover:shadow-md"
                  }
                >
                  <div className="mb-4 flex min-h-8 items-center justify-between gap-2">
                    <span
                      className={
                        isMixed
                          ? "inline-flex items-center gap-1.5 rounded-md border border-white/40 bg-primary px-2.5 py-1 font-display text-[13px] font-semibold uppercase tracking-[0.08em] text-white"
                          : "inline-flex items-center gap-1.5 rounded-md border border-neutral-300 bg-neutral-100 px-2.5 py-1 font-display text-[13px] font-semibold uppercase tracking-[0.08em] text-neutral-900"
                      }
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

                  <h2
                    className={`font-display text-[1.3rem] font-bold uppercase leading-[1.15] tracking-[0.01em] ${
                      isMixed ? "text-white" : "text-neutral-900"
                    }`}
                  >
                    {pkg.name}
                  </h2>

                  <dl
                    className={`my-5 grid grid-cols-3 divide-x border-y py-3.5 text-center ${
                      isMixed
                        ? "divide-white/25 border-white/25"
                        : "divide-neutral-200 border-neutral-200"
                    }`}
                  >
                    <div className="px-1">
                      <dt
                        className={`text-xs font-semibold uppercase tracking-wider ${
                          isMixed ? "text-white/95" : "text-neutral-600"
                        }`}
                      >
                        Sesi
                      </dt>
                      <dd
                        className={`mt-1.5 font-display text-xl font-bold leading-none tabular-nums ${
                          isMixed ? "text-white" : "text-neutral-900"
                        }`}
                      >
                        {pkg.sessionCount}x
                      </dd>
                    </div>
                    <div className="px-1">
                      <dt
                        className={`text-xs font-semibold uppercase tracking-wider ${
                          isMixed ? "text-white/95" : "text-neutral-600"
                        }`}
                      >
                        Durasi
                      </dt>
                      <dd
                        className={`mt-1.5 font-display text-xl font-bold leading-none tabular-nums ${
                          isMixed ? "text-white" : "text-neutral-900"
                        }`}
                      >
                        {pkg.durationHours} jam
                      </dd>
                    </div>
                    <div className="px-1">
                      <dt
                        className={`text-xs font-semibold uppercase tracking-wider ${
                          isMixed ? "text-white/95" : "text-neutral-600"
                        }`}
                      >
                        Armada
                      </dt>
                      <dd
                        className={`mt-1.5 font-display text-xl font-bold leading-none ${
                          isMixed ? "text-white" : "text-neutral-900"
                        }`}
                      >
                        {pkg.vehicle.replace(/^Mobil\s+/, "")}
                      </dd>
                    </div>
                  </dl>

                  <ul className="mb-6 flex flex-col gap-2.5">
                    {pkg.features.map((feature) => (
                      <li
                        key={feature}
                        className={`flex items-start gap-2.5 text-sm leading-snug ${
                          isMixed ? "text-white" : "text-neutral-700"
                        }`}
                      >
                        <CheckIcon
                          className={`mt-0.5 h-4 w-4 flex-shrink-0 ${
                            isMixed ? "text-white" : "text-primary-dark"
                          }`}
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <div
                    className={`mt-auto flex items-end justify-between gap-3 border-t pt-5 ${
                      isMixed ? "border-white/25" : "border-neutral-200"
                    }`}
                  >
                    <div className="flex flex-col">
                      <span
                        className={`text-xs font-semibold uppercase tracking-wide ${
                          isMixed ? "text-white/95" : "text-neutral-600"
                        }`}
                      >
                        Mulai dari
                      </span>
                      <span
                        className={`mt-1 font-display text-3xl font-bold leading-none tracking-[0.01em] tabular-nums ${
                          isMixed ? "text-white" : "text-neutral-900"
                        }`}
                      >
                        {formatIDR(pkg.priceIdr)}
                      </span>
                      <span
                        className={`mt-1 text-xs italic ${
                          isMixed ? "text-white/95" : "text-neutral-600"
                        }`}
                      >
                        {sampleDisclaimer}
                      </span>
                    </div>

                    <Link
                      href={`/catalog/${pkg.id}`}
                      aria-label={`Lihat detail ${pkg.name}`}
                      className={
                        isMixed
                          ? `inline-flex min-h-11 items-center justify-center rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-primary-dark shadow-xs transition hover:bg-neutral-100 active:scale-[0.98] ${FOCUS_RING.dark}`
                          : `inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-primary-dark active:scale-[0.98] ${FOCUS_RING.light}`
                      }
                    >
                      Lihat Detail
                    </Link>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
