import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import {
  getInstrukturById,
  getPembayaranBySiswa,
  getSesiBySiswa,
  getSiswaById,
} from "@/lib/domain";
import type { EnrollmentStatus, Siswa } from "@/lib/domain";
import { getBranchById, getPackageById } from "@/lib/catalog-data";
import { formatIDR, formatDate } from "@/lib/format";
import { getMySiswaId } from "@/lib/auth/siswa-id";
import { EmptyState, PageHeader, StatusBadge } from "@/components/ui";
import {
  buttonClasses,
  cardClasses,
  FOCUS_RING,
  formatPaymentMethod,
  getEnrollmentStatusUI,
  getPaymentStatusUI,
  getSesiStatusUI,
  resolveEffectiveEnrollmentStatus,
} from "@/lib/ui";

const clerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

export const metadata: Metadata = {
  title: "Dasbor Siswa — Kursus Mengemudi Pulung",
};

const ENROLLMENT_STEPS: readonly {
  key: EnrollmentStatus;
  label: string;
  fullLabel: string;
}[] = [
  { key: "menunggu_bayar", label: "Bayar", fullLabel: "Menunggu Pembayaran" },
  { key: "menunggu_konfirmasi", label: "Cek", fullLabel: "Cek Pembayaran" },
  { key: "terkonfirmasi", label: "Aktif", fullLabel: "Pendaftaran Aktif" },
  { key: "jadwal_dipilih", label: "Jadwal", fullLabel: "Jadwal Dipilih" },
  { key: "selesai", label: "Selesai", fullLabel: "Kursus Selesai" },
];

export default async function SiswaDashboardPage() {
  let userId: string | null = null;
  if (clerkEnabled) {
    const clerkAuth = await auth();
    userId = clerkAuth.userId;
  }
  const siswaId = getMySiswaId(userId);
  let siswa: Siswa;
  try {
    siswa = getSiswaById(siswaId);
  } catch (err) {
    if (
      err instanceof TypeError &&
      /^Unknown siswa id:/.test(err.message)
    ) {
      notFound();
    }
    throw err;
  }
  const pkg = getPackageById(siswa.packageId);
  const branch = getBranchById(siswa.branchId);
  const sessions = getSesiBySiswa(siswaId);
  const bookedSessions = sessions.filter((s) => s.status === "dipesan");
  const payments = getPembayaranBySiswa(siswaId);
  const latestPayment = payments[payments.length - 1];

  // Reconcile display progress with live booked sessions / pending payment via shared helper
  const effectiveStatus = resolveEffectiveEnrollmentStatus(
    siswa.enrollmentStatus,
    {
      bookedSesiCount: bookedSessions.length,
      hasPendingPayment: latestPayment?.status === "pending",
    },
  );

  const statusUi = getEnrollmentStatusUI(effectiveStatus);
  const showPaymentLink =
    !latestPayment || latestPayment.status === "ditolak";
  const paymentLinkLabel =
    latestPayment?.status === "ditolak" ? "Coba Lagi Bayar" : "Bayar Sekarang";
  const currentStepIdx = Math.max(
    0,
    ENROLLMENT_STEPS.findIndex((s) => s.key === effectiveStatus),
  );

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Portal Siswa"
        title={`Halo, ${siswa.fullName.split(" ")[0]}!`}
        description={`${pkg.name} · Cabang ${branch.name} — pantau progres latihan dan pembayaranmu.`}
        action={
          <Link
            href="/app/cara-pakai"
            className={`-ml-2 inline-flex min-h-11 sm:ml-0 sm:min-h-9 items-center gap-1 rounded-lg px-2 text-sm font-semibold text-primary-dark transition hover:bg-primary/10 hover:text-primary ${FOCUS_RING.light}`}
          >
            Panduan aplikasi <span aria-hidden="true">→</span>
          </Link>
        }
      />

      {/* Enrollment status card with clear 5-step progress visualization */}
      <section
        aria-labelledby="status-heading"
        className={cardClasses("default", "p-5 sm:p-6")}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2
              id="status-heading"
              className="text-xs font-semibold uppercase tracking-wider text-primary-dark"
            >
              Status Pendaftaran
            </h2>
            <p className="mt-1 font-display text-2xl font-bold uppercase tracking-[0.01em] text-neutral-900 sm:text-3xl">
              {statusUi.longLabel}
            </p>
          </div>
          <StatusBadge tone={statusUi.tone} dot>
            Tahap {currentStepIdx + 1} dari {ENROLLMENT_STEPS.length}
          </StatusBadge>
        </div>

        {/* Visual progress bar: completed (solid primary + check), active (bordered half-fill + active dot), upcoming (WCAG 1.4.11 neutral-500 border) */}
        <ol
          aria-label="Tahapan pendaftaran"
          className="mt-6 grid grid-cols-5 gap-2 sm:gap-3"
        >
          {ENROLLMENT_STEPS.map((step, idx) => {
            const completed = idx < currentStepIdx;
            const current = idx === currentStepIdx;
            const stateLabel = completed
              ? "selesai"
              : current
                ? "saat ini"
                : "belum";
            return (
              <li
                key={step.key}
                aria-current={current ? "step" : undefined}
                className="flex flex-col gap-2"
              >
                <span className="sr-only">
                  Tahap {idx + 1}: {step.fullLabel} ({stateLabel})
                </span>
                {current ? (
                  <div
                    aria-hidden="true"
                    className="h-2.5 overflow-hidden rounded-full border-2 border-primary bg-primary/15"
                  >
                    <div className="h-full w-3/5 bg-primary" />
                  </div>
                ) : (
                  <div
                    aria-hidden="true"
                    className={`h-2.5 rounded-full transition ${
                      completed
                        ? "bg-primary"
                        : "border border-neutral-500 bg-neutral-100"
                    }`}
                  />
                )}
                <div aria-hidden="true" className="flex items-center gap-1">
                  {completed ? (
                    <svg
                      className="h-3.5 w-3.5 flex-shrink-0 text-primary-dark"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={3}
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  ) : current ? (
                    <span className="h-2 w-2 flex-shrink-0 rounded-full bg-primary" />
                  ) : null}
                  <span
                    className={`text-xs leading-tight sm:text-[13px] ${
                      current
                        ? "font-bold text-primary-dark"
                        : completed
                          ? "font-semibold text-neutral-800"
                          : "font-medium text-neutral-600"
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
              </li>
            );
          })}
        </ol>

        {showPaymentLink ? (
          <div className="mt-5 border-t border-neutral-200 pt-4">
            <Link
              href={`/catalog/${siswa.packageId}/payment`}
              className={buttonClasses({ variant: "accent", size: "md" })}
            >
              {paymentLinkLabel} →
            </Link>
          </div>
        ) : null}
      </section>

      {/* Equalized 2-column grid: Schedule + Payment */}
      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-2 lg:gap-8">
        <section
          aria-labelledby="schedule-heading"
          className="flex flex-col"
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2
              id="schedule-heading"
              className="font-display text-xl font-bold uppercase tracking-[0.02em] text-neutral-900"
            >
              Jadwal Sesi Kamu
            </h2>
            <Link
              href="/app/jadwal"
              className={`inline-flex min-h-11 sm:min-h-9 items-center gap-1 rounded-md px-1 text-[13px] font-semibold text-primary-dark hover:text-primary hover:underline ${FOCUS_RING.light}`}
            >
              Atur jadwal <span aria-hidden="true">→</span>
            </Link>
          </div>

          {sessions.length === 0 ? (
            <EmptyState
              className="flex flex-1 flex-col justify-center"
              description="Belum ada sesi terjadwal. Jadwal dapat dipilih setelah pembayaran terkonfirmasi."
              action={
                <Link
                  href="/app/jadwal"
                  className={buttonClasses({ variant: "primary", size: "sm" })}
                >
                  Lihat Slot Tersedia
                </Link>
              }
            />
          ) : (
            <ul className="flex flex-1 flex-col gap-3">
              {sessions.map((sesi) => {
                const instruktur = getInstrukturById(sesi.instrukturId);
                const sesiBranch = getBranchById(sesi.branchId);
                const sesiUi = getSesiStatusUI(sesi.status);
                return (
                  <li
                    key={sesi.id}
                    className={cardClasses(
                      "default",
                      "flex flex-1 flex-col justify-between p-5",
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-base font-bold text-neutral-900">
                          {formatDate(sesi.date)}
                        </p>
                        <p className="mt-1 text-sm font-medium tabular-nums text-neutral-700">
                          {sesi.startTime}–{sesi.endTime} WIB
                        </p>
                      </div>
                      <StatusBadge tone={sesiUi.tone} dot>
                        {sesiUi.label}
                      </StatusBadge>
                    </div>

                    <div className="mt-4 flex min-h-7 flex-wrap items-center justify-between gap-2 border-t border-neutral-200 pt-3.5 text-[13px] text-neutral-700">
                      <span>
                        {instruktur.fullName} · Cabang {sesiBranch.name}
                      </span>
                      <span className="font-semibold tabular-nums text-primary-dark">
                        {bookedSessions.length} dari {pkg.sessionCount} sesi
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {latestPayment ? (
          <section
            aria-labelledby="payment-heading"
            className="flex flex-col"
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2
                id="payment-heading"
                className="font-display text-xl font-bold uppercase tracking-[0.02em] text-neutral-900"
              >
                Status Pembayaran
              </h2>
              <Link
                href="/app/invoice"
                className={`inline-flex min-h-11 sm:min-h-9 items-center gap-1 rounded-md px-1 text-[13px] font-semibold text-primary-dark hover:text-primary hover:underline ${FOCUS_RING.light}`}
              >
                Lihat invoice <span aria-hidden="true">→</span>
              </Link>
            </div>

            <div
              className={cardClasses(
                "default",
                "flex flex-1 flex-col justify-between p-5",
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-base font-bold text-neutral-900">
                    {pkg.name}
                  </p>
                  <p className="mt-1 text-sm text-neutral-600">
                    {formatPaymentMethod(latestPayment.method)} ·{" "}
                    {formatDate(latestPayment.createdAt)}
                  </p>
                </div>
                <span className="flex-shrink-0 font-display text-2xl font-bold leading-none tabular-nums text-neutral-900">
                  {formatIDR(latestPayment.amountIdr)}
                </span>
              </div>

              <div className="mt-4 flex min-h-7 flex-wrap items-center justify-between gap-3 border-t border-neutral-200 pt-3.5">
                {(() => {
                  const payUi = getPaymentStatusUI(latestPayment.status);
                  return (
                    <StatusBadge tone={payUi.tone} dot>
                      {payUi.label}
                    </StatusBadge>
                  );
                })()}

                {latestPayment.status === "ditolak" ? (
                  <Link
                    href={`/catalog/${siswa.packageId}/payment`}
                    className={`inline-flex min-h-11 sm:min-h-7 items-center rounded-md px-1 text-[13px] font-semibold text-accent-dark underline underline-offset-4 hover:text-accent ${FOCUS_RING.light}`}
                  >
                    Coba lagi bayar →
                  </Link>
                ) : (
                  <span className="text-[13px] text-neutral-600">
                    {latestPayment.verifiedAt
                      ? `Diverifikasi ${formatDate(latestPayment.verifiedAt)}`
                      : "Menunggu pengecekan admin"}
                  </span>
                )}
              </div>
            </div>
          </section>
        ) : null}
      </div>

      {/* Quick action bar — elevates primary student tasks & removes bottom whitespace */}
      <section aria-labelledby="aksi-cepat-heading">
        <h2
          id="aksi-cepat-heading"
          className="mb-3 font-display text-xl font-bold uppercase tracking-[0.02em] text-neutral-900"
        >
          Aksi Cepat
        </h2>
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
          <Link
            href="/app/jadwal"
            className={`${cardClasses("interactive", "flex min-h-16 items-center justify-between gap-3 p-4")} ${FOCUS_RING.light}`}
          >
            <div>
              <p className="text-sm font-bold text-neutral-900">
                Pilih Jadwal Latihan
              </p>
              <p className="mt-0.5 text-[13px] text-neutral-600">
                Pesan slot instruktur di cabangmu
              </p>
            </div>
            <span aria-hidden="true" className="text-base font-bold text-primary-dark">
              →
            </span>
          </Link>

          <Link
            href="/app/kartu"
            className={`${cardClasses("interactive", "flex min-h-16 items-center justify-between gap-3 p-4")} ${FOCUS_RING.light}`}
          >
            <div>
              <p className="text-sm font-bold text-neutral-900">
                Unduh Kartu Siswa
              </p>
              <p className="mt-0.5 text-[13px] text-neutral-600">
                Tunjukkan kartu PDF saat sesi latihan
              </p>
            </div>
            <span aria-hidden="true" className="text-base font-bold text-primary-dark">
              →
            </span>
          </Link>

          <Link
            href="/catalog"
            className={`${cardClasses("interactive", "flex min-h-16 items-center justify-between gap-3 p-4")} ${FOCUS_RING.light}`}
          >
            <div>
              <p className="text-sm font-bold text-neutral-900">
                Lihat Katalog Paket
              </p>
              <p className="mt-0.5 text-[13px] text-neutral-600">
                Bandingkan silabus Manual, Matic &amp; Kombinasi
              </p>
            </div>
            <span aria-hidden="true" className="text-base font-bold text-primary-dark">
              →
            </span>
          </Link>
        </div>
      </section>
    </div>
  );
}
