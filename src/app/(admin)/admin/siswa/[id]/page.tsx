import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  getSiswaById,
  getPembayaranBySiswa,
  getSesiBySiswa,
  nextEnrollmentStatus,
} from "@/lib/domain";
import {
  getPackageById,
  getBranchById,
  getPackages,
  getBranches,
} from "@/lib/catalog-data";
import { formatDate, formatIDR } from "@/lib/format";
import { EmptyState, PageHeader, StatusBadge } from "@/components/ui";
import {
  cardClasses,
  FOCUS_RING,
  formatPaymentMethod,
  getEnrollmentStatusUI,
  getPaymentStatusUI,
  getSesiStatusUI,
  resolveEffectiveEnrollmentStatus,
} from "@/lib/ui";
import { EditSiswaForm } from "../edit-form";
import { AdvanceStatusForm } from "../advance-status-form";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  try {
    const siswa = getSiswaById(id);
    return {
      title: `${siswa.fullName} — Kelola Siswa — Kursus Mengemudi Pulung`,
    };
  } catch {
    return { title: "Siswa tidak ditemukan — Kursus Mengemudi Pulung" };
  }
}

export default async function AdminSiswaDetailPage({ params }: PageProps) {
  const { id } = await params;

  let siswa;
  try {
    siswa = getSiswaById(id);
  } catch {
    notFound();
  }

  const pkg = getPackageById(siswa.packageId);
  const branch = getBranchById(siswa.branchId);
  const pembayaranList = getPembayaranBySiswa(siswa.id);
  const sesiList = getSesiBySiswa(siswa.id);
  const packages = getPackages();
  const branches = getBranches();
  const effectiveStatus = resolveEffectiveEnrollmentStatus(
    siswa.enrollmentStatus,
    {
      bookedSesiCount: sesiList.filter((s) => s.status === "dipesan").length,
      hasPendingPayment: pembayaranList.some((p) => p.status === "pending"),
    },
  );
  const nextStatuses = nextEnrollmentStatus(effectiveStatus);
  const statusUi = getEnrollmentStatusUI(effectiveStatus);

  return (
    <div className="flex flex-col gap-6 lg:gap-8">
      <nav aria-label="Breadcrumb">
        <Link
          href="/admin/siswa"
          className={`-ml-2 inline-flex min-h-11 sm:min-h-9 items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-semibold text-primary-dark transition hover:bg-primary/10 hover:text-primary ${FOCUS_RING.light}`}
        >
          ← Daftar Siswa
        </Link>
      </nav>

      <PageHeader
        eyebrow={`Detail Peserta · ${siswa.id}`}
        title={siswa.fullName}
        description={`${pkg.name} · Cabang ${branch.name} · Terdaftar ${formatDate(siswa.createdAt)}`}
        action={
          <StatusBadge tone={statusUi.tone} dot>
            {statusUi.label}
          </StatusBadge>
        }
      />

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        {/* Left: Status progression + Edit form */}
        <div className="flex flex-col gap-6">
          <section
            aria-labelledby="advance-status-heading"
            className={cardClasses("default", "p-5 sm:p-6")}
          >
            <h2
              id="advance-status-heading"
              className="mb-3 font-display text-lg font-bold uppercase tracking-[0.02em] text-neutral-900"
            >
              Majukan Status Pendaftaran
            </h2>
            <AdvanceStatusForm
              siswaId={siswa.id}
              currentStatus={effectiveStatus}
              nextStatuses={nextStatuses}
            />
          </section>

          <section
            aria-labelledby="edit-heading"
            className={cardClasses("default", "p-5 sm:p-6")}
          >
            <h2
              id="edit-heading"
              className="mb-4 font-display text-lg font-bold uppercase tracking-[0.02em] text-neutral-900"
            >
              Edit Data Siswa
            </h2>
            <EditSiswaForm
              siswa={siswa}
              packages={packages}
              branches={branches}
            />
          </section>
        </div>

        {/* Right: Payments + Scheduled sessions */}
        <div className="flex flex-col gap-6">
          <section aria-labelledby="pembayaran-heading">
            <h2
              id="pembayaran-heading"
              className="mb-3 font-display text-lg font-bold uppercase tracking-[0.02em] text-neutral-900"
            >
              Riwayat Pembayaran
            </h2>
            {pembayaranList.length === 0 ? (
              <EmptyState description="Belum ada riwayat pembayaran." />
            ) : (
              <ul className="flex flex-col gap-3">
                {pembayaranList.map((pembayaran) => {
                  const pembayaranPkg = getPackageById(pembayaran.packageId);
                  const payUi = getPaymentStatusUI(pembayaran.status);
                  return (
                    <li
                      key={pembayaran.id}
                      className={cardClasses(
                        "default",
                        "flex items-start justify-between gap-3 p-4 sm:p-5",
                      )}
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-neutral-900">
                          {pembayaranPkg.name}
                        </p>
                        <p className="mt-0.5 text-[13px] text-neutral-600">
                          {formatPaymentMethod(pembayaran.method)} ·{" "}
                          {formatDate(pembayaran.createdAt)}
                          {pembayaran.verifiedAt
                            ? ` · diverifikasi ${formatDate(pembayaran.verifiedAt)}`
                            : ""}
                        </p>
                      </div>
                      <div className="flex flex-shrink-0 flex-col items-end gap-1.5">
                        <span className="font-display text-xl font-bold leading-none tabular-nums text-neutral-900">
                          {formatIDR(pembayaran.amountIdr)}
                        </span>
                        <StatusBadge tone={payUi.tone} dot>
                          {payUi.label}
                        </StatusBadge>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section aria-labelledby="sesi-heading">
            <h2
              id="sesi-heading"
              className="mb-3 font-display text-lg font-bold uppercase tracking-[0.02em] text-neutral-900"
            >
              Jadwal Sesi
            </h2>
            {sesiList.length === 0 ? (
              <EmptyState description="Belum ada sesi yang terdaftar." />
            ) : (
              <ul className="flex flex-col gap-3">
                {sesiList.map((sesi) => {
                  const sesiUi = getSesiStatusUI(sesi.status);
                  return (
                    <li
                      key={sesi.id}
                      className={cardClasses(
                        "default",
                        "flex items-center justify-between gap-3 p-4 sm:p-5",
                      )}
                    >
                      <div>
                        <p className="text-sm font-bold text-neutral-900">
                          {formatDate(sesi.date)}
                        </p>
                        <p className="mt-0.5 text-[13px] tabular-nums text-neutral-600">
                          {sesi.startTime}–{sesi.endTime} WIB
                        </p>
                      </div>
                      <StatusBadge tone={sesiUi.tone} dot>
                        {sesiUi.label}
                      </StatusBadge>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
