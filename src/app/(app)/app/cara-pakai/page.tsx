import Link from "next/link";
import type { Metadata } from "next";
import { getClusters } from "@/lib/catalog-data";
import { toInternationalDigits } from "@/lib/wa-router";
import { WhatsappIcon } from "@/components/landing/icons";
import { PageHeader } from "@/components/ui";
import { cardClasses, FOCUS_RING } from "@/lib/ui";

export const metadata: Metadata = {
  title: "Cara Pakai — Kursus Mengemudi Pulung",
};

interface Step {
  number: number;
  title: string;
  desc: string;
  href?: string;
  linkLabel?: string;
}

const STEPS: Step[] = [
  {
    number: 1,
    title: "Pilih paket kursus",
    desc: 'Buka halaman katalog, pilih antara Paket Manual, Paket Matic, atau Paket Kombinasi. Klik "Lihat Detail" untuk cek silabus, lalu "Daftar Sekarang" untuk lanjut bayar.',
    href: "/catalog",
    linkLabel: "Ke Katalog →",
  },
  {
    number: 2,
    title: "Bayar via QRIS",
    desc: 'Scan kode QR dengan aplikasi e-wallet atau mobile banking kamu, lalu klik "Konfirmasi Pembayaran QRIS (Demo)". Kalau pembayaran ditolak admin, kamu bisa langsung bayar ulang dari halaman yang sama.',
  },
  {
    number: 3,
    title: "Tunggu konfirmasi admin",
    desc: "Setelah bayar, status berubah jadi Menunggu Konfirmasi Admin. Admin akan cek dan verifikasi — biasanya cepat di jam kerja. Setelah dikonfirmasi, kamu bisa pilih jadwal.",
  },
  {
    number: 4,
    title: "Pilih jadwal sesi",
    desc: 'Buka halaman Jadwal, pilih slot yang kosong, klik "Pesan". Kalau ada error bentrok (instruktur penuh atau jam sama), coba pilih slot lain. Bisa dibatalkan kapan saja.',
    href: "/app/jadwal",
    linkLabel: "Ke Jadwal →",
  },
  {
    number: 5,
    title: "Unduh invoice & kartu siswa",
    desc: "Invoice PDF tersedia di halaman Invoice untuk pembayaran yang sudah terverifikasi. Kartu Siswa PDF tersedia di halaman Kartu Siswa setelah pendaftaranmu terkonfirmasi.",
    href: "/app/invoice",
    linkLabel: "Ke Invoice →",
  },
];

export default function CaraPakaiPage() {
  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Panduan Siswa"
        title="Cara Pakai"
        description="5 langkah mudah dari memilih paket hingga mengunduh Kartu Siswa."
      />

      <ol className="flex flex-col gap-4">
        {STEPS.map((step) => (
          <li key={step.number} className={cardClasses("default", "p-5")}>
            <div className="mb-2.5 flex items-center gap-3">
              <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-primary font-display text-sm font-bold text-white">
                {step.number}
              </span>
              <h2 className="font-display text-xl font-bold uppercase tracking-wide text-neutral-900">
                {step.title}
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-neutral-700 text-pretty">
              {step.desc}
            </p>
            {step.href && step.linkLabel ? (
              <Link
                href={step.href}
                className={`mt-2 inline-flex min-h-11 sm:min-h-9 items-center rounded-md text-[13px] font-bold uppercase tracking-wide text-primary-dark hover:text-primary hover:underline ${FOCUS_RING.light}`}
              >
                {step.linkLabel}
              </Link>
            ) : null}
          </li>
        ))}
      </ol>

      <section
        aria-labelledby="dokumen-heading"
        className={cardClasses("default", "p-5")}
      >
        <h2
          id="dokumen-heading"
          className="mb-3 font-display text-lg font-bold uppercase tracking-wide text-neutral-900"
        >
          Halaman yang sering kamu butuhkan
        </h2>
        <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {(
            [
              ["/app/jadwal", "Pilih Jadwal"],
              ["/app/invoice", "Invoice Pembayaran"],
              ["/app/kartu", "Kartu Siswa"],
            ] as const
          ).map(([href, label]) => (
            <li key={href}>
              <Link
                href={href}
                className={`flex min-h-11 items-center justify-between rounded-xl border border-neutral-200 bg-neutral-50/70 px-4 py-2.5 text-sm font-semibold text-neutral-900 transition hover:border-primary/40 hover:bg-white hover:text-primary ${FOCUS_RING.light}`}
              >
                {label}
                <span aria-hidden="true" className="text-primary">
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-2xl border border-primary/25 bg-primary/[0.05] p-5">
        <p className="font-display text-sm font-bold uppercase tracking-wider text-primary-dark">
          Butuh bantuan? Hubungi Admin Klaster
        </p>
        <ul className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {getClusters().map((cluster) => (
            <li key={cluster.id}>
              <a
                href={`https://wa.me/${toInternationalDigits(cluster.whatsapp)}`}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-white p-3.5 text-sm transition hover:border-[#075E54] ${FOCUS_RING.whatsapp}`}
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-neutral-900">
                    {cluster.region}
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-neutral-600">
                    {cluster.whatsapp}
                  </p>
                </div>
                <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-[#075E54] text-white">
                  <WhatsappIcon className="h-4 w-4" />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
