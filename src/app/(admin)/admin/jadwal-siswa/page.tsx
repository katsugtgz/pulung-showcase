import type { Metadata } from "next";
import { getSesi, getSiswaById, getInstrukturById } from "@/lib/domain";
import { getBookableSesi } from "@/lib/jadwal-booking";
import { openVisitorStore } from "@/lib/domain/visitor-store";
import { getBranchById } from "@/lib/catalog-data";
import { formatDate } from "@/lib/format";
import { PageHeader, StatTile } from "@/components/ui";
import { BookedSesiList } from "./components";
import type { BookedSesiDisplay, BookableSesiOption } from "./components";

export const metadata: Metadata = {
  title: "Jadwal Siswa — Admin Kursus Mengemudi Pulung",
};

export default async function JadwalSiswaPage() {
  await openVisitorStore();
  const bookedSesi: BookedSesiDisplay[] = [];
  for (const s of getSesi()) {
    if (s.status !== "dipesan") continue;
    let siswaName = "Siswa tidak dikenal";
    try {
      siswaName = getSiswaById(s.siswaId!).fullName;
    } catch {
      // fallback
    }
    const instruktur = getInstrukturById(s.instrukturId);
    const branch = getBranchById(s.branchId);
    bookedSesi.push({
      id: s.id,
      siswaName,
      instrukturName: instruktur.fullName,
      branchName: branch.name,
      date: s.date,
      dateFormatted: formatDate(s.date),
      startTime: s.startTime,
      endTime: s.endTime,
    });
  }
  bookedSesi.sort((a, b) => a.date.localeCompare(b.date));

  const bookableOptions: BookableSesiOption[] = getBookableSesi().map((s) => {
    const instruktur = getInstrukturById(s.instrukturId);
    const branch = getBranchById(s.branchId);
    return {
      id: s.id,
      instrukturName: instruktur.fullName,
      branchName: branch.name,
      dateFormatted: formatDate(s.date),
      startTime: s.startTime,
      endTime: s.endTime,
    };
  });

  return (
    <div className="flex flex-col gap-7">
      <PageHeader
        eyebrow="Manajemen Booking"
        title="Jadwal Siswa"
        description="Kelola booking sesi aktif — pindahkan ke slot lain atau batalkan jadwal peserta."
      />

      <div className="t-enter grid grid-cols-1 gap-4 sm:grid-cols-2">
        <StatTile
          label="Sesi Aktif"
          value={bookedSesi.length}
          accent="primary"
          segments={[
            { id: "booked", label: "Aktif", value: bookedSesi.length, tone: "primary" },
            { id: "open", label: "Tersedia", value: bookableOptions.length, tone: "neutral" },
          ]}
          segmentsAriaLabel={`${bookedSesi.length} sesi aktif dari ${bookedSesi.length + bookableOptions.length} total slot`}
          hint={
            <span className="inline-flex items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-primary" />
                {bookedSesi.length} terjadwal
              </span>
              <span className="inline-flex items-center gap-1">
                <span aria-hidden="true" className="h-2 w-2 rounded-full border border-neutral-600 bg-neutral-200" />
                {bookableOptions.length} tersedia
              </span>
            </span>
          }
        />
        <StatTile
          label="Slot Tersedia"
          value={bookableOptions.length}
          hint="slot siap dipesan oleh peserta"
        />
      </div>

      <section aria-labelledby="booked-heading" className="t-enter-delay-1">
        <h2
          id="booked-heading"
          className="mb-3 font-display text-xl font-bold uppercase tracking-[0.02em] text-neutral-900"
        >
          Sesi Aktif ({bookedSesi.length})
        </h2>
        <BookedSesiList
          sesiList={bookedSesi}
          bookableOptions={bookableOptions}
        />
      </section>
    </div>
  );
}
