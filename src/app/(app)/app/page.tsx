import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import {
  getEffectiveEnrollmentStatus,
  getPembayaranBySiswa,
  getSesiBySiswa,
  getSiswaById,
} from "@/lib/domain";
import type { EnrollmentStatus, Siswa } from "@/lib/domain";
import { openVisitorStore } from "@/lib/domain/visitor-store";
import {
  getBranchById,
  getPackageById,
} from "@/lib/catalog-data";
import { getMySiswaId } from "@/lib/auth/siswa-id";
import {
  PortalHeroBand,
  TransitRouteStepper,
  type TransitStep,
} from "@/components/portal";
import { ForwardArrowIcon } from "@/components/landing/icons";
import {
  buttonClasses,
  cardClasses,
  FOCUS_RING,
  getEnrollmentStatusUI,
} from "@/lib/ui";
import {
  StudentPaymentSection,
  StudentQuickActions,
  StudentScheduleSection,
} from "./student-sections";

const clerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

export const metadata: Metadata = {
  title: "Dasbor Siswa — Kursus Mengemudi Pulung",
};

const ENROLLMENT_STEPS: readonly (TransitStep & { key: EnrollmentStatus })[] = [
  {
    key: "menunggu_bayar",
    label: "Bayar",
    fullLabel: "Menunggu Pembayaran",
    sublabel: "QRIS / Transfer",
  },
  {
    key: "menunggu_konfirmasi",
    label: "Cek Admin",
    fullLabel: "Cek Pembayaran",
    sublabel: "Verifikasi",
  },
  {
    key: "terkonfirmasi",
    label: "Aktif",
    fullLabel: "Pendaftaran Aktif",
    sublabel: "Kartu aktif",
  },
  {
    key: "jadwal_dipilih",
    label: "Jadwal",
    fullLabel: "Jadwal Dipilih",
    sublabel: "Sesi latihan",
  },
  {
    key: "selesai",
    label: "Selesai",
    fullLabel: "Kursus Selesai",
    sublabel: "Lulus kursus",
  },
];

function loadSiswaOrNotFound(siswaId: string): Siswa {
  try {
    return getSiswaById(siswaId);
  } catch (err) {
    if (err instanceof TypeError && /^Unknown siswa id:/.test(err.message)) {
      notFound();
    }
    throw err;
  }
}

function HeroStageSegments({ currentStepIdx }: { currentStepIdx: number }) {
  return (
    <span className="flex items-center gap-1.5" aria-hidden="true">
      {ENROLLMENT_STEPS.map((st, idx) => (
        <span
          key={st.key}
          className={`h-2 rounded-full ${
            idx < currentStepIdx
              ? "w-4 bg-white/85"
              : idx === currentStepIdx
                ? "w-6 bg-white ring-2 ring-white/45"
                : "w-3.5 border-2 border-white bg-primary-dark"
          }`}
        />
      ))}
    </span>
  );
}

function StudentEnrollmentStepperCard({
  effectiveStatus,
  currentStepIdx,
  packageId,
  showPaymentLink,
  paymentLinkLabel,
}: {
  effectiveStatus: EnrollmentStatus;
  currentStepIdx: number;
  packageId: string;
  showPaymentLink: boolean;
  paymentLinkLabel: string;
}) {
  return (
    <section
      aria-labelledby="status-heading"
      className={cardClasses("default", "t-enter-delay-1 overflow-hidden")}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 bg-neutral-50/70 px-5 py-3">
        <div>
          <h2
            id="status-heading"
            className="font-display text-lg font-bold uppercase tracking-[0.02em] text-neutral-900"
          >
            Progres 5 Tahap Kursus
          </h2>
        </div>
        <span className="rounded-md border border-primary/35 bg-primary/10 px-2.5 py-1 text-xs font-bold tabular-nums text-primary-dark">
          Tahap {currentStepIdx + 1} dari {ENROLLMENT_STEPS.length}
        </span>
      </div>

      <div className="p-5 sm:p-6">
        <TransitRouteStepper
          steps={ENROLLMENT_STEPS}
          currentIndex={currentStepIdx}
          ariaLabel="Tahapan pendaftaran"
          allCompleted={effectiveStatus === "selesai"}
        />

        {showPaymentLink ? (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-200 pt-4">
            <p className="text-sm text-neutral-700">
              Selesaikan pembayaran QRIS untuk mengaktifkan akses jadwal latihan.
            </p>
            <Link
              href={`/catalog/${packageId}/payment`}
              className={buttonClasses({ variant: "primary", size: "md" })}
            >
              <span>{paymentLinkLabel}</span>
              <ForwardArrowIcon className="h-4 w-4" />
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  );
}

export default async function SiswaDashboardPage() {
  await openVisitorStore();
  const userId = clerkEnabled ? (await auth()).userId : null;
  const siswaId = getMySiswaId(userId);
  const siswa = loadSiswaOrNotFound(siswaId);

  const pkg = getPackageById(siswa.packageId);
  const branch = getBranchById(siswa.branchId);
  const corridorLabel =
    branch.clusterId === "cluster_a_merr_selatan"
      ? "Koridor A · MERR"
      : "Koridor B · Manyar";
  const studentCode = `PLG-${siswa.createdAt.slice(0, 4)}-${(siswa.id.replace(/\D+/g, "") || "001").padStart(3, "0")}`;
  const trackedSessions = getSesiBySiswa(siswaId).filter(
    (s) => s.status === "dipesan" || s.status === "selesai",
  );
  const payments = getPembayaranBySiswa(siswaId);
  const latestPayment = payments[payments.length - 1];
  const effectiveStatus = getEffectiveEnrollmentStatus(siswaId);
  const statusUi = getEnrollmentStatusUI(effectiveStatus);
  const showPaymentLink =
    !latestPayment || latestPayment.status === "ditolak";
  const paymentLinkLabel =
    latestPayment?.status === "ditolak" ? "Coba Lagi Bayar" : "Bayar Sekarang";
  const completedSessionsCount = trackedSessions.filter(
    (s) => s.status === "selesai",
  ).length;
  const bookedSessionsCount = trackedSessions.filter(
    (s) => s.status === "dipesan",
  ).length;
  const remainingSessionsCount = Math.max(
    0,
    pkg.sessionCount - trackedSessions.length,
  );
  const currentStepIdx = Math.max(
    0,
    ENROLLMENT_STEPS.findIndex((s) => s.key === effectiveStatus),
  );
  const currentStageNumber = currentStepIdx + 1;
  const prioritizeScheduleFirst = trackedSessions.length > 0 && !showPaymentLink;

  const stepperSection = (
    <StudentEnrollmentStepperCard
      effectiveStatus={effectiveStatus}
      currentStepIdx={currentStepIdx}
      packageId={siswa.packageId}
      showPaymentLink={showPaymentLink}
      paymentLinkLabel={paymentLinkLabel}
    />
  );

  const scheduleAndPaymentGrid = (
    <div className="t-enter-delay-1 grid grid-cols-1 items-stretch gap-3.5 sm:gap-6 lg:grid-cols-2 lg:gap-7">
      <StudentScheduleSection trackedSessions={trackedSessions} pkg={pkg} />

      {latestPayment ? (
        <StudentPaymentSection
          latestPayment={latestPayment}
          pkg={pkg}
          packageId={siswa.packageId}
        />
      ) : null}
    </div>
  );

  return (
    <div className="flex flex-col gap-3.5 sm:gap-7">
      <PortalHeroBand
        compactMobile
        hideAsideOnMobile
        eyebrow={
          <span className="inline-flex flex-wrap items-center gap-1.5">
            <span>{corridorLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tracking-normal">{studentCode}</span>
          </span>
        }
        eyebrowRight={
          !clerkEnabled ? (
            <span className="flex-shrink-0 rounded border border-white/50 bg-[#144B80] px-1.5 py-0.5 font-display text-[10px] font-bold uppercase tracking-wider text-white sm:hidden">
              Pratinjau
            </span>
          ) : undefined
        }
        title={`Halo, ${siswa.fullName.split(" ")[0]}!`}
        description={`${pkg.name} · Cabang ${branch.name}`}
        meta={
          <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:items-center">
            <div className="flex items-center justify-between gap-2 text-xs font-semibold text-white sm:hidden">
              <span className="whitespace-nowrap">
                Tahap {currentStageNumber}/{ENROLLMENT_STEPS.length} ·{" "}
                {statusUi.label}
              </span>
              <HeroStageSegments currentStepIdx={currentStepIdx} />
            </div>
            <Link
              href="/app/jadwal"
              className={`inline-flex min-h-11 sm:min-h-10 w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-bold text-primary-dark shadow-xs transition hover:bg-neutral-100 ${FOCUS_RING.primary}`}
            >
              <span>Atur Jadwal Latihan</span>
              <ForwardArrowIcon className="h-4 w-4" />
            </Link>
          </div>
        }
        aside={
          <div className="flex flex-col gap-1.5 text-left text-white">
            <p className="font-display text-xs font-semibold uppercase tracking-[0.12em] text-white">
              Kartu Siswa Aktif
            </p>
            <p className="font-sans text-lg font-extrabold leading-tight tabular-nums text-white">
              {completedSessionsCount} Selesai · {bookedSessionsCount} Terjadwal
            </p>
            <div className="flex items-center justify-between gap-5 pt-0.5 text-xs font-medium text-white">
              <span className="tabular-nums">
                {remainingSessionsCount} sesi tersisa
              </span>
              <Link
                href="/app/kartu"
                className={`inline-flex items-center gap-1 rounded font-bold text-white underline underline-offset-4 hover:text-white/90 ${FOCUS_RING.primary}`}
              >
                <span>Buka Kartu</span>
                <ForwardArrowIcon className="h-3 w-3" />
              </Link>
            </div>
          </div>
        }
      />

      {prioritizeScheduleFirst ? (
        <>
          {scheduleAndPaymentGrid}
          {stepperSection}
        </>
      ) : (
        <>
          {stepperSection}
          {scheduleAndPaymentGrid}
        </>
      )}

      <StudentQuickActions />
    </div>
  );
}
