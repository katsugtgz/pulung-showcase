import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import {
  getPembayaranBySiswa,
  getSesiBySiswa,
  getSiswaById,
} from "@/lib/domain";
import type { Siswa } from "@/lib/domain";
import {
  getBranchById,
  getBranchCluster,
  getPackageById,
} from "@/lib/catalog-data";
import { formatDate } from "@/lib/format";
import { getMySiswaId } from "@/lib/auth/siswa-id";
import {
  BrandWordmark,
  Callout,
  PageHeader,
  StatusBadge,
} from "@/components/ui";
import {
  buttonClasses,
  getEnrollmentStatusUI,
  resolveEffectiveEnrollmentStatus,
} from "@/lib/ui";

const clerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

export const metadata: Metadata = {
  title: "Kartu Siswa — Kursus Mengemudi Pulung",
};

const ENROLLMENT_STAGE_ORDER = [
  "menunggu_bayar",
  "menunggu_konfirmasi",
  "terkonfirmasi",
  "jadwal_dipilih",
  "selesai",
] as const;

const BLOCKED_STATUSES = new Set(["menunggu_bayar", "menunggu_konfirmasi"]);

const TRANSMISSION_LABEL: Record<string, string> = {
  manual: "Manual",
  matic: "Matic",
  mixed: "Manual + Matic",
};

function formatCardNumber(siswaId: string, year: string): string {
  const digits = siswaId.replace(/\D+/g, "") || "001";
  return `PLG-${year}-${digits.padStart(3, "0")}`;
}

export default async function KartuSiswaPage() {
  let userId: string | null = null;
  if (clerkEnabled) {
    const clerkAuth = await auth();
    userId = clerkAuth.userId;
  }
  const siswaId = getMySiswaId(userId);
  let siswa: Siswa;
  try {
    siswa = getSiswaById(siswaId);
  } catch {
    notFound();
  }
  const pkg = getPackageById(siswa.packageId);
  const branch = getBranchById(siswa.branchId);
  const cluster = getBranchCluster(siswa.branchId);
  const bookedCount = getSesiBySiswa(siswaId).filter(
    (s) => s.status === "dipesan",
  ).length;
  const hasPendingPayment = getPembayaranBySiswa(siswaId).some(
    (p) => p.status === "pending",
  );
  const effectiveStatus = resolveEffectiveEnrollmentStatus(
    siswa.enrollmentStatus,
    { bookedSesiCount: bookedCount, hasPendingPayment },
  );

  const isBlocked = BLOCKED_STATUSES.has(effectiveStatus);
  const enrollmentYear = siswa.createdAt.slice(0, 4);
  const cardNumber = formatCardNumber(siswa.id, enrollmentYear);
  const statusUi = getEnrollmentStatusUI(effectiveStatus);
  const stageIndex = Math.max(
    0,
    ENROLLMENT_STAGE_ORDER.indexOf(effectiveStatus),
  );
  const clusterRegion = cluster.region.includes("(")
    ? cluster.region.split("(")[0].trim()
    : cluster.region;
  const packageDisplayName = pkg.name.includes(" (")
    ? pkg.name.split(" (")[0]
    : pkg.name;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Identitas Resmi Peserta"
        title="Unduh Kartu Siswa"
        description="Kartu identitas resmi peserta Kursus Mengemudi Pulung untuk ditunjukkan saat sesi latihan."
      />

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        {/* Realistic branded ID card preview */}
        <section
          aria-labelledby="kartu-preview-heading"
          className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-lg shadow-neutral-900/10"
        >
          {/* Blue header band with canonical ADR-004 wordmark */}
          <div className="bg-primary px-5 py-4 text-white">
            <div className="flex items-center justify-between gap-2">
              <BrandWordmark size="sm" surface="primary" />
              <span className="rounded-md border border-white/35 bg-primary-dark px-2.5 py-1 font-mono text-xs font-semibold text-white">
                {cardNumber}
              </span>
            </div>
            <p className="mt-2.5 text-[13px] font-medium text-white">
              Kursus Mengemudi Pulung · Surabaya
            </p>
          </div>

          {/* Red accent stripe */}
          <div className="h-1.5 bg-accent" aria-hidden="true" />

          {/* Card body */}
          <div className="p-6">
            <h2
              id="kartu-preview-heading"
              className="text-xs font-semibold uppercase tracking-widest text-primary-dark"
            >
              Kartu Siswa Resmi
            </h2>
            <p className="mt-1 font-display text-3xl font-bold uppercase leading-none tracking-[0.01em] text-neutral-900">
              {siswa.fullName}
            </p>

            <hr className="my-4 border-neutral-200" />

            <dl className="grid grid-cols-2 gap-x-5 gap-y-4">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-neutral-600">
                  Tanggal Daftar
                </dt>
                <dd className="mt-0.5 text-sm font-bold text-neutral-900">
                  {formatDate(siswa.createdAt)}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-neutral-600">
                  Status Kartu
                </dt>
                <dd className="mt-0.5 text-sm font-bold text-neutral-900">
                  {statusUi.label}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-neutral-600">
                  Paket Kursus
                </dt>
                <dd className="mt-0.5 text-sm font-bold text-neutral-900">
                  {packageDisplayName}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-neutral-600">
                  Transmisi
                </dt>
                <dd className="mt-0.5 text-sm font-bold text-neutral-900">
                  {TRANSMISSION_LABEL[pkg.transmission] ?? pkg.transmission}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-neutral-600">
                  Cabang
                </dt>
                <dd className="mt-0.5 text-sm font-bold text-neutral-900">
                  {branch.name}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-neutral-600">
                  Wilayah
                </dt>
                <dd className="mt-0.5 text-sm font-bold text-neutral-900">
                  {clusterRegion}
                </dd>
              </div>
            </dl>
          </div>

          {/* Footer motto strip */}
          <div className="flex items-center justify-between gap-2 bg-primary-dark px-5 py-3 text-white">
            <p className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Safe Drive Training
            </p>
            <p className="text-xs text-white/95">Sejak 2000</p>
          </div>
        </section>

        {/* Status & Download sidebar */}
        <div className="flex flex-col gap-5">
          <section
            aria-labelledby="status-heading"
            className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-xs"
          >
            <h2
              id="status-heading"
              className="text-xs font-semibold uppercase tracking-wider text-neutral-600"
            >
              Status Pendaftaran
            </h2>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <p className="text-base font-bold text-neutral-900">
                {statusUi.longLabel}
              </p>
              <StatusBadge tone={statusUi.tone} dot>
                Tahap {stageIndex + 1} dari {ENROLLMENT_STAGE_ORDER.length}
              </StatusBadge>
            </div>
            <p className="mt-2 text-[13px] text-neutral-600">
              Terdaftar {formatDate(siswa.createdAt)} · No. {cardNumber}
            </p>
          </section>

          {isBlocked ? (
            <Callout tone="warning" title="Kartu belum tersedia">
              <p>
                {effectiveStatus === "menunggu_bayar"
                  ? "Selesaikan pembayaran dulu ya — kartu siswa baru bisa diunduh setelah admin mengkonfirmasi pendaftaranmu."
                  : "Pembayaranmu sedang dicek admin. Kartu siswa akan tersedia begitu pendaftaranmu terkonfirmasi."}
              </p>
              <p className="mt-2 text-[13px]">
                Sudah bayar tapi belum dikonfirmasi? Hubungi admin lewat
                WhatsApp.
              </p>
            </Callout>
          ) : (
            <section
              aria-labelledby="unduh-heading"
              className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-xs"
            >
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-600">
                Dokumen Kartu
              </p>
              <h2
                id="unduh-heading"
                className="mt-1 font-display text-xl font-bold uppercase tracking-[0.01em] text-neutral-900"
              >
                Siap Diunduh (PDF)
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-neutral-600">
                Tunjukkan kartu siswa ini kepada instruktur saat sesi latihan
                dimulai.
              </p>
              <Link
                href="/app/kartu/unduh"
                prefetch={false}
                className={buttonClasses({
                  variant: "accent",
                  size: "lg",
                  fullWidth: true,
                  className: "mt-4",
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
                Unduh Kartu Siswa (PDF)
              </Link>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
