import type { Metadata } from "next";
import { getInstruktur, getSesiByInstruktur } from "@/lib/domain";
import { openVisitorStore } from "@/lib/domain/visitor-store";
import { getBranchById } from "@/lib/catalog-data";
import { formatDate } from "@/lib/format";
import { PageHeader, StatusBadge } from "@/components/ui";
import { cardClasses } from "@/lib/ui";
import { TambahSesiForm, SesiList } from "./components";

export const metadata: Metadata = {
  title: "Jadwal Instruktur — Admin Kursus Mengemudi Pulung",
};

export default async function JadwalInstrukturPage() {
  await openVisitorStore();
  const instrukturList = getInstruktur();

  const groups = instrukturList.map((instruktur) => {
    const branch = getBranchById(instruktur.branchId);
    const sesi = getSesiByInstruktur(instruktur.id).map((s) => ({
      ...s,
      branchName: getBranchById(s.branchId).name,
      dateFormatted: formatDate(s.date),
    }));
    const openCount = sesi.filter((s) => s.status === "tersedia").length;
    return { instruktur, branch, sesi, openCount };
  });

  return (
    <div className="flex flex-col gap-7">
      <PageHeader
        eyebrow="Penjadwalan Armada"
        title="Jadwal Instruktur"
        description="Kelola slot ketersediaan instruktur — tambah, ubah, atau hapus sesi latihan di seluruh cabang."
      />

      <div className="t-enter grid grid-cols-1 items-start gap-7 lg:grid-cols-[0.85fr_1.15fr]">
        {/* Left: sticky add slot form */}
        <section
          aria-labelledby="tambah-heading"
          className={cardClasses("default", "p-5 sm:p-6 lg:sticky lg:top-20")}
        >
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2
              id="tambah-heading"
              className="font-display text-lg font-bold uppercase tracking-[0.02em] text-neutral-900"
            >
              Tambah Sesi Baru
            </h2>
            <span className="rounded-md bg-primary/10 px-2 py-0.5 font-display text-xs font-bold uppercase tracking-wider text-primary-dark">
              Slot Baru
            </span>
          </div>
          <TambahSesiForm instrukturList={instrukturList} />
        </section>

        {/* Right: sessions grouped by instructor inside crisp framed panels */}
        <div className="flex flex-col gap-6">
          {groups.map(({ instruktur, branch, sesi, openCount }) => (
            <section
              key={instruktur.id}
              aria-labelledby={`instruktur-${instruktur.id}-heading`}
              className={cardClasses("default", "overflow-hidden")}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 bg-neutral-50/90 px-5 py-3.5">
                <div className="flex items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary font-display text-sm font-bold text-white"
                  >
                    {instruktur.fullName.charAt(0)}
                  </span>
                  <div>
                    <h2
                      id={`instruktur-${instruktur.id}-heading`}
                      className="font-display text-lg font-bold uppercase leading-tight tracking-[0.02em] text-neutral-900"
                    >
                      {instruktur.fullName}
                    </h2>
                    <p className="text-xs font-medium text-neutral-600">
                      Cabang {branch.name} · {sesi.length} sesi total
                    </p>
                  </div>
                </div>
                <StatusBadge tone={openCount > 0 ? "success" : "neutral"} dot>
                  {openCount} tersedia
                </StatusBadge>
              </div>

              <div className="p-4 sm:p-5">
                <SesiList sesi={sesi} />
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
