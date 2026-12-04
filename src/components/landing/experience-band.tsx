import { getBranches, getClusters, getPackages } from "@/lib/catalog-data";
import { SectionHeader } from "@/components/ui";

/*
 * Experience band — light-polarity architectural stats band (bg-white) between
 * Packages and LocationPicker. Keeps the landing strictly within design-contract
 * §5's max-2 primary blue bands (Hero + FinalCta/Footer) while delivering crisp
 * primary-blue kilometer-post numerals in a balanced 2-column desktop split.
 */
export function ExperienceBand() {
  const branchCount = getBranches().length;
  const clusterCount = getClusters().length;
  const packageCount = getPackages().length;

  return (
    <section
      aria-label="Pengalaman Pulung"
      className="border-y border-neutral-200 bg-white px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
    >
      <div className="mx-auto grid max-w-md items-center gap-10 lg:max-w-7xl lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
        {/* Left column: narrative + accreditation */}
        <div>
          <SectionHeader
            eyebrow="Pengalaman yang Bisa Dipercaya"
            title="Lebih dari 25 tahun mengajar Surabaya berkendara dengan aman."
            description="Pulung mengajar calon pengemudi Surabaya berkendara dengan aman dan percaya diri. Setiap cabang punya admin klaster yang siap membantu pendaftaranmu."
          />

          <p className="mt-6 inline-flex items-center gap-2 rounded-lg border border-primary/25 bg-primary/[0.06] px-4 py-2 text-[13px] font-semibold text-primary-dark">
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-primary"
            />
            Terdaftar KORLANTAS POLRI &amp; Dishub Surabaya
          </p>
        </div>

        {/* Right column: crisp 2x2 architectural stat grid */}
        <dl className="grid grid-cols-2 gap-4">
          <div className="rounded-2xl border border-neutral-200 bg-neutral-50/80 p-5 sm:p-6">
            <dt className="text-xs font-semibold uppercase tracking-wider text-neutral-600">
              Tahun Berdiri
            </dt>
            <dd className="mt-2 font-display text-4xl font-bold leading-none tracking-[0.01em] tabular-nums text-primary-dark sm:text-5xl">
              2000
            </dd>
          </div>
          <div className="rounded-2xl border border-neutral-200 bg-neutral-50/80 p-5 sm:p-6">
            <dt className="text-xs font-semibold uppercase tracking-wider text-neutral-600">
              Cabang Aktif
            </dt>
            <dd className="mt-2 flex items-baseline gap-1.5 font-display text-4xl font-bold leading-none tracking-[0.01em] tabular-nums text-primary-dark sm:text-5xl">
              {branchCount}
              <span className="font-sans text-sm font-semibold tracking-normal text-neutral-700">
                cabang
              </span>
            </dd>
          </div>
          <div className="rounded-2xl border border-neutral-200 bg-neutral-50/80 p-5 sm:p-6">
            <dt className="text-xs font-semibold uppercase tracking-wider text-neutral-600">
              Klaster Area
            </dt>
            <dd className="mt-2 flex items-baseline gap-1.5 font-display text-4xl font-bold leading-none tracking-[0.01em] tabular-nums text-primary-dark sm:text-5xl">
              {clusterCount}
              <span className="font-sans text-sm font-semibold tracking-normal text-neutral-700">
                klaster
              </span>
            </dd>
          </div>
          <div className="rounded-2xl border border-neutral-200 bg-neutral-50/80 p-5 sm:p-6">
            <dt className="text-xs font-semibold uppercase tracking-wider text-neutral-600">
              Pilihan Paket
            </dt>
            <dd className="mt-2 flex items-baseline gap-1.5 font-display text-4xl font-bold leading-none tracking-[0.01em] tabular-nums text-primary-dark sm:text-5xl">
              {packageCount}
              <span className="font-sans text-sm font-semibold tracking-normal text-neutral-700">
                paket
              </span>
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
