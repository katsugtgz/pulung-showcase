import Link from "next/link";
import type { Branch, Package } from "@/lib/catalog-data";
import type { EnrollmentStatus, Pembayaran } from "@/lib/domain";
import { formatDate, formatIDR } from "@/lib/format";
import { toInternationalDigits } from "@/lib/wa-router";
import {
  CheckIcon,
  ForwardArrowIcon,
  WhatsappIcon,
} from "@/components/landing/icons";
import { BrandWordmark, Callout } from "@/components/ui";
import { buttonClasses, cardClasses, FOCUS_RING } from "@/lib/ui";
import PayButton from "./PayButton";

const PACKAGE_INCLUSIONS = [
  "Armada latihan Full AC & dual-pedal standar keselamatan",
  "Instruktur sabar & berpengalaman 25+ tahun di Surabaya",
  "Jadwal fleksibel lintas cabang Koridor MERR & Manyar",
  "Kartu Siswa & Invoice PDF aktif setelah verifikasi · Sertifikat saat lulus",
] as const;

function formatPaymentRef(payment: Pembayaran): string {
  const year = (payment.verifiedAt ?? payment.createdAt).slice(0, 4);
  const digits = payment.id.replace(/\D+/g, "") || "001";
  const prefix = payment.status === "terverifikasi" ? "INV" : "PAY";
  return `${prefix}/${year}/${digits.padStart(3, "0")}`;
}

function OrderParticipantRows({
  participantName,
  participantCode,
  participantWhatsapp,
  isVerified,
}: {
  participantName: string;
  participantCode?: string;
  participantWhatsapp?: string;
  isVerified: boolean;
}) {
  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <dt className="text-neutral-700">Peserta</dt>
        <dd className="text-right font-semibold text-neutral-900">
          {participantName}
          {participantCode ? (
            <span className="ml-1.5 font-mono text-xs font-semibold text-neutral-700">
              ({participantCode})
            </span>
          ) : null}
        </dd>
      </div>
      {participantWhatsapp ? (
        <div className="flex items-center justify-between gap-3">
          <dt className="text-neutral-700">Notifikasi WhatsApp</dt>
          <dd className="text-right font-semibold tabular-nums text-neutral-900">
            {participantWhatsapp}
          </dd>
        </div>
      ) : !isVerified ? (
        <div className="flex items-center justify-between gap-3">
          <dt className="text-neutral-700">Konfirmasi Status</dt>
          <dd className="text-right text-xs font-semibold text-neutral-700">
            Dikirim ke WhatsApp pendaftar
          </dd>
        </div>
      ) : null}
    </>
  );
}

function OrderPaymentDates({
  latestPayment,
  isVerified,
}: {
  latestPayment?: Pembayaran;
  isVerified: boolean;
}) {
  if (!latestPayment) return null;
  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <dt className="text-neutral-700">Tanggal Bayar</dt>
        <dd className="font-semibold tabular-nums text-neutral-900">
          {formatDate(latestPayment.createdAt)}
        </dd>
      </div>
      {isVerified && latestPayment.verifiedAt ? (
        <div className="flex items-center justify-between gap-3">
          <dt className="text-neutral-700">Tanggal Verifikasi</dt>
          <dd className="font-semibold tabular-nums text-neutral-900">
            {formatDate(latestPayment.verifiedAt)}
          </dd>
        </div>
      ) : null}
    </>
  );
}

export function OrderSummaryCard({
  pkg,
  branch,
  participantName,
  participantCode,
  participantWhatsapp,
  canEditParticipant = false,
  latestPayment,
}: {
  pkg: Package;
  branch: Branch;
  participantName: string;
  participantCode?: string;
  participantWhatsapp?: string;
  canEditParticipant?: boolean;
  latestPayment?: Pembayaran;
}) {
  const isVerified = latestPayment?.status === "terverifikasi";
  const showInclusions = !latestPayment || latestPayment.status === "ditolak";
  const refValue = latestPayment ? formatPaymentRef(latestPayment) : "PAY/2026/006";
  const theoryHours = Math.max(0, pkg.durationHours - pkg.sessionCount);
  const isCorridorB = branch.clusterId !== "cluster_a_merr_selatan";
  const corridorLabel = isCorridorB ? "Koridor B · Manyar" : "Koridor A · MERR";

  return (
    <section
      className={cardClasses("default", "flex h-full flex-col justify-between overflow-hidden")}
    >
      <div>
        {isVerified ? (
          <div className="flex min-h-[72px] items-center justify-between gap-2 border-b border-primary-dark bg-primary px-5 py-3.5 text-white transit-grid-primary">
            <div className="flex items-center gap-3">
              <BrandWordmark size="sm" surface="primary" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-white">
                  Bukti Pembayaran Sah
                </p>
                <h2 className="font-display text-2xl font-bold uppercase leading-tight tracking-[0.01em] text-white">
                  Struk Digital
                </h2>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 rounded-md border border-white bg-white px-2.5 py-1 font-display text-xs font-bold uppercase tracking-wider text-emerald-900 shadow-xs">
              ✓ Lunas
            </span>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2 border-b border-neutral-200 bg-neutral-50/70 px-5 py-3">
            <div>
              <h2 className="font-display text-lg font-bold uppercase tracking-[0.02em] text-neutral-900">
                Ringkasan Pesanan
              </h2>
            </div>
            {canEditParticipant ? (
              <Link
                href="/sign-up"
                className={`inline-flex min-h-11 sm:min-h-8 items-center gap-1 rounded-lg border border-neutral-500 bg-white px-3 text-xs font-bold text-primary-dark transition hover:border-primary hover:bg-primary hover:text-white ${FOCUS_RING.light}`}
              >
                Ubah Rincian
              </Link>
            ) : (
              <span className="text-xs font-bold uppercase tracking-wider text-neutral-800">
                Tagihan QRIS
              </span>
            )}
          </div>
        )}

        <div className="p-5">
          <dl className="flex flex-col gap-2.5 text-sm">
            <OrderParticipantRows
              participantName={participantName}
              participantCode={participantCode}
              participantWhatsapp={participantWhatsapp}
              isVerified={isVerified}
            />
            <div className="flex items-center justify-between gap-3">
              <dt className="text-neutral-700">Paket</dt>
              <dd className="text-right font-semibold text-neutral-900">
                {pkg.name}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-neutral-700">
                {isVerified ? "Cabang Terdaftar" : "Cabang Pilihan"}
              </dt>
              <dd className="inline-flex items-center justify-end gap-1.5 text-right font-semibold text-neutral-900">
                <span
                  aria-hidden="true"
                  className={`inline-flex h-4 w-4 items-center justify-center rounded-full font-display text-[10px] font-bold leading-none text-white ${
                    isCorridorB ? "bg-accent" : "bg-primary"
                  }`}
                >
                  {isCorridorB ? "B" : "A"}
                </span>
                <span>Cabang {branch.name}</span>
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-neutral-700">Jumlah Sesi</dt>
              <dd className="text-right font-semibold tabular-nums text-neutral-900">
                {pkg.sessionCount} sesi praktik + {theoryHours} jam teori ({pkg.durationHours} jam total)
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-neutral-700">Metode</dt>
              <dd className="text-right font-semibold text-neutral-900">
                {isVerified
                  ? "QRIS · Kursus Mengemudi Pulung"
                  : "QRIS · Verifikasi Manual Admin"}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-neutral-700">
                {isVerified ? "No. Invoice" : "No. Referensi"}
              </dt>
              <dd className="font-mono text-sm font-bold text-neutral-900">
                {refValue}
              </dd>
            </div>
            <OrderPaymentDates
              latestPayment={latestPayment}
              isVerified={isVerified}
            />
            <div className="t-ticket-divider flex items-center justify-between pt-3.5">
              <dt className="font-semibold text-neutral-800">Total Bayar</dt>
              <dd className="font-sans text-2xl font-extrabold leading-none tracking-tight tabular-nums text-neutral-900">
                {formatIDR(pkg.priceIdr)}
              </dd>
            </div>
          </dl>

          {showInclusions ? (
            <div className="mt-4 rounded-xl bg-neutral-100/80 p-3.5">
              <p className="font-display text-xs font-bold uppercase tracking-[0.12em] text-primary-dark">
                Termasuk Dalam Paket
              </p>
              <ul className="mt-2 flex flex-col gap-1.5">
                {PACKAGE_INCLUSIONS.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 text-xs leading-snug text-neutral-800"
                  >
                    <CheckIcon className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-primary-dark" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </div>

      <p className="border-t border-neutral-200 bg-neutral-50/70 px-5 py-3 text-xs font-medium text-neutral-700">
        {isVerified
          ? `${corridorLabel} · ${branch.address}`
          : `${branch.address} · Cabang resmi Pulung Surabaya.`}
      </p>
    </section>
  );
}

function VerifiedPaymentBody({
  pkg,
  branch,
  effectiveStatus,
  trackedSessionsCount,
  nextSessionLabel,
  nextSessionInstructor,
  latestPayment,
}: {
  pkg: Package;
  branch: Branch;
  effectiveStatus: EnrollmentStatus;
  trackedSessionsCount: number;
  nextSessionLabel?: string;
  nextSessionInstructor?: string;
  latestPayment?: Pembayaran;
}) {
  const hasScheduled =
    effectiveStatus === "jadwal_dipilih" || trackedSessionsCount > 0;
  const accessLabel =
    effectiveStatus === "selesai"
      ? "Kursus Selesai"
      : hasScheduled
        ? `Jadwal Dipilih · ${trackedSessionsCount}/${pkg.sessionCount} sesi`
        : "Aktif · Siap Jadwal";

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex h-full flex-col justify-between"
    >
      <div>
        {/* Distinct semantic emerald success band (>7.5:1 white contrast) matched pixel-for-pixel to Struk Digital header */}
        <div className="flex min-h-[72px] items-center justify-between gap-2 border-b border-emerald-900 bg-emerald-800 px-6 py-3.5 text-white transit-grid-primary">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-white text-emerald-800 shadow-xs">
              <svg
                className="h-5 w-5"
                fill="currentColor"
                viewBox="0 0 20 20"
                aria-hidden="true"
              >
                <path
                  clipRule="evenodd"
                  d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z"
                  fillRule="evenodd"
                />
              </svg>
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-white">
                Status Transaksi Resmi
              </p>
              <h2 className="font-display text-2xl font-bold uppercase leading-tight tracking-[0.01em] text-white">
                Lunas · Akun Siswa Aktif
              </h2>
            </div>
          </div>
        </div>

        <div className="p-6">
          <p className="text-sm leading-relaxed text-neutral-700">
            Pembayaran untuk{" "}
            <strong className="text-neutral-900">{pkg.name}</strong> telah
            diverifikasi admin cabang
            {latestPayment?.verifiedAt ? (
              <>
                {" pada "}
                <span className="whitespace-nowrap font-semibold text-neutral-900">
                  {formatDate(latestPayment.verifiedAt)}
                </span>
              </>
            ) : (
              ""
            )}
            . Kelola jadwal latihan atau unduh dokumen resmi di bawah.
          </p>

          {latestPayment ? (
            <dl className="mt-4 grid grid-cols-1 gap-3 rounded-xl bg-neutral-100/80 px-4 py-3 text-xs sm:grid-cols-[0.76fr_1.24fr]">
              <div>
                <dt className="font-semibold uppercase tracking-wider text-neutral-700">
                  Status Akses
                </dt>
                <dd className="mt-0.5 font-bold text-emerald-900">
                  {accessLabel}
                </dd>
              </div>
              <div>
                <dt className="font-semibold uppercase tracking-wider text-neutral-700">
                  {nextSessionLabel ? "Sesi Terdekat" : "No. Invoice"}
                </dt>
                <dd className="mt-0.5 font-bold text-neutral-900">
                  {nextSessionLabel ? (
                    <>
                      <span className="block">{nextSessionLabel}</span>
                      {nextSessionInstructor ? (
                        <span className="mt-0.5 block font-semibold text-neutral-700">
                          {nextSessionInstructor}
                        </span>
                      ) : null}
                    </>
                  ) : (
                    formatPaymentRef(latestPayment)
                  )}
                </dd>
              </div>
            </dl>
          ) : null}

          <div className="mt-5 flex flex-col gap-2.5">
            <Link
              href="/app/jadwal"
              className={buttonClasses({
                variant: "primary",
                size: "md",
                fullWidth: true,
              })}
            >
              <span>Atur Jadwal Latihan</span>
              <ForwardArrowIcon className="h-4 w-4" />
            </Link>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <Link
                href="/app/kartu"
                className={buttonClasses({
                  variant: "outline",
                  size: "md",
                  fullWidth: true,
                })}
              >
                <svg
                  className="h-4 w-4 flex-shrink-0"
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
                <span>Unduh Kartu Siswa PDF</span>
              </Link>
              <Link
                href="/app/invoice"
                className={buttonClasses({
                  variant: "outline",
                  size: "md",
                  fullWidth: true,
                })}
              >
                <svg
                  className="h-4 w-4 flex-shrink-0"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinejoin="round"
                    d="M7 3h7l5 5v11a2 2 0 01-2 2H7a2 2 0 01-2-2V5a2 2 0 012-2z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M14 3v5h5M9 13h6M9 17h6"
                  />
                </svg>
                <span>Lihat Invoice PDF</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <p className="border-t border-neutral-200 bg-neutral-50/70 px-6 py-3 text-xs font-medium text-neutral-700">
        Cabang {branch.name}
        {" · "}Layanan verifikasi &amp; jadwal Senin–Sabtu, 08:00–17:00 WIB.
      </p>
    </div>
  );
}

function PendingPaymentBody() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center"
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary-dark">
        <svg
          className="h-7 w-7"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      </div>
      <h2 className="font-display text-2xl font-bold uppercase tracking-[0.01em] text-primary-dark">
        Menunggu Konfirmasi Admin
      </h2>
      <p className="max-w-sm text-sm leading-relaxed text-neutral-700">
        Pembayaran QRIS kamu sedang dicek admin. Biasanya dikonfirmasi cepat di
        jam kerja — tunggu sebentar ya.
      </p>
      <Link
        href="/app"
        className={buttonClasses({
          variant: "outline",
          className: "mt-2",
        })}
      >
        Pantau di Portal Siswa
      </Link>
    </div>
  );
}

function QrisScannerBody({
  pkg,
  branch,
  clusterWhatsapp,
  rejected,
}: {
  pkg: Package;
  branch: Branch;
  clusterWhatsapp: string;
  rejected: boolean;
}) {
  const adminWaHref = `https://wa.me/${toInternationalDigits(clusterWhatsapp)}`;
  return (
    <div className="flex h-full flex-col justify-between">
      <div>
        {/* Matched header seam aligned flush with Ringkasan Pesanan */}
        <div className="flex items-center justify-between gap-2 border-b border-neutral-200 bg-neutral-50/70 px-5 py-3">
          <h2 className="font-display text-lg font-bold uppercase tracking-[0.02em] text-neutral-900">
            Scan Kode QRIS
          </h2>
          <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-500/70 bg-amber-50 px-2.5 py-0.5 text-xs font-bold tabular-nums text-amber-950">
            <svg
              className="h-3.5 w-3.5 text-amber-900"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.2}
              viewBox="0 0 16 16"
              aria-hidden="true"
            >
              <circle cx={8} cy={8} r={5.75} />
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 5v3.25l2 1.25" />
            </svg>
            <span>Berlaku 15 menit · s.d. 15:15 WIB</span>
          </span>
        </div>

        <div className="p-5">
          {rejected ? (
            <Callout
              tone="error"
              role="alert"
              title="Pembayaran Ditolak"
              className="mb-4 w-full"
            >
              Pembayaran sebelumnya ditolak admin. Silakan coba kembali dengan
              konfirmasi ulang QRIS di bawah.
            </Callout>
          ) : null}

          <div className="mb-3 flex w-full flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-sm font-bold text-neutral-900">
                Kursus Mengemudi Pulung · {branch.name}
              </p>
              <p className="mt-0.5 font-mono text-xs text-neutral-700">
                NMID: ID1026000012345
              </p>
            </div>
            <span className="rounded-md border border-neutral-400 bg-neutral-100 px-2.5 py-1 font-display text-xs font-semibold uppercase tracking-[0.12em] text-neutral-800">
              Contoh QRIS
            </span>
          </div>

          {/* Flat single-well QRIS centerpiece with enlarged scannable code and >=7:1 metadata contrast */}
          <div className="flex w-full flex-col items-center gap-3 rounded-xl bg-neutral-100/80 p-4 text-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/qris-placeholder.svg"
              alt="Kode QRIS contoh untuk simulasi pembayaran demo Kursus Mengemudi Pulung"
              className="h-48 w-48 rounded-xl border border-neutral-300 bg-white p-2 shadow-2xs"
              width={192}
              height={192}
            />
            <p className="text-xs font-semibold text-neutral-800">
              1. Buka e-wallet / m-banking · 2. Scan QRIS · 3. Klik konfirmasi
              di bawah
            </p>
            <p className="text-xs font-medium text-neutral-700">
              Mendukung BCA, Mandiri, BRI, BNI, GoPay, OVO, DANA &amp; ShopeePay
            </p>
            <div className="flex w-full flex-wrap items-center justify-between gap-3 border-t border-neutral-200 pt-3 text-left">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-700">
                  Nominal QRIS
                </p>
                <p className="mt-0.5 font-sans text-base font-extrabold leading-none tabular-nums text-neutral-900">
                  {formatIDR(pkg.priceIdr)}
                </p>
              </div>
              <a
                href="/images/qris-placeholder.svg"
                download="qris-pulung.svg"
                className={buttonClasses({
                  variant: "outline",
                  size: "sm",
                })}
              >
                Unduh Kode QRIS
              </a>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-primary/[0.06] px-3.5 py-2.5 text-xs font-medium leading-relaxed text-neutral-800">
            <span className="min-w-0 flex-1">
              Verifikasi manual admin maks. 30 menit di jam kerja. Perlu{" "}
              <strong className="font-semibold text-neutral-900">
                Transfer Manual
              </strong>
              ?
            </span>
            <a
              href={adminWaHref}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex min-h-9 flex-shrink-0 items-center gap-1.5 rounded-lg border border-[#075E54] bg-white px-3 py-1.5 text-xs font-bold text-[#075E54] transition hover:bg-[#075E54] hover:text-white ${FOCUS_RING.whatsapp}`}
            >
              <WhatsappIcon className="h-3.5 w-3.5" />
              <span>Chat WA Admin</span>
            </a>
          </div>

          <div className="mt-3 w-full">
            <PayButton
              packageId={pkg.id}
              label={
                rejected ? "Coba Lagi Bayar QRIS" : "Saya Sudah Bayar QRIS"
              }
            />
            <p className="mt-2 text-center text-xs font-medium text-neutral-700">
              Mode pratinjau — konfirmasi demo tidak menarik dana nyata.
            </p>
          </div>
        </div>
      </div>

      <p className="border-t border-neutral-200 bg-neutral-50/70 px-6 py-3 text-xs font-medium text-neutral-700">
        Cabang {branch.name}
        {" · "}Jam verifikasi Senin–Sabtu, 08:00–17:00 WIB.
      </p>
    </div>
  );
}

export function PaymentStatusPanel({
  pkg,
  branch,
  clusterWhatsapp,
  paymentStatus,
  effectiveStatus,
  trackedSessionsCount,
  nextSessionLabel,
  nextSessionInstructor,
  latestPayment,
}: {
  pkg: Package;
  branch: Branch;
  clusterWhatsapp: string;
  paymentStatus?: Pembayaran["status"];
  effectiveStatus: EnrollmentStatus;
  trackedSessionsCount: number;
  nextSessionLabel?: string;
  nextSessionInstructor?: string;
  latestPayment?: Pembayaran;
}) {
  return (
    <section
      className={cardClasses("default", "flex h-full flex-col overflow-hidden")}
    >
      {paymentStatus === "terverifikasi" ? (
        <VerifiedPaymentBody
          pkg={pkg}
          branch={branch}
          effectiveStatus={effectiveStatus}
          trackedSessionsCount={trackedSessionsCount}
          nextSessionLabel={nextSessionLabel}
          nextSessionInstructor={nextSessionInstructor}
          latestPayment={latestPayment}
        />
      ) : paymentStatus === "pending" ? (
        <PendingPaymentBody />
      ) : (
        <QrisScannerBody
          pkg={pkg}
          branch={branch}
          clusterWhatsapp={clusterWhatsapp}
          rejected={paymentStatus === "ditolak"}
        />
      )}
    </section>
  );
}
