import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";
import { getSesiBySiswa, getInstrukturById } from "@/lib/domain";
import { getBookableSesi } from "@/lib/jadwal-booking";
import { getBranchById } from "@/lib/catalog-data";
import { formatDate } from "@/lib/format";
import { getMySiswaId } from "@/lib/auth/siswa-id";
import { PageHeader, StatusBadge } from "@/components/ui";
import { BookableSlotList, MyBookingList } from "./components";
import type { SesiDisplay } from "./components";

const clerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

export const metadata: Metadata = {
  title: "Pilih Jadwal — Kursus Mengemudi Pulung",
};

function toSesiDisplay(
  s: ReturnType<typeof getBookableSesi>[number],
): SesiDisplay {
  const instruktur = getInstrukturById(s.instrukturId);
  const branch = getBranchById(s.branchId);
  return {
    ...s,
    instrukturName: instruktur.fullName,
    branchName: branch.name,
    dateFormatted: formatDate(s.date),
  };
}

function groupByDate(sesiList: SesiDisplay[]) {
  const map = new Map<
    string,
    { date: string; dateFormatted: string; sesi: SesiDisplay[] }
  >();
  for (const s of sesiList) {
    if (!map.has(s.date)) {
      map.set(s.date, {
        date: s.date,
        dateFormatted: s.dateFormatted,
        sesi: [],
      });
    }
    map.get(s.date)!.sesi.push(s);
  }
  return [...map.values()].sort((a, b) => a.date.localeCompare(b.date));
}

export default async function JadwalSiswaPage() {
  let userId: string | null = null;
  if (clerkEnabled) {
    const clerkAuth = await auth();
    userId = clerkAuth.userId;
  }
  const siswaId = getMySiswaId(userId);

  const bookable = getBookableSesi().map(toSesiDisplay);
  const groups = groupByDate(bookable);

  const myBookings: SesiDisplay[] = [];
  for (const s of getSesiBySiswa(siswaId)) {
    if (s.status === "dipesan") myBookings.push(toSesiDisplay(s));
  }

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Penjadwalan Sesi"
        title="Pilih Jadwal"
        description="Pilih slot jadwal yang tersedia untuk sesi mengemudi kamu bersama instruktur Pulung."
      />

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        {/* Active bookings */}
        <section aria-labelledby="my-booking-heading">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2
              id="my-booking-heading"
              className="font-display text-xl font-bold uppercase tracking-[0.02em] text-neutral-900"
            >
              Jadwal Kamu
            </h2>
            <StatusBadge tone="primary">{myBookings.length} aktif</StatusBadge>
          </div>
          <MyBookingList bookings={myBookings} />
        </section>

        {/* Available slots */}
        <section aria-labelledby="available-heading">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2
              id="available-heading"
              className="font-display text-xl font-bold uppercase tracking-[0.02em] text-neutral-900"
            >
              Slot Tersedia
            </h2>
            <StatusBadge tone="success">{bookable.length} slot</StatusBadge>
          </div>
          <BookableSlotList groups={groups} />
        </section>
      </div>
    </div>
  );
}
