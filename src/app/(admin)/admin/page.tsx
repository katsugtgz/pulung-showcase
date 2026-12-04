import Link from "next/link";
import type { Metadata } from "next";
import {
  getDomainSummary,
  getPembayaran,
  getPembayaranByStatus,
  getSesi,
  getSesiBySiswa,
  getSiswa,
} from "@/lib/domain";
import { formatDate, formatIDR } from "@/lib/format";
import { getBranches, getPackageById } from "@/lib/catalog-data";
import {
  EmptyState,
  PageHeader,
  StatTile,
  StatusBadge,
} from "@/components/ui";
import {
  cardClasses,
  FOCUS_RING,
  formatPaymentMethod,
  getEnrollmentStatusUI,
  getPaymentStatusUI,
  resolveEffectiveEnrollmentStatus,
} from "@/lib/ui";
import PembayaranActionButtons from "./PembayaranActionButtons";
import { OnboardingChecklist } from "./onboarding-checklist";

export const metadata: Metadata = {
  title: "Dasbor Admin — Kursus Mengemudi Pulung",
};

export default function AdminDashboardPage() {
  const summary = getDomainSummary();
  const branchCount = getBranches().length;
  const pendingPayments = getPembayaranByStatus("pending");
  const pendingSiswaIds = new Set(pendingPayments.map((p) => p.siswaId));
  const allPayments = getPembayaran();
  const nonPendingPayments = allPayments.filter((p) => p.status !== "pending");
  const allSiswa = getSiswa();
  const recentSiswa = allSiswa.slice(0, 5);
  const allSesi = getSesi();
  const terjadwalCount = allSesi.filter((s) => s.status === "dipesan").length;
  const tersediaCount = allSesi.filter((s) => s.status === "tersedia").length;

  // Reconcile student counts with /admin/siswa filter definitions so KPIs match directory chips exactly
  let aktifSiswaCount = 0;
  let menungguSiswaCount = 0;
  let selesaiSiswaCount = 0;
  for (const s of allSiswa) {
    const eff = resolveEffectiveEnrollmentStatus(s.enrollmentStatus, {
      bookedSesiCount: getSesiBySiswa(s.id).filter((x) => x.status === "dipesan")
        .length,
      hasPendingPayment: pendingSiswaIds.has(s.id),
    });
    if (eff === "terkonfirmasi" || eff === "jadwal_dipilih") {
      aktifSiswaCount += 1;
    } else if (eff === "menunggu_bayar" || eff === "menunggu_konfirmasi") {
      menungguSiswaCount += 1;
    } else if (eff === "selesai") {
      selesaiSiswaCount += 1;
    }
  }

  return (
    <div className="flex flex-col gap-6 lg:gap-8">
      <PageHeader
        eyebrow="Ringkasan Operasional"
        title="Dasbor Admin"
        description="Pantau antrean konfirmasi pembayaran, status peserta terbaru, dan jadwal instruktur Kursus Mengemudi Pulung."
      />

      {/* Slim collapsible onboarding bar — keeps KPIs & queue above the fold */}
      <OnboardingChecklist />

      {/* Pending payment jump banner (visible text matches accessible name — WCAG 2.5.3) */}
      {pendingPayments.length > 0 ? (
        <a
          href="#pending-heading"
          className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3.5 text-sm font-semibold text-amber-950 transition hover:bg-amber-100/80 ${FOCUS_RING.light}`}
        >
          <span className="flex items-center gap-3">
            <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-amber-200/90 text-amber-950">
              <svg
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0"
                />
              </svg>
            </span>
            <span>
              {pendingPayments.length} pembayaran menunggu verifikasi admin
            </span>
          </span>
          <span className="text-[13px] font-bold text-amber-900">
            Tinjau antrean <span aria-hidden="true">↓</span>
          </span>
        </a>
      ) : null}

      {/* Balanced 4-tile KPI strip (every tile has a hint, zero border-l-4 distortion) */}
      <section aria-labelledby="stats-heading">
        <h2 id="stats-heading" className="sr-only">
          Ringkasan operasional
        </h2>
        <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
          <StatTile
            label="Total Siswa"
            value={summary.totalSiswa}
            hint={
              <span className="flex flex-col gap-0.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-1.5">
                <span className="whitespace-nowrap">{aktifSiswaCount} aktif</span>
                <span className="hidden sm:inline" aria-hidden="true">
                  ·
                </span>
                <span className="whitespace-nowrap">
                  {menungguSiswaCount} menunggu
                </span>
                <span className="hidden sm:inline" aria-hidden="true">
                  ·
                </span>
                <span className="whitespace-nowrap">
                  {selesaiSiswaCount} selesai
                </span>
              </span>
            }
            accent="primary"
          />
          <StatTile
            label="Instruktur"
            value={summary.totalInstruktur}
            hint={`aktif di ${branchCount} cabang`}
          />
          <StatTile
            label="Slot Aktif"
            value={terjadwalCount + tersediaCount}
            hint={
              <span className="flex flex-col gap-0.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-1.5">
                <span className="whitespace-nowrap">
                  {terjadwalCount} terjadwal
                </span>
                <span className="hidden sm:inline" aria-hidden="true">
                  ·
                </span>
                <span className="whitespace-nowrap">
                  {tersediaCount} tersedia
                </span>
              </span>
            }
          />
          <StatTile
            label="Verifikasi"
            value={summary.pembayaranMenungguKonfirmasi}
            hint="pembayaran menunggu cek"
            accent={
              summary.pembayaranMenungguKonfirmasi > 0 ? "warning" : "neutral"
            }
          />
        </div>
      </section>

      {/* Main 2-column operational workspace */}
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1.12fr_0.88fr]">
        {/* Left: Payments queue & history */}
        <div className="flex flex-col gap-8">
          <section aria-labelledby="pending-heading">
            <div className="mb-3 flex min-h-11 sm:min-h-9 items-center justify-between gap-2">
              <h2
                id="pending-heading"
                className="scroll-mt-24 font-display text-xl font-bold uppercase tracking-[0.02em] text-neutral-900"
              >
                Antrean Pembayaran
              </h2>
              <StatusBadge
                tone={pendingPayments.length > 0 ? "warning" : "neutral"}
                dot
              >
                {pendingPayments.length} antrean
              </StatusBadge>
            </div>

            {pendingPayments.length === 0 ? (
              <EmptyState description="Tidak ada pembayaran menunggu konfirmasi." />
            ) : (
              <ul className="flex flex-col gap-3.5">
                {pendingPayments.map((payment) => {
                  const siswa = allSiswa.find(
                    (s) => s.id === payment.siswaId,
                  );
                  const pkg = getPackageById(payment.packageId);
                  return (
                    <li
                      key={payment.id}
                      className={cardClasses("warning-outline", "p-5")}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          {siswa ? (
                            <Link
                              href={`/admin/siswa/${siswa.id}`}
                              className={`rounded-sm text-base font-bold text-neutral-900 hover:text-primary-dark hover:underline ${FOCUS_RING.light}`}
                            >
                              {siswa.fullName}
                            </Link>
                          ) : (
                            <p className="text-base font-bold text-neutral-900">
                              Siswa tidak dikenal
                            </p>
                          )}
                          <p className="mt-1 text-[13px] leading-snug text-neutral-700">
                            {pkg.name}
                          </p>
                          <p className="mt-0.5 text-[13px] text-neutral-600">
                            {formatPaymentMethod(payment.method)} ·{" "}
                            {formatDate(payment.createdAt)}
                          </p>
                        </div>
                        <span className="flex-shrink-0 font-display text-2xl font-bold leading-none tabular-nums text-neutral-900">
                          {formatIDR(payment.amountIdr)}
                        </span>
                      </div>
                      <PembayaranActionButtons pembayaranId={payment.id} />
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {nonPendingPayments.length > 0 ? (
            <section aria-labelledby="history-heading">
              <h2
                id="history-heading"
                className="mb-3 font-display text-xl font-bold uppercase tracking-[0.02em] text-neutral-900"
              >
                Riwayat Pembayaran
              </h2>
              <ul className="flex flex-col gap-3">
                {nonPendingPayments.map((payment) => {
                  const siswa = allSiswa.find(
                    (s) => s.id === payment.siswaId,
                  );
                  const pkg = getPackageById(payment.packageId);
                  const payUi = getPaymentStatusUI(payment.status);
                  return (
                    <li
                      key={payment.id}
                      className={cardClasses(
                        "default",
                        "flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5",
                      )}
                    >
                      <div className="min-w-0">
                        {siswa ? (
                          <Link
                            href={`/admin/siswa/${siswa.id}`}
                            className={`rounded-sm text-sm font-bold text-neutral-900 hover:text-primary-dark hover:underline ${FOCUS_RING.light}`}
                          >
                            {siswa.fullName}
                          </Link>
                        ) : (
                          <p className="text-sm font-bold text-neutral-900">
                            Siswa tidak dikenal
                          </p>
                        )}
                        <p className="mt-0.5 text-[13px] text-neutral-700">
                          {pkg.name}
                        </p>
                        <p className="mt-0.5 text-[13px] text-neutral-600">
                          {formatPaymentMethod(payment.method)} ·{" "}
                          {formatDate(payment.createdAt)}
                        </p>
                      </div>
                      <div className="flex flex-shrink-0 flex-col items-end gap-1.5">
                        <span className="font-display text-xl font-bold leading-none tabular-nums text-neutral-900">
                          {formatIDR(payment.amountIdr)}
                        </span>
                        <StatusBadge tone={payUi.tone} dot>
                          {payUi.label}
                        </StatusBadge>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ) : null}
        </div>

        {/* Right: Recent students (canonical semantic StatusBadges) + Quick module links */}
        <div className="flex flex-col gap-8">
          <section aria-labelledby="siswa-heading">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2
                id="siswa-heading"
                className="font-display text-xl font-bold uppercase tracking-[0.02em] text-neutral-900"
              >
                Siswa Terbaru
              </h2>
              <Link
                href="/admin/siswa"
                className={`inline-flex min-h-11 sm:min-h-9 items-center gap-1 rounded-md px-1 text-[13px] font-semibold text-primary-dark hover:text-primary hover:underline ${FOCUS_RING.light}`}
              >
                Lihat semua <span aria-hidden="true">→</span>
              </Link>
            </div>
            <ul className="flex flex-col gap-2.5">
              {recentSiswa.map((siswa) => {
                const pkg = getPackageById(siswa.packageId);
                const bookedCount = getSesiBySiswa(siswa.id).filter(
                  (s) => s.status === "dipesan",
                ).length;
                const effectiveStatus = resolveEffectiveEnrollmentStatus(
                  siswa.enrollmentStatus,
                  {
                    bookedSesiCount: bookedCount,
                    hasPendingPayment: pendingSiswaIds.has(siswa.id),
                  },
                );
                const statusUi = getEnrollmentStatusUI(effectiveStatus);
                return (
                  <li key={siswa.id}>
                    <Link
                      href={`/admin/siswa/${siswa.id}`}
                      className={`${cardClasses("interactive", "flex items-start justify-between gap-3 p-4")} ${FOCUS_RING.light}`}
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-neutral-900">
                          {siswa.fullName}
                        </p>
                        <p className="mt-0.5 text-[13px] text-neutral-700">
                          {pkg.name}
                        </p>
                        <p className="mt-0.5 text-[13px] text-neutral-600">
                          Daftar {formatDate(siswa.createdAt)}
                        </p>
                      </div>
                      <StatusBadge
                        tone={statusUi.tone}
                        dot
                        className="flex-shrink-0"
                      >
                        {statusUi.label}
                      </StatusBadge>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>

          <section aria-labelledby="kelola-heading">
            <h2
              id="kelola-heading"
              className="mb-3 font-display text-xl font-bold uppercase tracking-[0.02em] text-neutral-900"
            >
              Kelola Cepat
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {(
                [
                  ["/admin/siswa", "Data Siswa"],
                  ["/admin/jadwal-instruktur", "Jadwal Instruktur"],
                  ["/admin/jadwal-siswa", "Jadwal Siswa"],
                  ["/admin/ekspor", "Ekspor Excel"],
                ] as const
              ).map(([href, label]) => (
                <Link
                  key={href}
                  href={href}
                  className={`${cardClasses("interactive", "flex min-h-12 items-center justify-between gap-2 px-4 py-3 text-sm font-semibold text-neutral-900 hover:text-primary-dark")} ${FOCUS_RING.light}`}
                >
                  <span>{label}</span>
                  <span aria-hidden="true" className="text-primary-dark">
                    →
                  </span>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
