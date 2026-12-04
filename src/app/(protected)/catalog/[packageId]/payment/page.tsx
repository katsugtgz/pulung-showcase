import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPackages, getPackageById } from "@/lib/catalog-data";
import type { Package } from "@/lib/catalog-data";
import { formatIDR } from "@/lib/format";
import { getPembayaranBySiswa } from "@/lib/domain";
import { Callout, PageHeader, StatusBadge } from "@/components/ui";
import {
  buttonClasses,
  cardClasses,
  FOCUS_RING,
  getPaymentStatusUI,
} from "@/lib/ui";
import PayButton from "./PayButton";

const DEMO_SISWA_ID = "siswa-001";

type Params = { params: Promise<{ packageId: string }> };

export function generateStaticParams() {
  return getPackages().map((pkg) => ({ packageId: pkg.id }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { packageId } = await params;
  try {
    const pkg = getPackageById(packageId);
    return { title: `Pembayaran ${pkg.name} — Kursus Mengemudi Pulung` };
  } catch {
    return { title: "Pembayaran — Kursus Mengemudi Pulung" };
  }
}

export default async function PaymentPage({ params }: Params) {
  const { packageId } = await params;
  let pkg: Package;
  try {
    pkg = getPackageById(packageId);
  } catch {
    notFound();
  }

  const payments = getPembayaranBySiswa(DEMO_SISWA_ID).filter(
    (p) => p.packageId === packageId,
  );
  const latestPayment = payments[payments.length - 1];
  const paymentStatus = latestPayment?.status;
  const statusUi = paymentStatus
    ? getPaymentStatusUI(paymentStatus)
    : { label: "Belum Dibayar", tone: "neutral" as const };

  return (
    <div className="flex flex-col gap-6">
      <nav aria-label="Breadcrumb">
        <Link
          href={`/catalog/${pkg.id}`}
          aria-label="Kembali ke Detail Paket"
          className={`-ml-2 inline-flex min-h-11 sm:min-h-9 items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-semibold text-primary-dark transition hover:bg-primary/10 hover:text-primary ${FOCUS_RING.light}`}
        >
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
              d="M15 19l-7-7 7-7"
            />
          </svg>
          Kembali ke Detail Paket
        </Link>
      </nav>

      <PageHeader
        eyebrow="Checkout Pendaftaran"
        title="Pembayaran QRIS"
        description="Selesaikan simulasi pembayaran QRIS untuk mengaktifkan akses jadwal dan Kartu Siswa di Portal Siswa."
      />

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        {/* Left column: order summary + post-payment steps (balanced column height) */}
        <div className="flex flex-col gap-6">
          <section className={cardClasses("default", "p-6")}>
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="font-display text-xl font-bold uppercase tracking-[0.02em] text-neutral-900">
                Ringkasan Pesanan
              </h2>
              <StatusBadge tone={statusUi.tone} dot>
                {statusUi.label}
              </StatusBadge>
            </div>

            <dl className="flex flex-col gap-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-neutral-600">Paket</dt>
                <dd className="text-right font-semibold text-neutral-900">
                  {pkg.name}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-neutral-600">Jumlah Sesi</dt>
                <dd className="font-semibold tabular-nums text-neutral-900">
                  {pkg.sessionCount}x pertemuan ({pkg.durationHours} jam)
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-neutral-600">Metode</dt>
                <dd className="font-semibold text-neutral-900">QRIS (Demo)</dd>
              </div>
              <div className="flex items-center justify-between border-t border-neutral-200 pt-4">
                <dt className="font-semibold text-neutral-800">Total Bayar</dt>
                <dd className="font-display text-3xl font-bold leading-none tabular-nums text-neutral-900">
                  {formatIDR(pkg.priceIdr)}
                </dd>
              </div>
            </dl>

            <p className="mt-3 text-[13px] italic text-neutral-600">
              *harga contoh — harga final dikonfirmasi admin cabang via WhatsApp
            </p>
          </section>

          <section className={cardClasses("default", "p-6")}>
            <h2 className="font-display text-lg font-bold uppercase tracking-[0.02em] text-neutral-900">
              Alur Setelah Pembayaran
            </h2>
            <ol className="mt-3.5 flex flex-col gap-3 text-sm text-neutral-700">
              <li className="flex items-start gap-3">
                <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-md bg-primary font-display text-xs font-bold text-white">
                  1
                </span>
                <span>
                  Konfirmasi pembayaran demo agar status tercatat ke antrean
                  admin cabang.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-md bg-primary font-display text-xs font-bold text-white">
                  2
                </span>
                <span>
                  Admin memverifikasi bukti pembayaran dan mengaktifkan akun
                  kursusmu.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-md bg-primary font-display text-xs font-bold text-white">
                  3
                </span>
                <span>
                  Pilih jadwal latihan, lalu unduh Kartu Siswa &amp; Invoice
                  PDF.
                </span>
              </li>
            </ol>
          </section>
        </div>

        {/* Right column: QRIS or payment status */}
        <section className={cardClasses("default", "p-6")}>
          {paymentStatus === "terverifikasi" ? (
            <div
              role="status"
              aria-live="polite"
              className="flex flex-col items-center gap-3 py-6 text-center"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <svg
                  className="h-7 w-7"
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
              </div>
              <h2 className="font-display text-2xl font-bold uppercase tracking-[0.01em] text-emerald-900">
                Pembayaran Terkonfirmasi
              </h2>
              <p className="max-w-sm text-sm leading-relaxed text-neutral-700">
                Pembayaran kamu sudah diverifikasi admin. Cek Portal Siswa untuk
                memilih jadwal kursus.
              </p>
              <Link
                href="/app"
                className={buttonClasses({
                  variant: "primary",
                  className: "mt-2",
                })}
              >
                Ke Portal Siswa
              </Link>
            </div>
          ) : paymentStatus === "pending" ? (
            <div
              role="status"
              aria-live="polite"
              className="flex flex-col items-center gap-3 py-6 text-center"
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
                Pembayaran QRIS kamu sedang dicek admin. Biasanya dikonfirmasi
                cepat di jam kerja — tunggu sebentar ya.
              </p>
              <p className="text-[13px] text-neutral-600">
                Belum dikonfirmasi lama? Hubungi admin lewat WhatsApp.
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
          ) : (
            <div className="flex flex-col items-center">
              {paymentStatus === "ditolak" ? (
                <Callout
                  tone="error"
                  role="alert"
                  title="Pembayaran Ditolak"
                  className="mb-5 w-full"
                >
                  Pembayaran sebelumnya ditolak admin. Silakan coba kembali
                  dengan konfirmasi ulang QRIS di bawah.
                </Callout>
              ) : null}

              <div className="mb-4 flex w-full items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-xl font-bold uppercase tracking-[0.02em] text-neutral-900">
                    Scan Kode QRIS
                  </h2>
                  <p className="text-[13px] text-neutral-600">
                    Merchant: Kursus Mengemudi Pulung
                  </p>
                </div>
                <span className="rounded-md border border-neutral-300 bg-neutral-100 px-2.5 py-1 font-display text-xs font-semibold uppercase tracking-[0.12em] text-neutral-700">
                  Contoh
                </span>
              </div>

              {/* Single crisp QR container (zero nested triple-card boxes) */}
              <div className="flex w-full justify-center rounded-xl border border-neutral-200 bg-neutral-50 p-5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/qris-placeholder.svg"
                  alt="Kode QRIS contoh untuk simulasi pembayaran demo Kursus Mengemudi Pulung"
                  className="h-52 w-52 rounded-lg bg-white p-2 shadow-xs"
                  width={208}
                  height={208}
                />
              </div>

              <p className="mt-4 max-w-sm text-center text-sm leading-relaxed text-neutral-700 text-pretty">
                Scan QRIS di atas dengan aplikasi mobile banking atau e&#8209;wallet
                kamu, lalu klik tombol konfirmasi di bawah.
              </p>

              <Callout
                tone="info"
                title="Simulasi Pembayaran Demo"
                className="mt-4 w-full"
              >
                Tidak ada dana yang ditarik — tombol di bawah hanya mensimulasikan
                pengiriman bukti bayar ke antrean admin.
              </Callout>

              <div className="mt-5 w-full">
                <PayButton
                  packageId={pkg.id}
                  label={
                    paymentStatus === "ditolak"
                      ? "Coba Lagi Bayar QRIS (Demo)"
                      : "Konfirmasi Pembayaran QRIS (Demo)"
                  }
                />
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
