import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  getEffectiveEnrollmentStatus,
  getInstrukturById,
  getSiswaById,
  getPembayaranBySiswa,
  getSesiBySiswa,
  nextEnrollmentStatus,
  type Pembayaran,
  type Sesi,
} from "@/lib/domain";
import {
  getBranchCluster,
  getPackageById,
  getBranchById,
  getPackages,
  getBranches,
} from "@/lib/catalog-data";
import { formatDate, formatDateWithDay, formatIDR } from "@/lib/format";
import {
  SegmentedMeter,
  SessionQuotaLegend,
  TransitRouteStepper,
  type TransitStep,
} from "@/components/portal";
import { EmptyState, PageHeader, StatusBadge } from "@/components/ui";
import {
  cardClasses,
  FOCUS_RING,
  formatPaymentMethod,
  getEnrollmentStatusUI,
  getPaymentStatusUI,
  getSesiStatusUI,
} from "@/lib/ui";
import { EditSiswaForm } from "../edit-form";
import { AdvanceStatusForm } from "../advance-status-form";

interface PageProps {
  params: Promise<{ id: string }>;
}

const STEPS: readonly TransitStep[] = [
  { key: "menunggu_bayar", label: "Bayar", fullLabel: "Menunggu Pembayaran" },
  {
    key: "menunggu_konfirmasi",
    label: "Cek Admin",
    fullLabel: "Cek Pembayaran",
  },
  { key: "terkonfirmasi", label: "Aktif", fullLabel: "Pendaftaran Aktif" },
  { key: "jadwal_dipilih", label: "Jadwal", fullLabel: "Jadwal Dipilih" },
  { key: "selesai", label: "Selesai", fullLabel: "Kursus Selesai" },
];

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  try {
    const siswa = getSiswaById(id);
    return {
      title: `${siswa.fullName} — Kelola Siswa — Kursus Mengemudi Pulung`,
    };
  } catch {
    return { title: "Siswa tidak ditemukan — Kursus Mengemudi Pulung" };
  }
}

function SiswaPaymentsCard({
  pembayaranList,
}: {
  pembayaranList: readonly Pembayaran[];
}) {
  return (
    <section
      aria-labelledby="pembayaran-heading"
      className={cardClasses("default", "overflow-hidden")}
    >
      <div className="flex items-center justify-between gap-2 border-b border-neutral-200 bg-neutral-50/70 px-5 py-3.5">
        <h2
          id="pembayaran-heading"
          className="font-display text-lg font-bold uppercase tracking-[0.02em] text-neutral-900"
        >
          Riwayat Pembayaran
        </h2>
        <span className="text-xs font-semibold tabular-nums text-neutral-600">
          {pembayaranList.length} transaksi
        </span>
      </div>

      {pembayaranList.length === 0 ? (
        <div className="p-5">
          <EmptyState description="Belum ada riwayat pembayaran." />
        </div>
      ) : (
        <ul className="divide-y divide-neutral-200">
          {pembayaranList.map((pembayaran) => {
            const pembayaranPkg = getPackageById(pembayaran.packageId);
            const payUi = getPaymentStatusUI(pembayaran.status);
            const year = (pembayaran.verifiedAt ?? pembayaran.createdAt).slice(
              0,
              4,
            );
            const digits = pembayaran.id.replace(/\D+/g, "") || "001";
            const refCode = `${
              pembayaran.status === "terverifikasi" ? "INV" : "PAY"
            }/${year}/${digits.padStart(3, "0")}`;
            return (
              <li
                key={pembayaran.id}
                className="flex items-start justify-between gap-3 p-4 sm:p-5"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-neutral-900">
                    {pembayaranPkg.name}
                  </p>
                  <p className="mt-0.5 text-xs text-neutral-700">
                    {pembayaran.status === "terverifikasi" ? (
                      <Link
                        href={`/app/invoice/${pembayaran.id}/unduh`}
                        prefetch={false}
                        className={`inline-flex items-center gap-1 font-mono font-semibold text-primary-dark underline decoration-primary/40 underline-offset-2 hover:text-primary ${FOCUS_RING.light}`}
                      >
                        <svg
                          className="h-3.5 w-3.5 flex-shrink-0"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={2.2}
                          viewBox="0 0 24 24"
                          aria-hidden="true"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                          />
                        </svg>
                        <span>{refCode}</span>
                      </Link>
                    ) : (
                      <span className="font-mono font-semibold text-neutral-800">
                        {refCode}
                      </span>
                    )}{" "}
                    · {formatPaymentMethod(pembayaran.method)} ·{" "}
                    {formatDate(pembayaran.createdAt)}
                  </p>
                  {pembayaran.verifiedAt ? (
                    <p className="mt-0.5 text-xs font-medium text-neutral-600">
                      Diverifikasi {formatDate(pembayaran.verifiedAt)}
                    </p>
                  ) : null}
                </div>
                <div className="flex flex-shrink-0 flex-col items-end gap-1.5">
                  <span className="font-display text-xl font-bold leading-none tabular-nums text-neutral-900">
                    {formatIDR(pembayaran.amountIdr)}
                  </span>
                  <StatusBadge tone={payUi.tone} dot>
                    {payUi.label}
                  </StatusBadge>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function SiswaSessionsCard({
  sesiList,
  completedSesiCount,
  bookedSesiCount,
  trackedSesiCount,
  remainingSesi,
  totalSessions,
}: {
  sesiList: readonly Sesi[];
  completedSesiCount: number;
  bookedSesiCount: number;
  trackedSesiCount: number;
  remainingSesi: number;
  totalSessions: number;
}) {
  return (
    <section
      aria-labelledby="sesi-heading"
      className={cardClasses("default", "flex flex-col overflow-hidden")}
    >
      <div className="flex items-center justify-between gap-2 border-b border-neutral-200 bg-neutral-50/70 px-5 py-3.5">
        <h2
          id="sesi-heading"
          className="font-display text-lg font-bold uppercase tracking-[0.02em] text-neutral-900"
        >
          Jadwal Sesi
        </h2>
        <span className="rounded bg-primary/10 px-2.5 py-1 text-xs font-bold tabular-nums text-primary-dark">
          {trackedSesiCount} / {totalSessions} sesi
        </span>
      </div>

      <div className="flex flex-col gap-4 p-5">
        <div>
          <SegmentedMeter
            ariaLabel={`${completedSesiCount} selesai, ${bookedSesiCount} terjadwal dari ${totalSessions} sesi`}
            segments={[
              {
                id: "completed",
                label: "Selesai",
                value: completedSesiCount,
                tone: "success",
              },
              {
                id: "booked",
                label: "Terjadwal",
                value: bookedSesiCount,
                tone: "primary",
              },
              {
                id: "remaining",
                label: "Tersisa",
                value: remainingSesi,
                tone: "neutral",
              },
            ]}
          />
          <SessionQuotaLegend
            completed={completedSesiCount}
            booked={bookedSesiCount}
            remaining={remainingSesi}
            className="mt-2"
          />
        </div>

        {sesiList.length === 0 ? (
          <div className="mt-4 flex flex-1 flex-col justify-center">
            <EmptyState description="Belum ada sesi yang terdaftar." />
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-neutral-200 rounded-xl border border-neutral-200 bg-neutral-50/60">
            {sesiList.map((sesi) => {
              const sesiUi = getSesiStatusUI(sesi.status);
              const instruktur = getInstrukturById(sesi.instrukturId);
              const sesiBranch = getBranchById(sesi.branchId);
              return (
                <li
                  key={sesi.id}
                  className="flex items-start justify-between gap-3 p-3.5 sm:p-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-neutral-900">
                      {formatDateWithDay(sesi.date)}
                    </p>
                    <p className="mt-0.5 font-display text-base font-bold leading-tight tabular-nums text-primary-dark">
                      {sesi.startTime}–{sesi.endTime} WIB
                    </p>
                    <p className="mt-1 text-xs text-neutral-700">
                      {instruktur.fullName} · Cabang {sesiBranch.name}
                    </p>
                  </div>
                  <StatusBadge tone={sesiUi.tone} dot>
                    {sesiUi.label}
                  </StatusBadge>
                </li>
              );
            })}
          </ul>
        )}

        {remainingSesi > 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-neutral-300 bg-neutral-50/70 px-3.5 py-2.5 text-xs">
            <span className="font-medium text-neutral-700">
              {remainingSesi} sesi tersisa belum dijadwalkan
            </span>
            <Link
              href="/admin/jadwal-siswa"
              className={`font-semibold text-primary-dark underline-offset-4 hover:underline ${FOCUS_RING.light}`}
            >
              Kelola Jadwal →
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  );
}

export default async function AdminSiswaDetailPage({ params }: PageProps) {
  const { id } = await params;

  let siswa;
  try {
    siswa = getSiswaById(id);
  } catch {
    notFound();
  }

  const pkg = getPackageById(siswa.packageId);
  const branch = getBranchById(siswa.branchId);
  const cluster = getBranchCluster(branch.id);
  const corridorLabel =
    cluster.id === "cluster_a_merr_selatan"
      ? "Koridor A · MERR"
      : "Koridor B · Manyar";
  const pembayaranList = getPembayaranBySiswa(siswa.id);
  const sesiList = getSesiBySiswa(siswa.id);
  const completedSesiCount = sesiList.filter(
    (s) => s.status === "selesai",
  ).length;
  const bookedSesiCount = sesiList.filter(
    (s) => s.status === "dipesan",
  ).length;
  const trackedSesiCount = completedSesiCount + bookedSesiCount;
  const remainingSesi = Math.max(0, pkg.sessionCount - trackedSesiCount);
  const packages = getPackages();
  const branches = getBranches();
  const effectiveStatus = getEffectiveEnrollmentStatus(siswa.id);
  const nextStatuses = nextEnrollmentStatus(effectiveStatus);
  const statusUi = getEnrollmentStatusUI(effectiveStatus);
  const currentStepIdx = Math.max(
    0,
    STEPS.findIndex((s) => s.key === effectiveStatus),
  );
  const participantCode = `PLG-${siswa.createdAt.slice(0, 4)}-${(siswa.id.replace(/\D+/g, "") || "001").padStart(3, "0")}`;

  return (
    <div className="flex flex-col gap-6 lg:gap-7">
      <nav aria-label="Breadcrumb">
        <Link
          href="/admin/siswa"
          className={`-ml-2 inline-flex min-h-11 sm:min-h-10 items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-semibold text-primary-dark transition hover:bg-primary/10 hover:text-primary ${FOCUS_RING.light}`}
        >
          ← Daftar Siswa
        </Link>
      </nav>

      <PageHeader
        eyebrow={`Detail Peserta · ${participantCode} · ${corridorLabel}`}
        title={siswa.fullName}
        description={`${pkg.name} (${pkg.sessionCount} sesi) · Cabang ${branch.name} · Terdaftar ${formatDate(siswa.createdAt)}`}
        action={
          <StatusBadge tone={statusUi.tone} dot>
            {statusUi.label}
          </StatusBadge>
        }
      />

      {/* Unified Transit Stepper + Integrated Lifecycle Transition Action Bar */}
      <section
        aria-labelledby="stepper-heading"
        className={cardClasses("default", "t-enter overflow-hidden")}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 bg-neutral-50/70 px-5 py-3.5">
          <h2
            id="stepper-heading"
            className="font-display text-lg font-bold uppercase tracking-[0.02em] text-neutral-900"
          >
            Posisi Tahapan Pendaftaran
          </h2>
          <StatusBadge tone={statusUi.tone} dot>
            Tahap {currentStepIdx + 1} dari {STEPS.length}
          </StatusBadge>
        </div>

        <div className="p-5 sm:p-6">
          <TransitRouteStepper
            steps={STEPS}
            currentIndex={currentStepIdx}
            ariaLabel={`Tahapan pendaftaran ${siswa.fullName}`}
            compact
            allCompleted={effectiveStatus === "selesai"}
          />

          <div className="mt-5 border-t border-neutral-200 pt-4">
            <AdvanceStatusForm
              siswaId={siswa.id}
              currentStatus={effectiveStatus}
              nextStatuses={nextStatuses}
              trackedSessionsCount={trackedSesiCount}
              totalSessionsCount={pkg.sessionCount}
            />
          </div>
        </div>
      </section>

      {/* Natural content-hugging 5:7 lower split (zero stretched hollow voids) */}
      <div className="t-enter-delay-1 grid grid-cols-1 items-start gap-6 lg:grid-cols-[5fr_7fr]">
        {/* Left: Edit Data Siswa */}
        <section
          aria-labelledby="edit-heading"
          className={cardClasses("default", "flex flex-col overflow-hidden")}
        >
          <div className="border-b border-neutral-200 bg-neutral-50/70 px-5 py-3.5">
            <h2
              id="edit-heading"
              className="font-display text-lg font-bold uppercase tracking-[0.02em] text-neutral-900"
            >
              Edit Data Siswa
            </h2>
          </div>
          <div className="flex flex-col p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-neutral-200 bg-neutral-50/80 px-3.5 py-2.5 text-xs">
              <span className="font-semibold text-neutral-700">
                Koordinasi {corridorLabel}
              </span>
              <span className="font-mono font-bold tabular-nums text-neutral-900">
                WA Admin: {cluster.whatsapp}
              </span>
            </div>
            <EditSiswaForm
              siswa={siswa}
              packages={packages}
              branches={branches}
              verifiedNotice={
                pembayaranList.some((p) => p.status === "terverifikasi")
                  ? "Pembayaran paket ini sudah terverifikasi. Pastikan perubahan paket atau cabang disepakati bersama."
                  : undefined
              }
            />
          </div>
        </section>

        {/* Right: Payments + Enriched Scheduled Sessions with progress meter */}
        <div className="flex flex-col gap-6">
          <SiswaPaymentsCard pembayaranList={pembayaranList} />
          <SiswaSessionsCard
            sesiList={sesiList}
            completedSesiCount={completedSesiCount}
            bookedSesiCount={bookedSesiCount}
            trackedSesiCount={trackedSesiCount}
            remainingSesi={remainingSesi}
            totalSessions={pkg.sessionCount}
          />
        </div>
      </div>
    </div>
  );
}
