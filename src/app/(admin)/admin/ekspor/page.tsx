import type { Metadata } from "next";
import Link from "next/link";
import { getPembayaran, getSesi, getSiswa } from "@/lib/domain";
import { openVisitorStore } from "@/lib/domain/visitor-store";
import { PageHeader, StatusBadge } from "@/components/ui";
import { buttonClasses, cardClasses } from "@/lib/ui";

export const metadata: Metadata = {
  title: "Ekspor Data — Kursus Mengemudi Pulung",
};

interface ExportCardProps {
  title: string;
  description: string;
  countLabel: string;
  href: string;
  filename: string;
}

function ExportCard({
  title,
  description,
  countLabel,
  href,
  filename,
}: ExportCardProps) {
  return (
    <div className={cardClasses("default", "flex h-full flex-col p-5")}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <span className="inline-flex items-center rounded-md border border-primary/20 bg-primary/10 px-2 py-0.5 font-display text-xs font-bold uppercase tracking-wider text-primary-dark tabular-nums">
            {countLabel}
          </span>
          <h3 className="mt-2 font-display text-xl font-bold uppercase tracking-[0.02em] text-neutral-900">
            {title}
          </h3>
          <p className="mt-1 text-[13px] leading-relaxed text-neutral-600">
            {description}
          </p>
        </div>
        <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary-dark">
          <svg
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 10v6m0 0l-3-3m3 3l3-3M3 17V7a2 2 0 012-2h6l2 2h4a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z"
            />
          </svg>
        </span>
      </div>
      <div className="mt-auto pt-4">
        <Link
          href={href}
          prefetch={false}
          download={filename}
          className={buttonClasses({
            variant: "primary",
            size: "sm",
            fullWidth: true,
          })}
        >
          <svg
            className="h-3.5 w-3.5"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.5}
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
            />
          </svg>
          Unduh .xlsx
        </Link>
      </div>
    </div>
  );
}

export default async function EksporPage() {
  await openVisitorStore();
  const siswaCount = getSiswa().length;
  const sesiCount = getSesi().length;
  const pembayaranCount = getPembayaran().length;

  return (
    <div className="flex flex-col gap-7">
      <PageHeader
        eyebrow="Pelaporan & Rekap"
        title="Ekspor / Sinkron Excel"
        description="Unduh data operasional Kursus Mengemudi Pulung dalam format .xlsx untuk keperluan pelaporan dan rekap."
      />

      <section aria-labelledby="ekspor-heading" className="t-enter">
        <h2
          id="ekspor-heading"
          className="mb-3 font-display text-xl font-bold uppercase tracking-[0.02em] text-neutral-900"
        >
          Unduh Data
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <ExportCard
            title="Data Siswa"
            countLabel={`${siswaCount} peserta`}
            description="Daftar seluruh siswa beserta paket, cabang, wilayah, dan status pendaftaran."
            href="/admin/ekspor/unduh/siswa"
            filename="pulung-siswa.xlsx"
          />
          <ExportCard
            title="Jadwal Sesi"
            countLabel={`${sesiCount} slot sesi`}
            description="Seluruh slot sesi instruktur: tanggal, waktu, status, dan siswa yang dipesan."
            href="/admin/ekspor/unduh/jadwal"
            filename="pulung-jadwal.xlsx"
          />
          <ExportCard
            title="Pembayaran"
            countLabel={`${pembayaranCount} transaksi`}
            description="Riwayat pembayaran siswa: jumlah, metode, status verifikasi, dan tanggal."
            href="/admin/ekspor/unduh/pembayaran"
            filename="pulung-pembayaran.xlsx"
          />
        </div>
      </section>

      <section aria-labelledby="impor-heading" className="t-enter-delay-1">
        <h2
          id="impor-heading"
          className="mb-3 font-display text-xl font-bold uppercase tracking-[0.02em] text-neutral-900"
        >
          Impor Data
        </h2>
        <div className={cardClasses("default", "p-5 sm:p-6")}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-neutral-900">
                Impor dari Spreadsheet
              </h3>
              <p className="mt-0.5 text-[13px] text-neutral-600">
                Fitur impor spreadsheet akan tersedia di versi penuh.
              </p>
            </div>
            <StatusBadge tone="neutral">Mode demo — belum aktif</StatusBadge>
          </div>

          <div
            aria-disabled="true"
            className="mt-4 flex flex-col items-center gap-2 rounded-xl border-2 border-dashed border-neutral-300 bg-neutral-50 px-6 py-8 text-center"
          >
            <svg
              className="h-8 w-8 text-neutral-600"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
              />
            </svg>
            <p className="text-sm font-semibold text-neutral-800">
              Seret dan lepas file .xlsx di sini
            </p>
            <p className="text-[13px] text-neutral-600">
              (Fitur ini belum aktif pada versi demo)
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
