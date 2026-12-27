import Link from "next/link";
import type { Metadata } from "next";
import { getEffectiveEnrollmentStatus, getSiswa } from "@/lib/domain";
import type { EnrollmentStatus } from "@/lib/domain";
import { openVisitorStore } from "@/lib/domain/visitor-store";
import { getPackageById, getBranchById } from "@/lib/catalog-data";
import { formatDate } from "@/lib/format";
import { PageHeader } from "@/components/ui";
import { buttonClasses } from "@/lib/ui";
import { SiswaDirectory, type SiswaDirectoryRow } from "./siswa-directory";

export const metadata: Metadata = {
  title: "Kelola Siswa — Kursus Mengemudi Pulung",
};

const PRIORITY_RANK: Record<EnrollmentStatus, number> = {
  menunggu_konfirmasi: 0,
  menunggu_bayar: 1,
  jadwal_dipilih: 2,
  terkonfirmasi: 3,
  selesai: 4,
};

export default async function AdminSiswaPage() {
  await openVisitorStore();
  const siswaList = getSiswa();
  // Surface actionable pending approvals first while preserving chronological tie-breaking
  const rows: SiswaDirectoryRow[] = siswaList
    .map((siswa) => {
      const year = siswa.createdAt.slice(0, 4);
      const digits = siswa.id.replace(/\D+/g, "") || "001";
      return {
        id: siswa.id,
        code: `PLG-${year}-${digits.padStart(3, "0")}`,
        fullName: siswa.fullName,
        packageName: getPackageById(siswa.packageId).name,
        branchName: getBranchById(siswa.branchId).name,
        enrollmentStatus: getEffectiveEnrollmentStatus(siswa.id),
        createdAt: siswa.createdAt,
        createdAtFormatted: formatDate(siswa.createdAt),
      };
    })
    .sort((a, b) => {
      const rankDiff =
        PRIORITY_RANK[a.enrollmentStatus] - PRIORITY_RANK[b.enrollmentStatus];
      if (rankDiff !== 0) return rankDiff;
      if (
        a.enrollmentStatus === "menunggu_konfirmasi" ||
        a.enrollmentStatus === "menunggu_bayar"
      ) {
        return a.createdAt.localeCompare(b.createdAt);
      }
      return b.createdAt.localeCompare(a.createdAt);
    })
    .map(({ createdAt: _createdAt, ...row }) => row);

  const exportLink = (
    <Link
      href="/admin/ekspor/unduh/siswa"
      prefetch={false}
      download="pulung-siswa.xlsx"
      className={buttonClasses({
        variant: "outline",
        size: "md",
        className: "min-h-11 px-3.5 sm:px-5",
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
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
        />
      </svg>
      <span>Ekspor .xlsx</span>
    </Link>
  );

  return (
    <div className="flex flex-col gap-4 sm:gap-6 lg:gap-7">
      {/* Compact single-row mobile header keeps 2–3 student records visible above the 844px fold */}
      <div className="flex items-end justify-between gap-3 border-b border-neutral-200 pb-3 sm:hidden">
        <div className="min-w-0">
          <p className="font-display text-xs font-semibold uppercase tracking-[0.14em] text-primary-dark">
            Direktori · {siswaList.length} Siswa
          </p>
          <h1 className="mt-0.5 font-display text-2xl font-bold uppercase leading-none text-neutral-900">
            Kelola Siswa
          </h1>
        </div>
        <span className="flex-shrink-0 rounded-md border border-primary/30 bg-primary/10 px-2 py-0.5 font-display text-[11px] font-bold uppercase tracking-wider text-primary-dark">
          Mode Pratinjau
        </span>
      </div>

      <PageHeader
        className="hidden sm:flex"
        eyebrow="Direktori Siswa"
        title="Kelola Siswa"
        description={`Daftar seluruh siswa terdaftar di Kursus Mengemudi Pulung (${siswaList.length} siswa).`}
        action={exportLink}
      />

      <section aria-labelledby="siswa-list-heading">
        <h2 id="siswa-list-heading" className="sr-only">
          Daftar siswa
        </h2>
        <SiswaDirectory rows={rows} />
      </section>
    </div>
  );
}
