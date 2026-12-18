import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPackages, getPackageById } from "@/lib/catalog-data";
import type { Package, TransmissionType } from "@/lib/catalog-data";
import { formatIDR } from "@/lib/format";
import {
  CheckIcon,
  ForwardArrowIcon,
  transmissionIconByKey,
} from "@/components/landing";
import { buttonClasses, FOCUS_RING } from "@/lib/ui";

type Params = { params: Promise<{ packageId: string }> };

const TRANSMISSION_LABEL: Record<TransmissionType, string> = {
  manual: "Manual",
  matic: "Matic",
  mixed: "Kombinasi",
};

function getLearningTopics(pkg: Package): string[] {
  const topics: Record<TransmissionType, string[]> = {
    manual: [
      "Pengenalan mesin dan sistem kopling",
      "Teknik persneling yang halus",
      "Menaklukkan tanjakan tanpa mundur",
      "Manuver dan parkir mobil manual",
    ],
    matic: [
      "Pengenalan transmisi otomatis",
      "Pengendaraan halus di lalu lintas kota",
      "Teknik parkir paralel dan seri",
      "Manuver ruang sempit dengan percaya diri",
    ],
    mixed: [
      "Seluruh materi transmisi manual",
      "Seluruh materi transmisi matic",
      "Transisi mulus antar transmisi",
      "Persiapan ujian SIM A menyeluruh",
    ],
  };
  return topics[pkg.transmission];
}

interface SessionItem {
  title: string;
  description: string;
}

function buildSessionBreakdown(pkg: Package): SessionItem[] {
  const baseManual: SessionItem[] = [
    {
      title: "Sesi 1: Pengenalan Kendaraan",
      description: "Fungsi panel instrumen, kopling, dan persneling.",
    },
    {
      title: "Sesi 2: Teknik Dasar Kopling",
      description: "Menyalakan mesin dan mulai berjalan halus.",
    },
    {
      title: "Sesi 3: Pindah Persneling",
      description: "Naik-turun gigi pada kecepatan yang tepat.",
    },
    {
      title: "Sesi 4: Tanjakan",
      description: "Teknik kopling di tanjakan tanpa mundur.",
    },
    {
      title: "Sesi 5: Manuver Dasar",
      description: "Belok, memutar, dan bermanuver di ruang sempit.",
    },
    {
      title: "Sesi 6: Parkir",
      description: "Parkir paralel, seri, dan mundur (back-up).",
    },
    {
      title: "Sesi 7: Jalan Raya",
      description: "Berkendara di lalu lintas dan rambu jalan.",
    },
    {
      title: "Sesi 8: Simulasi Ujian",
      description: "Latihan menghadapi rute ujian SIM A.",
    },
  ];
  const baseMatic: SessionItem[] = [
    {
      title: "Sesi 1: Pengenalan Kendaraan",
      description: "Panel instrumen dan tuas transmisi otomatis.",
    },
    {
      title: "Sesi 2: Stir dan Rem",
      description: "Teknik pengereman halus dan kontrol kemudi.",
    },
    {
      title: "Sesi 3: Berkendara Lambat",
      description: "Kontrol kecepatan di area latihan.",
    },
    {
      title: "Sesi 4: Parkir",
      description: "Parkir paralel dan manuver ruang sempit.",
    },
    {
      title: "Sesi 5: Jalan Kota",
      description: "Navigasi lalu lintas perkotaan.",
    },
    {
      title: "Sesi 6: Manuver Lanjutan",
      description: "Memutar dan bermanuver di ruang terbatas.",
    },
    {
      title: "Sesi 7: Jalan Cepat",
      description: "Berkendara di jalan arteri dan tol.",
    },
    {
      title: "Sesi 8: Simulasi Ujian",
      description: "Latihan menghadapi rute ujian SIM A.",
    },
  ];
  const baseMixed: SessionItem[] = [
    {
      title: "Sesi 1: Pengenalan Kedua Transmisi",
      description: "Perbedaan dan kesamaan manual & matic.",
    },
    {
      title: "Sesi 2: Dasar Kopling (Manual)",
      description: "Menyalakan mesin dan mulai berjalan halus.",
    },
    {
      title: "Sesi 3: Persneling Manual",
      description: "Naik-turun gigi pada kecepatan yang tepat.",
    },
    {
      title: "Sesi 4: Tanjakan Manual",
      description: "Teknik kopling di tanjakan tanpa mundur.",
    },
    {
      title: "Sesi 5: Transisi ke Matic",
      description: "Beralih ke transmisi otomatis dengan lancar.",
    },
    {
      title: "Sesi 6: Matic di Kota",
      description: "Navigasi lalu lintas perkotaan dengan matic.",
    },
    {
      title: "Sesi 7: Parkir & Manuver",
      description: "Parkir paralel dan manuver kedua transmisi.",
    },
    {
      title: "Sesi 8: Jalan Raya",
      description: "Berkendara jarak jauh di kedua transmisi.",
    },
    {
      title: "Sesi 9: Parkir Lanjutan",
      description: "Manuver kompleks dan parkir mundur.",
    },
    {
      title: "Sesi 10: Ujian Manual",
      description: "Simulasi rute ujian SIM dengan mobil manual.",
    },
    {
      title: "Sesi 11: Ujian Matic",
      description: "Simulasi rute ujian SIM dengan mobil matic.",
    },
    {
      title: "Sesi 12: Penilaian Akhir",
      description: "Evaluasi kesiapan menghadapi ujian SIM A.",
    },
  ];

  const base: Record<TransmissionType, SessionItem[]> = {
    manual: baseManual,
    matic: baseMatic,
    mixed: baseMixed,
  };
  return base[pkg.transmission].slice(0, pkg.sessionCount);
}

export function generateStaticParams() {
  return getPackages().map((pkg) => ({ packageId: pkg.id }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { packageId } = await params;
  try {
    const pkg = getPackageById(packageId);
    return { title: `${pkg.name} — Kursus Mengemudi Pulung` };
  } catch {
    return { title: "Paket tidak ditemukan — Kursus Mengemudi Pulung" };
  }
}

export default async function CourseDetailPage({ params }: Params) {
  const { packageId } = await params;
  let pkg: Package;
  try {
    pkg = getPackageById(packageId);
  } catch {
    notFound();
  }

  const topics = getLearningTopics(pkg);
  const sessions = buildSessionBreakdown(pkg);
  const TransmissionIcon = transmissionIconByKey(pkg.transmission);

  return (
    <div className="pb-24 lg:pb-0">
      {/* Optically aligned breadcrumb back link (-ml-2 aligns chevron flush with column) */}
      <nav aria-label="Breadcrumb" className="mb-4">
        <Link
          href="/catalog"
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
          Kembali ke Katalog
        </Link>
      </nav>

      {/* Two-column desktop layout: syllabus left (above-the-fold), focused sticky enrollment summary right */}
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1.35fr_0.85fr]">
        <div className="flex flex-col gap-6">
          {/* Compact flat brand header card (zero template stripe or gradient clipart; puts syllabus above fold) */}
          <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xs">
            <div className="p-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-md border border-primary/25 bg-primary/10 px-2.5 py-1 font-display text-[13px] font-semibold uppercase tracking-[0.08em] text-primary-dark">
                  <TransmissionIcon className="h-3.5 w-3.5" />
                  {TRANSMISSION_LABEL[pkg.transmission]}
                </span>
                <span className="rounded-md border border-neutral-200 bg-neutral-100 px-2.5 py-1 text-[13px] font-semibold text-neutral-700">
                  Safe Drive Training
                </span>
              </div>

              <h1 className="mt-3 font-display text-3xl font-bold uppercase leading-[1.06] tracking-[0.01em] text-neutral-900 sm:text-4xl">
                {pkg.name}
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-neutral-600 lg:text-base">
                Kuasai teknik mengemudi{" "}
                {TRANSMISSION_LABEL[pkg.transmission].toLowerCase()} dengan
                aman, nyaman, dan percaya diri bersama instruktur berpengalaman
                dan sabar.
              </p>

              {/* Unified baseline spec strip */}
              <dl className="mt-6 grid grid-cols-3 divide-x divide-neutral-200 border-y border-neutral-200 py-4 text-center">
                <div className="px-2">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-neutral-600">
                    Sesi
                  </dt>
                  <dd className="mt-1.5 font-display text-2xl font-bold leading-none tabular-nums text-neutral-900">
                    {pkg.sessionCount}x
                  </dd>
                </div>
                <div className="px-2">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-neutral-600">
                    Durasi
                  </dt>
                  <dd className="mt-1.5 font-display text-2xl font-bold leading-none tabular-nums text-neutral-900">
                    {pkg.durationHours} jam
                  </dd>
                </div>
                <div className="px-2">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-neutral-600">
                    Armada
                  </dt>
                  <dd className="mt-1.5 font-display text-2xl font-bold leading-none text-neutral-900">
                    {pkg.vehicle.replace(/^Mobil\s+/, "")}
                  </dd>
                </div>
              </dl>

              {/* Learning outcomes directly integrated (no stacked nested card borders) */}
              <div className="mt-6">
                <h2 className="font-display text-xl font-bold uppercase tracking-[0.02em] text-neutral-900">
                  Apa yang akan kamu pelajari
                </h2>
                <ul className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {topics.map((topic) => (
                    <li
                      key={topic}
                      className="flex items-start gap-2.5 text-sm leading-snug text-neutral-800"
                    >
                      <CheckIcon className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary-dark" />
                      <span>{topic}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Session syllabus — transit-station grid visible above the fold on desktop */}
          <section className="t-enter-delay-1 rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl font-bold uppercase tracking-[0.02em] text-neutral-900">
                Rincian Pertemuan
              </h2>
              <span className="rounded-md bg-primary/10 px-2.5 py-1 font-display text-xs font-bold uppercase tracking-wider text-primary-dark tabular-nums">
                {sessions.length} Stasiun Latihan
              </span>
            </div>
            <ol className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {sessions.map((session, idx) => (
                <li
                  key={session.title}
                  className="flex gap-3 rounded-xl border border-neutral-200 bg-neutral-50/75 p-3.5"
                >
                  <span
                    aria-hidden="true"
                    className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full border-2 border-primary bg-white font-display text-xs font-bold text-primary-dark shadow-xs"
                  >
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-neutral-900">
                      {session.title}
                    </h3>
                    <p className="mt-0.5 text-[13px] leading-relaxed text-neutral-600">
                      {session.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {/* Mobile logistics & admin assistance card (parity with desktop sticky summary) */}
          <section className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-xs lg:hidden">
            <h2 className="font-display text-lg font-bold uppercase tracking-[0.02em] text-neutral-900">
              Info Pendaftaran &amp; Logistik
            </h2>
            <dl className="mt-3.5 flex flex-col gap-2.5 border-y border-neutral-200 py-3.5 text-sm">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-neutral-600">Metode Bayar</dt>
                <dd className="font-semibold text-neutral-900">QRIS (Demo)</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-neutral-600">Cakupan Cabang</dt>
                <dd className="font-semibold text-neutral-900">
                  5 Cabang Surabaya
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-neutral-600">Penjadwalan</dt>
                <dd className="font-semibold text-neutral-900">
                  Fleksibel via Portal
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-neutral-600">Antar-Jemput</dt>
                <dd className="font-semibold text-neutral-900">
                  Tersedia sesuai area
                </dd>
              </div>
            </dl>
            <p className="mt-3 text-sm text-neutral-600">
              Belum yakin?{" "}
              <Link
                href="/#lokasi"
                className={`inline-flex min-h-11 items-center font-semibold text-primary-dark underline underline-offset-4 hover:text-primary ${FOCUS_RING.light}`}
              >
                Tanya admin cabang via WhatsApp
              </Link>
            </p>
          </section>
        </div>

        {/* Desktop sticky enrollment summary card (focused on pricing, logistics & single red CTA — zero bullet duplication) */}
        <aside className="hidden rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm lg:sticky lg:top-24 lg:block">
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-600">
            Ringkasan Pendaftaran
          </p>
          <p className="mt-2 font-display text-4xl font-bold leading-none tracking-[0.01em] tabular-nums text-neutral-900">
            {formatIDR(pkg.priceIdr)}
          </p>
          <p className="mt-1.5 text-[13px] italic text-neutral-600">
            *harga contoh — harga final dikonfirmasi admin via WhatsApp
          </p>

          <dl className="my-5 flex flex-col gap-3 border-y border-neutral-200 py-4 text-sm">
            <div className="flex items-center justify-between gap-2">
              <dt className="text-neutral-600">Metode Bayar</dt>
              <dd className="font-semibold text-neutral-900">QRIS (Demo)</dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-neutral-600">Cakupan Cabang</dt>
              <dd className="font-semibold text-neutral-900">
                5 Cabang Surabaya
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-neutral-600">Penjadwalan</dt>
              <dd className="font-semibold text-neutral-900">
                Fleksibel via Portal
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-neutral-600">Antar-Jemput</dt>
              <dd className="font-semibold text-neutral-900">
                Tersedia sesuai area
              </dd>
            </div>
          </dl>

          <Link
            href={`/catalog/${pkg.id}/payment`}
            className={buttonClasses({
              variant: "accent",
              size: "lg",
              fullWidth: true,
            })}
          >
            Daftar Sekarang
            <ForwardArrowIcon className="h-4 w-4" />
          </Link>

          <p className="mt-3 text-center text-[13px] text-neutral-600">
            Belum yakin?{" "}
            <Link
              href="/#lokasi"
              className={`font-semibold text-primary-dark underline underline-offset-4 hover:text-primary ${FOCUS_RING.light}`}
            >
              Tanya admin cabang
            </Link>
          </p>
        </aside>
      </div>

      {/* Mobile-only sticky bottom CTA bar */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-neutral-200 bg-white px-4 py-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(15,23,42,0.08)] lg:hidden">
        <div className="mx-auto flex max-w-md items-center justify-between gap-3">
          <div className="flex flex-col">
            <span className="text-xs font-medium text-neutral-600">
              Total Harga
            </span>
            <span className="font-display text-2xl font-bold leading-none tabular-nums text-neutral-900">
              {formatIDR(pkg.priceIdr)}
            </span>
            <span className="mt-0.5 text-xs italic text-neutral-600">
              *harga contoh
            </span>
          </div>
          <Link
            href={`/catalog/${pkg.id}/payment`}
            className={buttonClasses({ variant: "accent", size: "md" })}
          >
            Daftar Sekarang
            <ForwardArrowIcon className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
