import Link from "next/link";
import {
  getInstrukturById,
  type EnrollmentStatus,
  type Pembayaran,
  type Sesi,
  type Siswa,
} from "@/lib/domain";
import { getBranchById, getPackageById } from "@/lib/catalog-data";
import { formatDate, formatDateWithDay, formatIDR } from "@/lib/format";
import { EmptyState, StatusBadge } from "@/components/ui";
import { ForwardArrowIcon } from "@/components/landing/icons";
import {
  cardClasses,
  FOCUS_RING,
  formatPaymentMethod,
  getEnrollmentStatusUI,
  getPaymentStatusUI,
} from "@/lib/ui";
import PembayaranActionButtons from "./PembayaranActionButtons";
import { PaymentProofToggle } from "./payment-proof-toggle";

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0].charAt(0)}${parts[1].charAt(0)}`.toUpperCase();
}

function shortPackageName(name: string): string {
  return name.includes(" (") ? name.split(" (")[0] : name;
}

function formatPaymentRef(payment: Pembayaran): string {
  const year = (payment.verifiedAt ?? payment.createdAt).slice(0, 4);
  const digits = payment.id.replace(/\D+/g, "") || "001";
  const prefix = payment.status === "terverifikasi" ? "INV" : "PAY";
  return `${prefix}/${year}/${digits.padStart(3, "0")}`;
}

export function AdminPendingQueue({
  pendingPayments,
  allSiswa,
  uncoveredBranchIds,
}: {
  pendingPayments: readonly Pembayaran[];
  allSiswa: readonly Siswa[];
  uncoveredBranchIds?: ReadonlySet<string>;
}) {
  return (
    <section
      aria-labelledby="pending-heading"
      className={cardClasses("default", "flex flex-col overflow-hidden shadow-xs")}
    >
      {pendingPayments.length > 0 ? (
        <div className="h-1.5 w-full bg-amber-500" aria-hidden="true" />
      ) : null}
      <div className="flex items-center justify-between gap-2 border-b border-neutral-200 bg-neutral-50/80 px-5 py-3.5">
        <h2
          id="pending-heading"
          className="scroll-mt-24 font-display text-lg font-bold uppercase tracking-[0.02em] text-neutral-900"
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
        <div className="p-5">
          <EmptyState
            title="Antrean verifikasi kosong"
            description="Tidak ada pembayaran menunggu konfirmasi saat ini."
          />
        </div>
      ) : (
        <ul className="divide-y divide-neutral-200 bg-white">
          {pendingPayments.map((payment) => {
            const siswa = allSiswa.find((s) => s.id === payment.siswaId);
            const pkg = getPackageById(payment.packageId);
            const branch = siswa ? getBranchById(siswa.branchId) : null;
            const name = siswa?.fullName ?? "Siswa tidak dikenal";
            const refCode = formatPaymentRef(payment);
            const studentCode = siswa
              ? `PLG-${siswa.createdAt.slice(0, 4)}-${(siswa.id.replace(/\D+/g, "") || "001").padStart(3, "0")}`
              : null;
            const isCorridorB = branch
              ? branch.clusterId !== "cluster_a_merr_selatan"
              : false;
            return (
              <li key={payment.id} className="p-4 sm:p-5">
                {/* Row 1: Uniform 2-line student header + corridor tag + padded 44px Detail button */}
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex min-w-0 items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl border border-neutral-200 bg-neutral-100 font-display text-sm font-bold tracking-tight text-neutral-800"
                    >
                      {initialsOf(name)}
                    </span>
                    <div className="min-w-0 flex-1">
                      {siswa ? (
                        <Link
                          href={`/admin/siswa/${siswa.id}`}
                          className={`block rounded-sm text-base font-bold leading-snug text-neutral-900 hover:text-primary-dark hover:underline ${FOCUS_RING.light}`}
                        >
                          {siswa.fullName}
                        </Link>
                      ) : (
                        <p className="text-base font-bold leading-snug text-neutral-900">
                          {name}
                        </p>
                      )}
                      <div className="mt-0.5 flex flex-col gap-0.5 text-xs font-medium text-neutral-700 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-1.5">
                        {studentCode ? (
                          <span className="font-mono font-semibold text-neutral-600">
                            {studentCode}
                          </span>
                        ) : null}
                        {studentCode ? (
                          <span aria-hidden="true" className="hidden sm:inline">
                            ·
                          </span>
                        ) : null}
                        <span className="flex flex-col gap-1 sm:inline-flex sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-1.5 sm:gap-y-0.5">
                          <span>{shortPackageName(pkg.name)}</span>
                          {branch ? (
                            <>
                              <span aria-hidden="true" className="hidden sm:inline">·</span>
                              <span className="inline-flex items-center gap-1">
                                <span
                                  aria-hidden="true"
                                  className={`inline-flex items-center rounded px-2 py-0.5 font-sans text-[11px] font-bold uppercase leading-none text-white ${
                                    isCorridorB ? "bg-accent" : "bg-primary"
                                  }`}
                                >
                                  {isCorridorB ? "Kor. B" : "Kor. A"}
                                </span>
                                <span>{branch.name}</span>
                              </span>
                            </>
                          ) : null}
                        </span>
                      </div>
                    </div>
                  </div>

                  {siswa ? (
                    <Link
                      href={`/admin/siswa/${siswa.id}`}
                      className={`inline-flex min-h-11 sm:min-h-9 flex-shrink-0 items-center gap-1 rounded-lg max-sm:border max-sm:border-primary max-sm:bg-white px-3 text-xs font-bold text-primary-dark transition hover:bg-primary/10 hover:text-primary sm:px-2.5 ${FOCUS_RING.light}`}
                    >
                      <span>Detail</span>
                      <ForwardArrowIcon className="h-3.5 w-3.5" />
                    </Link>
                  ) : null}
                </div>

                {/* Row 2: Full-bleed AstryX payment band (eliminates concentric box-in-box nesting) */}
                <div className="-mx-4 mt-3 border-y border-neutral-200/80 bg-neutral-50/80 px-4 py-2.5 sm:-mx-5 sm:px-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-neutral-900">
                        {formatPaymentMethod(payment.method)}
                      </p>
                      <p className="mt-0.5 font-mono text-xs font-medium text-neutral-700">
                        {refCode} · {formatDate(payment.createdAt)}
                      </p>
                    </div>
                    <span className="whitespace-nowrap text-base font-extrabold leading-tight tracking-tight tabular-nums text-neutral-900 sm:text-lg">
                      {formatIDR(payment.amountIdr)}
                    </span>
                  </div>
                  <PaymentProofToggle
                    refCode={refCode}
                    methodLabel={formatPaymentMethod(payment.method)}
                    dateFormatted={formatDate(payment.createdAt)}
                    amountFormatted={formatIDR(payment.amountIdr)}
                    branchName={branch?.name}
                  />
                  {branch && uncoveredBranchIds?.has(branch.id) ? (
                    <p className="mt-2.5 flex items-start gap-2 rounded-lg border border-amber-500/80 bg-amber-50 px-3 py-2 text-[11px] font-semibold leading-snug text-amber-950">
                      <svg
                        className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-amber-900"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2.2}
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
                        />
                      </svg>
                      <span>
                        Cabang {branch.name} belum ada instruktur tetap — jadwalkan di cabang {isCorridorB ? "Koridor B" : "Koridor A"}.
                      </span>
                    </p>
                  ) : null}
                </div>

                {/* Row 3: Separated Reject vs Confirm controls */}
                <PembayaranActionButtons pembayaranId={payment.id} />
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export function AdminPaymentHistory({
  payments,
  allSiswa,
  className,
}: {
  payments: readonly Pembayaran[];
  allSiswa: readonly Siswa[];
  className?: string;
}) {
  if (payments.length === 0) return null;
  const verifiedTotal = payments
    .filter((p) => p.status === "terverifikasi")
    .reduce((sum, p) => sum + p.amountIdr, 0);

  return (
    <section
      aria-labelledby="history-heading"
      className={cardClasses(
        "default",
        `flex flex-col overflow-hidden ${className ?? ""}`.trim(),
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 bg-neutral-50/70 px-5 py-3.5">
        <h2
          id="history-heading"
          className="font-display text-lg font-bold uppercase tracking-[0.02em] text-neutral-900"
        >
          Riwayat Pembayaran
        </h2>
        <span className="text-xs font-semibold tabular-nums text-neutral-700">
          {payments.length} transaksi · {formatIDR(verifiedTotal)}
        </span>
      </div>

      {/* Zero-truncation AstryX ledger surface with accessible 44px mobile PDF links */}
      <ul className="divide-y divide-neutral-200">
        {payments.map((payment) => {
          const siswa = allSiswa.find((s) => s.id === payment.siswaId);
          const pkg = getPackageById(payment.packageId);
          const branch = siswa ? getBranchById(siswa.branchId) : null;
          const payUi = getPaymentStatusUI(payment.status);
          const name = siswa?.fullName ?? "Siswa tidak dikenal";
          const refCode = formatPaymentRef(payment);
          return (
            <li
              key={payment.id}
              className="t-row-interactive px-4 py-3.5 transition hover:bg-neutral-50/90 sm:px-5"
            >
              <div className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="mt-0.5 flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-neutral-100 font-display text-sm font-bold tracking-tight text-neutral-700"
                >
                  {initialsOf(name)}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    {siswa ? (
                      <Link
                        href={`/admin/siswa/${siswa.id}`}
                        className={`rounded-sm text-sm font-bold text-neutral-900 hover:text-primary-dark hover:underline ${FOCUS_RING.light}`}
                      >
                        {siswa.fullName}
                      </Link>
                    ) : (
                      <p className="text-sm font-bold text-neutral-900">
                        {name}
                      </p>
                    )}
                    <span className="whitespace-nowrap text-sm font-extrabold leading-none tracking-tight tabular-nums text-neutral-900 sm:text-base">
                      {formatIDR(payment.amountIdr)}
                    </span>
                  </div>

                  <p className="mt-1 flex flex-col gap-0.5 text-xs leading-snug text-neutral-700 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-1.5">
                    <span className="inline-flex flex-wrap items-center gap-x-1.5">
                      <span>{shortPackageName(pkg.name)}</span>
                      {branch ? (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1">
                            <span
                              aria-hidden="true"
                              className={`inline-flex items-center rounded px-2 py-0.5 font-sans text-[11px] font-bold uppercase leading-none text-white ${
                                branch.clusterId !== "cluster_a_merr_selatan"
                                  ? "bg-accent"
                                  : "bg-primary"
                              }`}
                            >
                              {branch.clusterId !== "cluster_a_merr_selatan"
                                ? "Kor. B"
                                : "Kor. A"}
                            </span>
                            <span>{branch.name}</span>
                          </span>
                        </>
                      ) : null}
                    </span>
                    <span className="hidden sm:inline" aria-hidden="true">
                      ·
                    </span>
                    <span className="whitespace-nowrap">
                      {formatPaymentMethod(payment.method)} ·{" "}
                      {formatDate(payment.createdAt)}
                    </span>
                  </p>

                  <div className="mt-2 flex items-center justify-between gap-2">
                    {payment.status === "terverifikasi" ? (
                      <Link
                        href={`/app/invoice/${payment.id}/unduh`}
                        prefetch={false}
                        className={`inline-flex min-h-11 sm:min-h-8 items-center gap-1.5 whitespace-nowrap rounded-lg max-sm:border max-sm:border-primary max-sm:bg-white px-2.5 text-xs font-bold text-primary-dark transition hover:text-primary sm:px-0 sm:underline sm:decoration-primary/45 sm:underline-offset-2 ${FOCUS_RING.light}`}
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
                        <span className="whitespace-nowrap sm:hidden">PDF ·</span>
                        <span className="whitespace-nowrap font-mono">{refCode}</span>
                      </Link>
                    ) : (
                      <span className="font-mono text-xs font-semibold text-neutral-700">
                        {refCode}
                      </span>
                    )}
                    <StatusBadge tone={payUi.tone} dot className="flex-shrink-0">
                      {payUi.label}
                    </StatusBadge>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function AdminRecentStudents({
  recentSiswa,
  effectiveStatusById,
}: {
  recentSiswa: readonly Siswa[];
  effectiveStatusById: ReadonlyMap<string, EnrollmentStatus>;
}) {
  return (
    <section
      aria-labelledby="siswa-heading"
      className={cardClasses("default", "flex flex-col overflow-hidden")}
    >
      <div className="flex items-center justify-between gap-2 border-b border-neutral-200 bg-neutral-50/70 px-5 py-2.5">
        <h2
          id="siswa-heading"
          className="font-display text-lg font-bold uppercase tracking-[0.02em] text-neutral-900"
        >
          Siswa Terbaru
        </h2>
        <Link
          href="/admin/siswa"
          className={`inline-flex min-h-11 sm:min-h-10 sm:-mr-2.5 items-center gap-1 rounded-lg max-sm:border max-sm:border-primary max-sm:bg-white px-3 text-[13px] font-bold text-primary-dark transition hover:bg-primary/10 hover:text-primary sm:px-2.5 ${FOCUS_RING.light}`}
        >
          <span>Lihat semua</span>
          <ForwardArrowIcon className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Consistent student metadata rows; capped to top 3 on mobile to eliminate duplicate scroll fatigue */}
      <ul className="divide-y divide-neutral-200">
        {recentSiswa.map((siswa, idx) => {
          const pkg = getPackageById(siswa.packageId);
          const branch = getBranchById(siswa.branchId);
          const effectiveStatus =
            effectiveStatusById.get(siswa.id) ?? siswa.enrollmentStatus;
          const statusUi = getEnrollmentStatusUI(effectiveStatus);
          return (
            <li key={siswa.id} className={idx >= 3 ? "hidden lg:block" : undefined}>
              <Link
                href={`/admin/siswa/${siswa.id}`}
                className={`t-row-interactive group flex w-full items-start gap-3 px-4 py-3 transition hover:bg-primary/[0.04] sm:items-center sm:px-5 ${FOCUS_RING.light}`}
              >
                <span
                  aria-hidden="true"
                  className="mt-0.5 flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10 font-display text-sm font-bold tracking-tight text-primary-dark transition group-hover:bg-primary group-hover:text-white sm:mt-0"
                >
                  {initialsOf(siswa.fullName)}
                </span>

                <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-neutral-900 group-hover:text-primary-dark">
                      {siswa.fullName}
                    </p>
                    <p className="mt-0.5 text-xs font-medium text-neutral-700">
                      {shortPackageName(pkg.name)}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1.5 whitespace-nowrap text-xs text-neutral-600">
                      <span
                        aria-hidden="true"
                        className={`inline-flex flex-shrink-0 items-center rounded px-2 py-0.5 font-sans text-[11px] font-bold uppercase leading-none text-white ${
                          branch.clusterId !== "cluster_a_merr_selatan"
                            ? "bg-accent"
                            : "bg-primary"
                        }`}
                      >
                        {branch.clusterId !== "cluster_a_merr_selatan"
                          ? "Kor. B"
                          : "Kor. A"}
                      </span>
                      <span>
                        {branch.name} · {formatDate(siswa.createdAt)}
                      </span>
                    </p>
                  </div>

                  <div className="flex flex-shrink-0 items-center justify-between gap-2 sm:justify-end">
                    <StatusBadge
                      tone={statusUi.tone}
                      dot
                      className="px-2 py-1 text-xs"
                    >
                      {statusUi.label}
                    </StatusBadge>
                    <span className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-primary bg-white px-3 text-xs font-bold text-primary-dark sm:hidden">
                      <span>Detail</span>
                      <ForwardArrowIcon className="h-3.5 w-3.5" />
                    </span>
                    <ForwardArrowIcon className="hidden h-3.5 w-3.5 flex-shrink-0 text-neutral-500 transition group-hover:translate-x-0.5 group-hover:text-primary-dark motion-reduce:transform-none sm:inline-block" />
                  </div>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function AdminUpcomingSessions({
  sessions,
  allSiswa,
}: {
  sessions: readonly Sesi[];
  allSiswa: readonly Siswa[];
}) {
  if (sessions.length === 0) return null;

  return (
    <section
      aria-labelledby="upcoming-sessions-heading"
      className={cardClasses("default", "flex flex-col overflow-hidden")}
    >
      <div className="flex items-center justify-between gap-2 border-b border-neutral-200 bg-neutral-50/70 px-5 py-2.5">
        <h2
          id="upcoming-sessions-heading"
          className="font-display text-lg font-bold uppercase tracking-[0.02em] text-neutral-900"
        >
          Jadwal Latihan Mendatang
        </h2>
        <Link
          href="/admin/jadwal-siswa"
          className={`inline-flex min-h-11 sm:min-h-9 sm:-mr-2 items-center gap-1 rounded-lg max-sm:border max-sm:border-primary max-sm:bg-white px-3 text-[13px] font-bold text-primary-dark transition hover:bg-primary/10 hover:text-primary sm:px-2.5 ${FOCUS_RING.light}`}
        >
          <span>Kelola</span>
          <ForwardArrowIcon className="h-3.5 w-3.5" />
        </Link>
      </div>

      <ul className="divide-y divide-neutral-200">
        {sessions.map((sesi) => {
          const siswa = sesi.siswaId
            ? allSiswa.find((s) => s.id === sesi.siswaId)
            : undefined;
          const instruktur = getInstrukturById(sesi.instrukturId);
          const branch = getBranchById(sesi.branchId);
          const isCorridorB = branch.clusterId !== "cluster_a_merr_selatan";
          return (
            <li
              key={sesi.id}
              className="flex items-start justify-between gap-3 px-4 py-3 sm:px-5"
            >
              <div className="min-w-0">
                <p className="text-sm font-bold text-neutral-900">
                  {siswa ? siswa.fullName : "Slot Terbuka"}
                </p>
                <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs font-semibold tabular-nums text-primary-dark">
                  <span>{formatDateWithDay(sesi.date)}</span>
                  <span aria-hidden="true">·</span>
                  <span className="whitespace-nowrap">
                    {sesi.startTime}–{sesi.endTime}&nbsp;WIB
                  </span>
                </p>
                <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-neutral-700">
                  <span>{instruktur.fullName}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <span
                      aria-hidden="true"
                      className={`inline-flex items-center rounded px-2 py-0.5 font-sans text-[11px] font-bold uppercase leading-none text-white ${
                        isCorridorB ? "bg-accent" : "bg-primary"
                      }`}
                    >
                      {isCorridorB ? "Kor. B" : "Kor. A"}
                    </span>
                    <span>{branch.name}</span>
                  </span>
                </p>
              </div>
              <StatusBadge tone="primary" dot className="flex-shrink-0">
                Terjadwal
              </StatusBadge>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
