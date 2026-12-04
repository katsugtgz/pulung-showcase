import { getPackages } from "@/lib/catalog-data";
import { PackageCard } from "@/components/landing";
import { PageHeader } from "@/components/ui";

export default function CatalogPage() {
  const packages = getPackages();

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
