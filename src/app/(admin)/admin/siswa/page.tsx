import Link from "next/link";
import type { Metadata } from "next";
import {
  getPembayaranByStatus,
  getSesiBySiswa,
  getSiswa,
} from "@/lib/domain";
import { getPackageById, getBranchById } from "@/lib/catalog-data";
import { formatDate } from "@/lib/format";
import { PageHeader } from "@/components/ui";
import { buttonClasses, resolveEffectiveEnrollmentStatus } from "@/lib/ui";
import { SiswaDirectory, type SiswaDirectoryRow } from "./siswa-directory";

export const metadata: Metadata = {
  title: "Kelola Siswa — Kursus Mengemudi Pulung",
};

export default function AdminSiswaPage() {
  const siswaList = getSiswa();
  const pendingSiswaIds = new Set(
    getPembayaranByStatus("pending").map((p) => p.siswaId),
  );
  const rows: SiswaDirectoryRow[] = siswaList.map((siswa) => {
    const bookedSesiCount = getSesiBySiswa(siswa.id).filter(
      (s) => s.status === "dipesan",
    ).length;
    return {
      id: siswa.id,
      fullName: siswa.fullName,
      packageName: getPackageById(siswa.packageId).name,
      branchName: getBranchById(siswa.branchId).name,
      enrollmentStatus: resolveEffectiveEnrollmentStatus(
        siswa.enrollmentStatus,
        {
          bookedSesiCount,
          hasPendingPayment: pendingSiswaIds.has(siswa.id),
        },
      ),
      createdAtFormatted: formatDate(siswa.createdAt),
    };
  });

  return (
    <div className="flex flex-col gap-6 lg:gap-8">
      <PageHeader
        eyebrow="Direktori Peserta"
        title="Kelola Siswa"
        description={`Daftar seluruh peserta terdaftar di Kursus Mengemudi Pulung (${siswaList.length} peserta).`}
        action={
          <Link
            href="/admin/ekspor/unduh/siswa"
            prefetch={false}
            download="pulung-siswa.xlsx"
            className={buttonClasses({ variant: "outline", size: "sm" })}
          >
            Ekspor .xlsx
          </Link>
        }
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
