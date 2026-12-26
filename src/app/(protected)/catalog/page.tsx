import { getBranches, getPackages } from "@/lib/catalog-data";
import { PackageCard } from "@/components/landing";
import { PortalHeroBand } from "@/components/portal";

export default function CatalogPage() {
  const packages = getPackages();
  const branchCount = getBranches().length;

  return (
    <div className="flex flex-col gap-7">
      <PortalHeroBand
        eyebrow="Kursus Mengemudi Pulung · Surabaya"
        title="Katalog Paket"
        description="Bandingkan program Manual, Matic, dan Kombinasi dengan armada Full AC, instruktur sabar, dan jadwal fleksibel di 5 cabang Surabaya."
        aside={
          <dl className="grid grid-cols-3 gap-4 text-center sm:gap-6">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-white">
                Program
              </dt>
              <dd className="mt-0.5 font-display text-2xl font-bold leading-none tabular-nums text-white">
                {packages.length}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-white">
                Cabang
              </dt>
              <dd className="mt-0.5 font-display text-2xl font-bold leading-none tabular-nums text-white">
                {branchCount}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-white">
                Armada
              </dt>
              <dd className="mt-0.5 font-display text-2xl font-bold leading-none text-white">
                Full AC
              </dd>
            </div>
          </dl>
        }
      />

      {/* Aligned 3-column package grid matching public landing grammar */}
      <section aria-label="Daftar paket kursus" className="t-enter-delay-1">
        <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {packages.map((pkg) => (
            <li key={pkg.id} className="h-full">
              <PackageCard
                pkg={pkg}
                headingLevel="h2"
                ctaLabel="Lihat Detail"
                ctaAriaLabel={`Lihat detail ${pkg.name}`}
              />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
