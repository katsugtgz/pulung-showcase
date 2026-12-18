import Link from "next/link";
import type { Pembayaran, Sesi } from "@/lib/domain";
import { getInstrukturById } from "@/lib/domain";
import { getBranchById, type Package } from "@/lib/catalog-data";
import { formatDate, formatDateWithDay, formatIDR } from "@/lib/format";
import { invoiceNumber } from "@/lib/pdf/invoice";
import { SegmentedMeter, SessionQuotaLegend } from "@/components/portal";
import { EmptyState, StatusBadge } from "@/components/ui";
import {
  CardIcon,
  InvoiceIcon,
} from "@/components/app-shell/icons";
import { ForwardArrowIcon } from "@/components/landing/icons";
import {
  buttonClasses,
  cardClasses,
  FOCUS_RING,
  formatPaymentMethod,
  getPaymentStatusUI,
  getSesiStatusUI,
} from "@/lib/ui";

function splitShortDate(isoDate: string): { day: string; month: string } {
  const MONTHS = [
    "JAN",
    "FEB",
    "MAR",
    "APR",
    "MEI",
    "JUN",
    "JUL",
    "AGU",
    "SEP",
    "OKT",
    "NOV",
    "DES",
  ];
  const parts = isoDate.split("-");
  const day = parts[2]?.slice(0, 2) ?? "--";
  const monthIdx = Number(parts[1]) - 1;
  return { day, month: MONTHS[monthIdx] ?? "---" };
}

export function StudentScheduleSection({
  trackedSessions,
  pkg,
}: {
  trackedSessions: readonly Sesi[];
  pkg: Package;
}) {
  const remaining = Math.max(0, pkg.sessionCount - trackedSessions.length);

  return (
    <section
      aria-labelledby="schedule-heading"
      className={cardClasses(
        "default",
        "flex h-full flex-col overflow-hidden",
      )}
    >
      <div className="flex items-center justify-between gap-2 border-b border-neutral-200 bg-neutral-50/70 px-4 py-2 sm:px-5 sm:py-2.5">
        <h2
          id="schedule-heading"
          className="font-display text-lg font-bold uppercase tracking-[0.02em] text-neutral-900"
        >
          Jadwal Sesi Kamu
        </h2>
        <Link
          href="/app/jadwal"
          className={`inline-flex min-h-11 sm:min-h-9 items-center gap-1 rounded-lg border border-primary/75 bg-white px-3 text-xs font-bold text-primary-dark transition hover:bg-primary hover:text-white ${FOCUS_RING.light}`}
        >
          <span>Lihat semua</span>
          <ForwardArrowIcon className="h-3.5 w-3.5" />
        </Link>
      </div>

      {trackedSessions.length === 0 ? (
        <div className="flex flex-1 flex-col justify-center p-5">
          <EmptyState
            title="Belum ada sesi terjadwal"
            description="Jadwal latihan dapat dipilih segera setelah pembayaran terkonfirmasi oleh admin cabang."
            action={
              <Link
                href="/app/jadwal"
                className={buttonClasses({ variant: "primary", size: "sm" })}
              >
                Lihat Slot Tersedia
              </Link>
            }
          />
        </div>
      ) : (
        <ul className="flex flex-1 flex-col divide-y divide-neutral-200">
          {trackedSessions.map((sesi) => {
            const instruktur = getInstrukturById(sesi.instrukturId);
            const sesiBranch = getBranchById(sesi.branchId);
            const sesiUi = getSesiStatusUI(sesi.status);
            const shortDate = splitShortDate(sesi.date);
            const completedCount = trackedSessions.filter(
              (item) => item.status === "selesai",
            ).length;
            const bookedCount = trackedSessions.filter(
              (item) => item.status === "dipesan",
            ).length;

            return (
              <li
                key={sesi.id}
                className="flex flex-1 flex-col justify-between p-3.5 sm:p-5"
              >
                <div>
                  <div className="flex items-start gap-3">
                    {/* Transit ticket date stamp */}
                    <div
                      aria-hidden="true"
                      className="flex h-13 w-12 flex-shrink-0 flex-col items-center justify-center rounded-xl border border-primary/25 bg-primary/10 text-primary-dark sm:h-14 sm:w-13"
                    >
                      <span className="font-display text-xl font-bold leading-none tabular-nums sm:text-2xl">
                        {shortDate.day}
                      </span>
                      <span className="mt-0.5 font-display text-[11px] font-bold uppercase tracking-wider sm:text-xs">
                        {shortDate.month}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                        <p className="text-sm font-bold text-neutral-900 sm:text-base">
                          {formatDateWithDay(sesi.date)}
                        </p>
                        <StatusBadge
                          tone={sesiUi.tone}
                          dot
                          className="flex-shrink-0"
                        >
                          {sesiUi.label}
                        </StatusBadge>
                      </div>
                      <p className="mt-1 font-sans text-base font-bold leading-tight tabular-nums text-primary-dark">
                        {sesi.startTime}–{sesi.endTime} WIB
                      </p>
                    </div>
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 sm:mt-3">
                    <div className="min-w-0 flex-1">
                      <p className="flex flex-col gap-0.5 text-[13px] font-medium text-neutral-800 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-1.5">
                        <span>{instruktur.fullName}</span>
                        <span aria-hidden="true" className="hidden sm:inline">
                          ·
                        </span>
                        <span className="whitespace-nowrap">
                          Cabang {sesiBranch.name}
                        </span>
                      </p>
                      <p className="mt-0.5 text-xs text-neutral-700">
                        {sesiBranch.address}
                      </p>
                    </div>
                    {sesiBranch.mapsLink ? (
                      <a
                        href={sesiBranch.mapsLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex min-h-11 sm:min-h-8 flex-shrink-0 items-center gap-1 rounded-lg border border-primary/75 bg-white px-3 text-xs font-bold text-primary-dark transition hover:bg-primary hover:text-white ${FOCUS_RING.light}`}
                      >
                        <span>Rute Maps ↗</span>
                      </a>
                    ) : null}
                  </div>
                </div>

                <div className="mt-2.5 border-t border-neutral-200 pt-2.5 sm:mt-4 sm:pt-3.5">
                  <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-neutral-700">
                      Terpakai (selesai &amp; terjadwal)
                    </span>
                    <span className="font-bold tabular-nums text-primary-dark">
                      {trackedSessions.length} dari {pkg.sessionCount} sesi
                    </span>
                  </div>
                  <SegmentedMeter
                    ariaLabel={`Progres ${completedCount} selesai dan ${bookedCount} terjadwal dari ${pkg.sessionCount} sesi`}
                    segments={[
                      {
                        id: "completed",
                        label: "Selesai",
                        value: completedCount,
                        tone: "success",
                      },
                      {
                        id: "booked",
                        label: "Terjadwal",
                        value: bookedCount,
                        tone: "primary",
                      },
                      {
                        id: "remaining",
                        label: "Tersisa",
                        value: remaining,
                        tone: "neutral",
                      },
                    ]}
                  />
                  <SessionQuotaLegend
                    completed={completedCount}
                    booked={bookedCount}
                    remaining={remaining}
                    className="mt-2"
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export function StudentPaymentSection({
  latestPayment,
  pkg,
  packageId,
}: {
  latestPayment: Pembayaran;
  pkg: Package;
  packageId: string;
}) {
  const payUi = getPaymentStatusUI(latestPayment.status);
  const invNum =
    latestPayment.status === "terverifikasi"
      ? invoiceNumber(latestPayment)
      : null;

  return (
    <section
      aria-labelledby="payment-heading"
      className={cardClasses(
        "default",
        "flex h-full flex-col overflow-hidden",
      )}
    >
      <div className="flex items-center justify-between gap-2 border-b border-neutral-200 bg-neutral-50/70 px-4 py-2 sm:px-5 sm:py-2.5">
        <h2
          id="payment-heading"
          className="font-display text-lg font-bold uppercase tracking-[0.02em] text-neutral-900"
        >
          Status Pembayaran
        </h2>
        <Link
          href="/app/invoice"
          className={`inline-flex min-h-11 sm:min-h-9 items-center gap-1 rounded-lg border border-primary/75 bg-white px-3 text-xs font-bold text-primary-dark transition hover:bg-primary hover:text-white ${FOCUS_RING.light}`}
        >
          <span>Lihat invoice</span>
          <ForwardArrowIcon className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="flex flex-1 flex-col justify-between">
        <div className="p-3.5 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-600">
                Paket Terdaftar
              </p>
              <p className="mt-1 text-base font-bold text-neutral-900">
                {pkg.name}
              </p>
              <p className="mt-1 text-[13px] text-neutral-600">
                {formatPaymentMethod(latestPayment.method)} ·{" "}
                {formatDate(latestPayment.createdAt)}
              </p>
            </div>
            <div className="flex-shrink-0 text-right">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-700">
                Nominal
              </p>
              <span className="mt-1 block font-sans text-xl font-extrabold leading-none tracking-tight tabular-nums text-neutral-900 sm:text-2xl">
                {formatIDR(latestPayment.amountIdr)}
              </span>
              <div className="mt-1.5 sm:hidden">
                <StatusBadge tone={payUi.tone} dot>
                  {payUi.label}
                </StatusBadge>
              </div>
            </div>
          </div>

          {invNum ? (
            <div className="mt-3.5 flex items-center justify-between gap-2 rounded-lg bg-neutral-100/80 px-3.5 py-2 text-xs">
              <span className="font-semibold text-neutral-700">
                No. Invoice Resmi
              </span>
              <span className="font-mono font-bold text-neutral-900">
                {invNum}
              </span>
            </div>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-neutral-200 bg-neutral-50/80 px-4 py-3 sm:gap-3 sm:px-5 sm:py-3.5">
          <StatusBadge tone={payUi.tone} dot>
            {payUi.label}
          </StatusBadge>

          {latestPayment.status === "ditolak" ? (
            <Link
              href={`/catalog/${packageId}/payment`}
              className={`inline-flex min-h-11 sm:min-h-9 items-center rounded-md px-1 text-[13px] font-semibold text-accent-dark underline underline-offset-4 hover:text-accent ${FOCUS_RING.light}`}
            >
              Coba lagi bayar →
            </Link>
          ) : (
            <span className="text-[13px] font-medium text-neutral-600">
              {latestPayment.verifiedAt
                ? `Diverifikasi ${formatDate(latestPayment.verifiedAt)}`
                : "Menunggu pengecekan admin"}
            </span>
          )}
        </div>
      </div>
    </section>
  );
}

const QUICK_ACTIONS = [
  {
    href: "/app/kartu",
    title: "Kartu Siswa Digital",
    desc: "Tunjukkan kartu saat check-in",
    icon: "card",
  },
  {
    href: "/app/invoice",
    title: "Invoice & Bukti Bayar",
    desc: "Unduh invoice & bukti lunas",
    icon: "invoice",
  },
  {
    href: "/app/cara-pakai",
    title: "Panduan Kursus",
    desc: "Alur 5 tahap & kontak cabang",
    icon: "guide",
  },
] as const;

function GuideBookIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25"
      />
    </svg>
  );
}

export function StudentQuickActions() {
  return (
    <section aria-labelledby="aksi-cepat-heading" className="t-enter-delay-2">
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <h2
          id="aksi-cepat-heading"
          className="font-display text-sm font-bold uppercase tracking-[0.14em] text-neutral-700"
        >
          Aksi Cepat
        </h2>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {QUICK_ACTIONS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`${cardClasses(
              "interactive",
              "group flex min-h-20 items-start gap-3.5 p-4 sm:p-5",
            )} ${FOCUS_RING.light}`}
          >
            <span
              aria-hidden="true"
              className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary-dark transition group-hover:bg-primary group-hover:text-white"
            >
              {item.icon === "card" ? (
                <CardIcon className="h-5 w-5" />
              ) : item.icon === "invoice" ? (
                <InvoiceIcon className="h-5 w-5" />
              ) : (
                <GuideBookIcon className="h-5 w-5" />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-neutral-900 group-hover:text-primary-dark">
                {item.title}
              </p>
              <p className="mt-1 text-[13px] leading-snug text-neutral-700">
                {item.desc}
              </p>
            </div>
            <ForwardArrowIcon className="mt-1 h-4 w-4 flex-shrink-0 text-primary-dark transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none" />
          </Link>
        ))}
      </div>
    </section>
  );
}
