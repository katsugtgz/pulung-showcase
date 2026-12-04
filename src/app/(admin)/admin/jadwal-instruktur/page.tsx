import type { Metadata } from "next";
import { getInstruktur, getSesiByInstruktur } from "@/lib/domain";
import { getBranchById } from "@/lib/catalog-data";
import { formatDate } from "@/lib/format";
import { PageHeader } from "@/components/ui";
import { cardClasses } from "@/lib/ui";
import { TambahSesiForm, SesiList } from "./components";

export const metadata: Metadata = {
  title: "Jadwal Instruktur — Admin Kursus Mengemudi Pulung",
};

export default function JadwalInstrukturPage() {
  const instrukturList = getInstruktur();

  const groups = instrukturList.map((instruktur) => {
    const branch = getBranchById(instruktur.branchId);
    const sesi = getSesiByInstruktur(instruktur.id).map((s) => ({
      ...s,
      branchName: getBranchById(s.branchId).name,
      dateFormatted: formatDate(s.date),
    }));
    return { instruktur, branch, sesi };
  });

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Penjadwalan Armada"
        title="Jadwal Instruktur"
        description="Kelola slot ketersediaan instruktur — tambah, ubah, atau hapus sesi latihan."
      />

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[0.85fr_1.15fr]">
        {/* Left: sticky add slot form */}
        <section
          aria-labelledby="tambah-heading"
          className={cardClasses("default", "p-5 sm:p-6 lg:sticky lg:top-24")}
        >
          <h2
            id="tambah-heading"
            className="mb-4 font-display text-lg font-bold uppercase tracking-[0.02em] text-neutral-900"
          >
            Tambah Sesi Baru
          </h2>
          <TambahSesiForm instrukturList={instrukturList} />
        </section>

        {/* Right: sessions grouped by instructor */}
        <div className="flex flex-col gap-7">
          {groups.map(({ instruktur, branch, sesi }) => (
            <section
              key={instruktur.id}
              aria-labelledby={`instruktur-${instruktur.id}-heading`}
            >
              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                <h2
                  id={`instruktur-${instruktur.id}-heading`}
                  className="font-display text-xl font-bold uppercase tracking-[0.02em] text-neutral-900"
                >
                  {instruktur.fullName}
                </h2>
                <span className="text-[13px] font-semibold text-neutral-600">
                  Cabang {branch.name} · {sesi.length} sesi
                </span>
              </div>
              <SesiList sesi={sesi} />
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
