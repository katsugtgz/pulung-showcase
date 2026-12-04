import type { Metadata } from "next";
import { getSesi, getSiswaById, getInstrukturById } from "@/lib/domain";
import { getBookableSesi } from "@/lib/jadwal-booking";
import { getBranchById } from "@/lib/catalog-data";
import { formatDate } from "@/lib/format";
import { PageHeader, StatTile } from "@/components/ui";
import { BookedSesiList } from "./components";
import type { BookedSesiDisplay, BookableSesiOption } from "./components";

export const metadata: Metadata = {
  title: "Jadwal Siswa — Admin Kursus Mengemudi Pulung",
};

export default function JadwalSiswaPage() {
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
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Manajemen Booking"
        title="Jadwal Siswa"
        description="Kelola booking sesi aktif — pindahkan ke slot lain atau batalkan jadwal peserta."
      />

      <div className="grid grid-cols-2 gap-3.5 sm:max-w-md">
        <StatTile
          label="Sesi Aktif"
          value={bookedSesi.length}
          hint="booking terjadwal"
          accent="primary"
        />
        <StatTile
          label="Slot Tersedia"
          value={bookableOptions.length}
          hint="siap dipesan siswa"
        />
      </div>

      <section aria-labelledby="booked-heading">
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
