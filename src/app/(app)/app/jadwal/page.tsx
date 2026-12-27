import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { getSesiBySiswa, getInstrukturById, getSiswaById } from "@/lib/domain";
import type { Siswa } from "@/lib/domain";
import { getBookableSesi } from "@/lib/jadwal-booking";
import { openVisitorStore } from "@/lib/domain/visitor-store";
import { getBranchById, getBranchCluster, getPackageById } from "@/lib/catalog-data";
import { formatDateWithDay } from "@/lib/format";
import { toInternationalDigits } from "@/lib/wa-router";
import { getMySiswaId } from "@/lib/auth/siswa-id";
import { PageHeader, StatTile, StatusBadge } from "@/components/ui";
import { WhatsappIcon } from "@/components/landing/icons";
import { FOCUS_RING } from "@/lib/ui";
import { BookableSlotList, MyBookingList } from "./components";
import type { SesiDisplay } from "./components";

const clerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

export const metadata: Metadata = {
  title: "Jadwal Latihan — Kursus Mengemudi Pulung",
};

const TRANSMISSION_NAME: Record<string, string> = {
  manual: "Manual",
  matic: "Matic",
  mixed: "Kombinasi",
};

function computeDurationMinutes(start: string, end: string): number {
  const [sh, sm] = start.split(":").map(Number);
  const [eh, em] = end.split(":").map(Number);
  const diff = eh * 60 + em - (sh * 60 + sm);
  return diff > 0 ? diff : 60;
}

function toSesiDisplay(
  s: ReturnType<typeof getBookableSesi>[number],
  packageLabel?: string,
): SesiDisplay {
  const instruktur = getInstrukturById(s.instrukturId);
  const branch = getBranchById(s.branchId);
  const corridorCode =
    branch.clusterId === "cluster_a_merr_selatan" ? "Koridor A" : "Koridor B";
  const transmissionsLabel =
    packageLabel ??
    instruktur.transmissions
      .map((t) => TRANSMISSION_NAME[t] ?? t)
      .join(" & ");
  return {
    ...s,
    instrukturName: instruktur.fullName,
    branchName: branch.name,
    branchAddress: branch.address,
    branchMapsLink: branch.mapsLink,
    corridorCode,
    dateFormatted: formatDateWithDay(s.date),
    durationMinutes: computeDurationMinutes(s.startTime, s.endTime),
    transmissionsLabel,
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
  await openVisitorStore();
  let userId: string | null = null;
  if (clerkEnabled) {
    const clerkAuth = await auth();
    userId = clerkAuth.userId;
  }
  const siswaId = getMySiswaId(userId);
  let siswa: Siswa;
  try {
    siswa = getSiswaById(siswaId);
  } catch {
    notFound();
  }
  const pkg = getPackageById(siswa.packageId);
  const studentBranch = getBranchById(siswa.branchId);
  const studentCluster = getBranchCluster(siswa.branchId);
  const corridorShort =
    studentBranch.clusterId === "cluster_a_merr_selatan"
      ? "Koridor A · MERR"
      : "Koridor B · Manyar";
  const adminWaHref = `https://wa.me/${toInternationalDigits(studentCluster.whatsapp)}`;
  const packageTransmissionLabel =
    TRANSMISSION_NAME[pkg.transmission] ?? pkg.transmission;

  const packageLabel = `60 mnt · Transmisi ${packageTransmissionLabel}`;
  const bookable = getBookableSesi().map((s) =>
    toSesiDisplay(s, packageLabel),
  );
  const groups = groupByDate(bookable);

  const siswaSessions = getSesiBySiswa(siswaId);
  const completedCount = siswaSessions.filter(
    (s) => s.status === "selesai",
  ).length;
  const bookedCount = siswaSessions.filter(
    (s) => s.status === "dipesan",
  ).length;
  const trackedCount = completedCount + bookedCount;
  const remainingQuota = Math.max(0, pkg.sessionCount - trackedCount);

  const myBookings: SesiDisplay[] = [];
  for (const s of siswaSessions) {
    if (s.status === "dipesan") {
      myBookings.push(toSesiDisplay(s, packageLabel));
    }
  }
  const nextBooking = myBookings[0];
  const earliestGroup = groups[0];

  return (
    <div className="flex flex-col gap-7">
      <PageHeader
        eyebrow={`Penjadwalan Sesi · Cabang ${studentBranch.name}`}
        title="Jadwal Latihan"
        description="Pilih slot jadwal yang tersedia untuk sesi mengemudi kamu bersama instruktur Pulung."
      />

      {/* Full-width 3-column telemetry row with balanced supporting density */}
      <div className="t-enter grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatTile
          label="Kuota Terpakai"
          value={`${trackedCount} / ${pkg.sessionCount}`}
          accent="primary"
          segments={[
            {
              id: "completed",
              label: "Selesai",
              value: completedCount,
              tone: "success",
            },
            {
              id: "used",
              label: "Terjadwal",
              value: bookedCount,
              tone: "primary",
            },
            {
              id: "left",
              label: "Tersisa",
              value: remainingQuota,
              tone: "neutral",
            },
          ]}
          segmentsAriaLabel={`${completedCount} selesai dan ${bookedCount} terjadwal dari ${pkg.sessionCount} sesi`}
          hint={
            <span className="inline-flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
              <span className="inline-flex items-center gap-1">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-emerald-600" />
                {completedCount} selesai
              </span>
              <span className="inline-flex items-center gap-1">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-primary" />
                {bookedCount} terjadwal
              </span>
              <span className="inline-flex items-center gap-1">
                <span aria-hidden="true" className="h-2 w-2 rounded-full border border-neutral-600 bg-neutral-200" />
                {remainingQuota} tersisa
              </span>
            </span>
          }
        />
        <StatTile
          label="Cabang Terdaftar"
          value={studentBranch.name}
          hint={
            nextBooking ? (
              <span className="flex flex-col gap-0.5 text-xs">
                <span className="font-semibold text-neutral-800">
                  {corridorShort} · 60 mnt/sesi
                </span>
                <span className="text-neutral-700">
                  Sesi berikut: {nextBooking.dateFormatted} · {nextBooking.startTime} WIB
                </span>
              </span>
            ) : (
              `${corridorShort} · 60 mnt/sesi praktik`
            )
          }
        />
        <StatTile
          label="Slot Terbuka"
          value={bookable.length}
          hint={
            earliestGroup ? (
              <span className="flex flex-col gap-0.5 text-xs">
                <span className="font-semibold text-neutral-800">
                  Tersebar di {groups.length} tanggal
                </span>
                <span className="text-neutral-700">
                  Terdekat: {earliestGroup.dateFormatted}
                </span>
              </span>
            ) : (
              "Belum ada slot terbuka"
            )
          }
        />
      </div>

      <div className="t-enter-delay-1 grid grid-cols-1 items-start gap-7 lg:grid-cols-[0.82fr_1.18fr]">
        {/* Active bookings — exact min-h-11 header lock matching Slot Tersedia + inline filter */}
        <section aria-labelledby="my-booking-heading">
          <div className="mb-3 flex sm:min-h-11 items-center gap-2.5">
            <h2
              id="my-booking-heading"
              className="font-display text-lg font-bold uppercase tracking-[0.02em] text-neutral-900"
            >
              Jadwal Kamu
            </h2>
            <StatusBadge tone="primary" dot>
              {myBookings.length} aktif
            </StatusBadge>
          </div>
          <MyBookingList bookings={myBookings} />
        </section>

        {/* Available slots — matched h-8 header + unified 4-scope segmented filter */}
        <section aria-labelledby="available-heading">
          <BookableSlotList
            headingId="available-heading"
            groups={groups}
            studentBranchId={siswa.branchId}
            studentBranchName={studentBranch.name}
            bookedDates={myBookings.map((b) => b.date)}
          />
        </section>
      </div>

      {/* Full-width operational policy & corridor WhatsApp support strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-neutral-200 bg-white px-5 py-4 text-xs leading-relaxed text-neutral-700 shadow-xs">
        <p className="min-w-0 flex-1">
          <strong className="font-semibold text-neutral-900">
            Aturan lintas cabang:
          </strong>{" "}
          Kuota paket berlaku di seluruh 5 cabang Surabaya; slot baru dibuka
          setiap minggu oleh admin.
        </p>
        <a
          href={adminWaHref}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex min-h-11 sm:min-h-10 flex-shrink-0 items-center gap-1.5 rounded-xl border border-[#075E54] bg-white px-3.5 py-2 text-xs font-bold text-[#075E54] transition hover:bg-[#075E54] hover:text-white ${FOCUS_RING.whatsapp}`}
        >
          <WhatsappIcon className="h-4 w-4" />
          <span>Chat Admin {corridorShort.split(" · ")[0]}</span>
        </a>
      </div>
    </div>
  );
}
