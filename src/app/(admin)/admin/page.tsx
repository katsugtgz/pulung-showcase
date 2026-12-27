import type { Metadata } from "next";
import {
  getDomainSummary,
  getEffectiveEnrollmentStatus,
  getInstruktur,
  getPembayaran,
  getPembayaranByStatus,
  getSesi,
  getSiswa,
} from "@/lib/domain";
import { openVisitorStore } from "@/lib/domain/visitor-store";
import {
  getBranches,
  getBranchesByCluster,
  getClusters,
} from "@/lib/catalog-data";
import { formatIDR } from "@/lib/format";
import {
  CorridorPulseCard,
  PortalHeroBand,
  type CorridorMetric,
} from "@/components/portal";
import { StatTile } from "@/components/ui";
import { FOCUS_RING, getEnrollmentBucket } from "@/lib/ui";
import { OnboardingChecklist } from "./onboarding-checklist";
import {
  AdminPaymentHistory,
  AdminPendingQueue,
  AdminRecentStudents,
  AdminUpcomingSessions,
} from "./admin-sections";

export const metadata: Metadata = {
  title: "Dasbor Admin — Kursus Mengemudi Pulung",
};

interface AdminKpiCounts {
  totalSiswa: number;
  aktifSiswaCount: number;
  menungguSiswaCount: number;
  selesaiSiswaCount: number;
  totalInstruktur: number;
  instrukturBranchCount: number;
  totalBranches: number;
  terjadwalCount: number;
  tersediaCount: number;
  pendingCount: number;
  pendingTotalIdr: number;
  verifiedPaymentsCount: number;
}

function AdminMobileKpiRibbon({ counts }: { counts: AdminKpiCounts }) {
  const hasPending = counts.pendingCount > 0;
  return (
    <div
      aria-label="Ringkasan cepat operasional"
      className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:hidden"
    >
      <div className="rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 shadow-xs">
        <p className="font-display text-2xl font-bold leading-none tabular-nums text-neutral-900">
          {counts.totalSiswa}
        </p>
        <p className="mt-1 text-xs font-bold text-neutral-900">
          Siswa Terdaftar
        </p>
        <p className="text-[11px] font-medium text-neutral-700">
          {counts.aktifSiswaCount} aktif · {counts.menungguSiswaCount} tunggu · {counts.selesaiSiswaCount} selesai
        </p>
      </div>
      <div className="rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 shadow-xs">
        <p className="font-display text-2xl font-bold leading-none tabular-nums text-neutral-900">
          {counts.totalInstruktur}
        </p>
        <p className="mt-1 text-xs font-bold text-neutral-900">
          Instruktur Aktif
        </p>
        <p className="text-[11px] font-medium text-neutral-700">
          {counts.instrukturBranchCount} dari {counts.totalBranches} cabang
        </p>
      </div>
      <div className="rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 shadow-xs">
        <p className="font-display text-2xl font-bold leading-none tabular-nums text-neutral-900">
          {counts.terjadwalCount + counts.tersediaCount}
        </p>
        <p className="mt-1 text-xs font-bold text-neutral-900">
          Slot Latihan
        </p>
        <p className="text-[11px] font-medium text-neutral-700">
          {counts.terjadwalCount} terjadwal · {counts.tersediaCount} tersedia
        </p>
      </div>
      <a
        href="#pending-heading"
        className={`rounded-xl border px-3.5 py-2.5 shadow-xs transition ${FOCUS_RING.light} ${
          hasPending
            ? "border-amber-700 bg-amber-50 hover:bg-amber-100/70"
            : "border-neutral-200 bg-white"
        }`}
      >
        <p
          className={`font-display text-2xl font-bold leading-none tabular-nums ${
            hasPending ? "text-amber-950" : "text-neutral-900"
          }`}
        >
          {counts.pendingCount}
        </p>
        <p
          className={`mt-1 text-xs font-bold ${
            hasPending ? "text-amber-950" : "text-neutral-700"
          }`}
        >
          {hasPending ? "Perlu Verifikasi" : "Antrean Bersih"}
        </p>
        <p className="text-[11px] font-semibold tabular-nums text-amber-900">
          {hasPending ? `${formatIDR(counts.pendingTotalIdr)} · Lihat ↓` : "Semua terverifikasi"}
        </p>
      </a>
    </div>
  );
}

function AdminDesktopKpiGrid({ counts }: { counts: AdminKpiCounts }) {
  return (
    <section
      aria-labelledby="stats-heading"
      className="t-enter-delay-1 hidden lg:block"
    >
      <h2 id="stats-heading" className="sr-only">
        Ringkasan operasional
      </h2>
      <div className="grid grid-cols-4 gap-3.5">
        <StatTile
          label="Total Siswa"
          value={counts.totalSiswa}
          accent="primary"
          segments={[
            { id: "aktif", label: "Aktif", value: counts.aktifSiswaCount, tone: "primary" },
            { id: "menunggu", label: "Menunggu", value: counts.menungguSiswaCount, tone: "warning" },
            { id: "selesai", label: "Selesai", value: counts.selesaiSiswaCount, tone: "success" },
          ]}
          segmentsAriaLabel={`${counts.aktifSiswaCount} aktif, ${counts.menungguSiswaCount} menunggu, ${counts.selesaiSiswaCount} selesai`}
          hint={
            <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-medium text-neutral-700">
              <span className="inline-flex items-center gap-1 whitespace-nowrap">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-primary" />
                <span>{counts.aktifSiswaCount} aktif</span>
              </span>
              <span className="inline-flex items-center gap-1 whitespace-nowrap">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-amber-500" />
                <span>{counts.menungguSiswaCount} menunggu</span>
              </span>
              <span className="inline-flex items-center gap-1 whitespace-nowrap">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-emerald-600" />
                <span>{counts.selesaiSiswaCount} selesai</span>
              </span>
            </span>
          }
        />
        <StatTile
          label="Instruktur"
          value={counts.totalInstruktur}
          segments={[
            { id: "covered", label: "Cabang aktif", value: counts.instrukturBranchCount, tone: "primary" },
            {
              id: "uncovered",
              label: "Belum terisi",
              value: Math.max(0, counts.totalBranches - counts.instrukturBranchCount),
              tone: "neutral",
            },
          ]}
          segmentsAriaLabel={`Cakupan instruktur ${counts.instrukturBranchCount} dari ${counts.totalBranches} cabang Surabaya`}
          hint={
            <span className="flex flex-wrap items-center gap-x-1.5 text-[11px] font-medium text-neutral-700">
              <span className="font-semibold text-neutral-900">
                aktif di {counts.instrukturBranchCount} cabang
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {counts.instrukturBranchCount}/{counts.totalBranches} lokasi
              </span>
            </span>
          }
        />
        <StatTile
          label="Slot Jadwal"
          value={counts.terjadwalCount + counts.tersediaCount}
          segments={[
            { id: "booked", label: "Terjadwal", value: counts.terjadwalCount, tone: "primary" },
            { id: "open", label: "Tersedia", value: counts.tersediaCount, tone: "success" },
          ]}
          segmentsAriaLabel={`${counts.terjadwalCount} slot terjadwal dan ${counts.tersediaCount} slot tersedia`}
          hint={
            <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-medium text-neutral-700">
              <span className="inline-flex items-center gap-1 whitespace-nowrap">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-primary" />
                <span>{counts.terjadwalCount} terjadwal</span>
              </span>
              <span className="inline-flex items-center gap-1 whitespace-nowrap">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-emerald-600" />
                <span>{counts.tersediaCount} tersedia</span>
              </span>
            </span>
          }
        />
        <StatTile
          label="Perlu Verifikasi"
          value={counts.pendingCount}
          accent={counts.pendingCount > 0 ? "warning" : "neutral"}
          segments={[
            { id: "pending", label: "Menunggu", value: counts.pendingCount, tone: "warning" },
            { id: "done", label: "Terverifikasi", value: counts.verifiedPaymentsCount, tone: "neutral" },
          ]}
          segmentsAriaLabel={`${counts.pendingCount} menunggu dari ${counts.pendingCount + counts.verifiedPaymentsCount} transaksi`}
          hint={
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tabular-nums text-amber-950">
              {counts.pendingCount > 0 ? (
                <>
                  <span aria-hidden="true" className="h-2 w-2 rounded-full bg-amber-600" />
                  <span>
                    {counts.pendingCount} menunggu cek · {formatIDR(counts.pendingTotalIdr)}
                  </span>
                </>
              ) : (
                "Semua pembayaran lunas"
              )}
            </span>
          }
        />
      </div>
    </section>
  );
}

export default async function AdminDashboardPage() {
  await openVisitorStore();
  const summary = getDomainSummary();
  const allInstruktur = getInstruktur();
  const allBranches = getBranches();
  const coveredBranchIds = new Set(allInstruktur.map((i) => i.branchId));
  const instrukturBranchCount = coveredBranchIds.size;
  const uncoveredBranchIds = new Set(
    allBranches.filter((b) => !coveredBranchIds.has(b.id)).map((b) => b.id),
  );
  const pendingPayments = getPembayaranByStatus("pending");
  const pendingTotalIdr = pendingPayments.reduce(
    (sum, p) => sum + p.amountIdr,
    0,
  );
  const allPayments = getPembayaran();
  const nonPendingPayments = allPayments.filter((p) => p.status !== "pending");
  const verifiedPaymentsCount = allPayments.filter(
    (p) => p.status === "terverifikasi",
  ).length;
  const allSiswa = getSiswa();
  const recentSiswa = [...allSiswa]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5);
  const allSesi = getSesi();
  const terjadwalCount = allSesi.filter((s) => s.status === "dipesan").length;
  const tersediaCount = allSesi.filter((s) => s.status === "tersedia").length;
  const upcomingBookedSesi = allSesi
    .filter((s) => s.status === "dipesan")
    .sort((a, b) => a.date.localeCompare(b.date));

  const effectiveStatusById = new Map(
    allSiswa.map((s) => [s.id, getEffectiveEnrollmentStatus(s.id)]),
  );

  let aktifSiswaCount = 0;
  let menungguSiswaCount = 0;
  let selesaiSiswaCount = 0;
  for (const eff of effectiveStatusById.values()) {
    const bucket = getEnrollmentBucket(eff);
    if (bucket === "active") {
      aktifSiswaCount += 1;
    } else if (bucket === "waiting") {
      menungguSiswaCount += 1;
    } else {
      selesaiSiswaCount += 1;
    }
  }

  const counts: AdminKpiCounts = {
    totalSiswa: summary.totalSiswa,
    aktifSiswaCount,
    menungguSiswaCount,
    selesaiSiswaCount,
    totalInstruktur: summary.totalInstruktur,
    instrukturBranchCount,
    totalBranches: allBranches.length,
    terjadwalCount,
    tersediaCount,
    pendingCount: summary.pembayaranMenungguKonfirmasi,
    pendingTotalIdr,
    verifiedPaymentsCount,
  };

  const corridors: CorridorMetric[] = getClusters().map((cluster, idx) => {
    const clusterBranches = getBranchesByCluster(cluster.id);
    const branchIds = new Set(clusterBranches.map((b) => b.id));
    const siswaCount = allSiswa.filter((s) => branchIds.has(s.branchId)).length;
    const clusterInstruktur = allInstruktur.filter((i) =>
      branchIds.has(i.branchId),
    );
    const coveredBranchesCount = new Set(
      clusterInstruktur.map((i) => i.branchId),
    ).size;
    return {
      id: cluster.id,
      code: idx === 0 ? "A" : "B",
      name: idx === 0 ? "Koridor A · MERR / Selatan" : "Koridor B · Manyar / Pusat",
      branches: clusterBranches.map((b) => (b.isMain ? `${b.name} ★` : b.name)),
      branchCoverage: clusterBranches.map((b) => ({
        name: b.name,
        isMain: b.isMain,
        instructorCount: clusterInstruktur.filter((i) => i.branchId === b.id).length,
      })),
      siswaCount,
      instrukturCount: clusterInstruktur.length,
      coveredBranchesCount,
      whatsapp: cluster.whatsapp,
    };
  });

  return (
    <div className="flex flex-col gap-4 sm:gap-6 lg:gap-7">
      {/* Compact mobile heading keeps KPIs + pending queue immediately above fold + explicit Pratinjau safety pill */}
      <header className="flex items-end justify-between gap-2 md:hidden">
        <div className="min-w-0">
          <p className="font-display text-xs font-semibold uppercase tracking-[0.14em] text-primary-dark">
            Ringkasan Operasional · Surabaya
          </p>
          <h1 className="mt-0.5 font-display text-2xl font-bold uppercase leading-tight text-neutral-900">
            Dasbor Admin
          </h1>
        </div>
        <span className="flex-shrink-0 rounded-md border border-primary/30 bg-primary/10 px-2 py-0.5 font-display text-[11px] font-bold uppercase tracking-wider text-primary-dark">
          Mode Pratinjau
        </span>
      </header>

      <PortalHeroBand
        className="hidden md:block"
        eyebrow="Ringkasan Operasional · Surabaya"
        title="Dasbor Admin"
        description="Pantau antrean konfirmasi pembayaran, peserta terbaru, dan jadwal instruktur Pulung."
        aside={
          <div className="flex flex-col gap-0.5 text-left text-white">
            <p className="font-display text-xs font-bold uppercase tracking-wider text-white">
              Operasional Surabaya
            </p>
            <p className="font-display text-xl font-bold leading-tight text-white">
              {allBranches.length} Cabang · {corridors.length} Koridor
            </p>
            <p className="text-xs font-medium text-white">
              Senin–Sabtu · 08:00–17:00 WIB
            </p>
          </div>
        }
      />

      <AdminMobileKpiRibbon counts={counts} />
      <AdminDesktopKpiGrid counts={counts} />

      {/* Natural content-hugging 2-column desktop workspace (zero stretched hollow voids) */}
      <div className="t-enter-delay-2 grid grid-cols-1 items-start gap-5 sm:gap-6 lg:grid-cols-[1.12fr_0.88fr] lg:gap-7">
        <div className="flex flex-col gap-5 sm:gap-6">
          <AdminPendingQueue
            pendingPayments={pendingPayments}
            allSiswa={allSiswa}
            uncoveredBranchIds={uncoveredBranchIds}
          />
          <AdminPaymentHistory
            payments={nonPendingPayments}
            allSiswa={allSiswa}
          />
        </div>

        <div className="flex flex-col gap-5 sm:gap-6">
          <AdminRecentStudents
            recentSiswa={recentSiswa}
            effectiveStatusById={effectiveStatusById}
          />
          <CorridorPulseCard
            corridors={corridors}
            manageHref="/admin/jadwal-instruktur"
          />
          <AdminUpcomingSessions
            sessions={upcomingBookedSesi}
            allSiswa={allSiswa}
          />
        </div>
      </div>

      {/* Slim collapsible onboarding guide placed quietly below operational triage */}
      <OnboardingChecklist />
    </div>
  );
}
