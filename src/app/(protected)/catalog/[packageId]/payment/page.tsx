import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  getBranchById,
  getBranchCluster,
  getPackages,
  getPackageById,
} from "@/lib/catalog-data";
import type { Package } from "@/lib/catalog-data";
import {
  getEffectiveEnrollmentStatus,
  getInstrukturById,
  getPembayaranBySiswa,
  getSesiBySiswa,
  getSiswaById,
} from "@/lib/domain";
import { openVisitorStore } from "@/lib/domain/visitor-store";
import { formatDateWithDay } from "@/lib/format";
import { PageHeader, StatusBadge } from "@/components/ui";
import { TransitRouteStepper, type TransitStep } from "@/components/portal";
import { cardClasses, FOCUS_RING, getPaymentStatusUI } from "@/lib/ui";
import { OrderSummaryCard, PaymentStatusPanel } from "./payment-sections";

const DEMO_SISWA_ID = "siswa-001";

const CHECKOUT_STEPS: readonly TransitStep[] = [
  {
    key: "paket",
    label: "Data & Paket",
    fullLabel: "Data & paket dipilih",
    sublabel: "Cabang & silabus",
  },
  {
    key: "bayar",
    label: "Bayar QRIS",
    fullLabel: "Pembayaran via QRIS",
    sublabel: "Menunggu pembayaran",
  },
  {
    key: "aktif",
    label: "Verifikasi Admin",
    fullLabel: "Aktivasi kartu & jadwal",
    sublabel: "Maks. 30 menit",
  },
];

const ENROLLMENT_STEPS: readonly TransitStep[] = [
  { key: "menunggu_bayar", label: "Bayar", fullLabel: "Pembayaran QRIS" },
  { key: "menunggu_konfirmasi", label: "Cek Admin", fullLabel: "Verifikasi Admin" },
  { key: "terkonfirmasi", label: "Aktif", fullLabel: "Pendaftaran Aktif" },
  { key: "jadwal_dipilih", label: "Jadwal", fullLabel: "Jadwal Dipilih" },
  { key: "selesai", label: "Selesai", fullLabel: "Kursus Selesai" },
];

type Params = {
  params: Promise<{ packageId: string }>;
  searchParams?: Promise<{
    daftar?: string;
    cabang?: string;
    nama?: string;
    wa?: string;
  }>;
};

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

const HEADER_COPY_BY_STATUS: Record<
  string,
  { eyebrow: string; title: string; description: string }
> = {
  terverifikasi: {
    eyebrow: "Status Pembayaran",
    title: "Pembayaran Terverifikasi",
    description:
      "Transaksi paket ini sudah dikonfirmasi admin cabang. Kelola jadwal latihan atau unduh dokumen resmi melalui tombol di bawah.",
  },
  pending: {
    eyebrow: "Status Pembayaran",
    title: "Menunggu Verifikasi Admin",
    description:
      "Konfirmasi pembayaran QRIS sudah masuk ke antrean admin cabang dan sedang diproses.",
  },
  default: {
    eyebrow: "Checkout Pendaftaran",
    title: "Pembayaran QRIS",
    description:
      "Tinjau rincian pesanan dan kirim konfirmasi pembayaran QRIS ke antrean verifikasi admin cabang.",
  },
};

interface PaymentQuery {
  daftar?: string;
  cabang?: string;
  nama?: string;
  wa?: string;
}

function resolveBranchOrFallback(cabang: string | undefined, fallbackId: string) {
  if (!cabang) return getBranchById(fallbackId);
  try {
    return getBranchById(cabang);
  } catch {
    return getBranchById(fallbackId);
  }
}

function buildPaymentViewModel(pkg: Package, query: PaymentQuery) {
  const siswa = getSiswaById(DEMO_SISWA_ID);
  const isNewSignup = query.daftar === "1";
  const selectedBranch = resolveBranchOrFallback(query.cabang, siswa.branchId);
  const selectedCluster = getBranchCluster(selectedBranch.id);
  const payments = isNewSignup
    ? []
    : getPembayaranBySiswa(DEMO_SISWA_ID).filter((p) => p.packageId === pkg.id);
  const latestPayment = payments[payments.length - 1];
  const paymentStatus = latestPayment?.status;
  const isUnpaidPreview = !latestPayment;

  const isNewParticipantFlow = isNewSignup || isUnpaidPreview;
  const participantName =
    query.nama?.trim() || (isNewParticipantFlow ? "Budi Santoso" : siswa.fullName);
  const numericCode = (siswa.id.replace(/\D+/g, "") || "001").padStart(3, "0");
  const participantCode = isNewParticipantFlow
    ? undefined
    : `PLG-${siswa.createdAt.slice(0, 4)}-${numericCode}`;
  const participantWhatsapp =
    query.wa?.trim() ||
    (isNewParticipantFlow ? "0812-3456-7890" : undefined);

  const siswaSessions = getSesiBySiswa(DEMO_SISWA_ID);
  const trackedSessionsCount = siswaSessions.filter(
    (s) => s.status === "dipesan" || s.status === "selesai",
  ).length;
  const nextBooked = siswaSessions
    .filter((s) => s.status === "dipesan")
    .sort((a, b) => a.date.localeCompare(b.date))[0];
  const nextInstruktur = nextBooked
    ? getInstrukturById(nextBooked.instrukturId)
    : undefined;
  const nextSessionLabel = nextBooked
    ? `${formatDateWithDay(nextBooked.date)} · ${nextBooked.startTime}–${nextBooked.endTime}\u00A0WIB`
    : undefined;
  const nextSessionInstructor = nextInstruktur?.fullName;

  const statusUi = paymentStatus
    ? getPaymentStatusUI(paymentStatus)
    : { label: "Belum Dibayar", tone: "warning" as const };
  const headerCopy =
    HEADER_COPY_BY_STATUS[paymentStatus ?? "default"] ??
    HEADER_COPY_BY_STATUS.default;
  const effectiveStatus = getEffectiveEnrollmentStatus(DEMO_SISWA_ID);
  const enrollmentStepIdx = Math.max(
    0,
    ENROLLMENT_STEPS.findIndex((s) => s.key === effectiveStatus),
  );
  const checkoutSteps: readonly TransitStep[] =
    paymentStatus === "terverifikasi"
      ? ENROLLMENT_STEPS.map((step) =>
          step.key === "jadwal_dipilih" && trackedSessionsCount > 0
            ? {
                ...step,
                sublabel: `${trackedSessionsCount}/${pkg.sessionCount} sesi`,
              }
            : step,
        )
      : CHECKOUT_STEPS.map((step) => {
          if (step.key === "bayar" && paymentStatus === "pending") {
            return { ...step, sublabel: "Terkirim" };
          }
          if (step.key === "aktif" && paymentStatus === "pending") {
            return { ...step, sublabel: "Sedang dicek" };
          }
          return step;
        });

  return {
    isNewSignup,
    canEditParticipant: isNewParticipantFlow,
    selectedBranch,
    selectedCluster,
    latestPayment,
    paymentStatus,
    participantName,
    participantCode,
    participantWhatsapp,
    effectiveStatus,
    enrollmentStepIdx,
    trackedSessionsCount,
    nextSessionLabel,
    nextSessionInstructor,
    statusUi,
    headerCopy,
    checkoutSteps,
    backHref: isNewSignup
      ? "/sign-up"
      : paymentStatus === "terverifikasi"
        ? "/app"
        : `/catalog/${pkg.id}`,
    backLabel: isNewSignup
      ? "Kembali ke Pendaftaran"
      : paymentStatus === "terverifikasi"
        ? "Kembali ke Portal Siswa"
        : "Kembali ke Detail Paket",
  };
}

export default async function PaymentPage({ params, searchParams }: Params) {
  await openVisitorStore();
  const { packageId } = await params;
  const query = searchParams ? await searchParams : {};
  let pkg: Package;
  try {
    pkg = getPackageById(packageId);
  } catch {
    notFound();
  }

  const vm = buildPaymentViewModel(pkg, query);

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <nav aria-label="Breadcrumb">
        <Link
          href={vm.backHref}
          aria-label={vm.backLabel}
          className={`-ml-2 inline-flex min-h-11 sm:min-h-9 items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-semibold text-primary-dark transition hover:bg-primary/10 hover:text-primary ${FOCUS_RING.light}`}
        >
          ← {vm.backLabel}
        </Link>
      </nav>

      <PageHeader
        eyebrow={vm.headerCopy.eyebrow}
        title={vm.headerCopy.title}
        description={vm.headerCopy.description}
        titleBadge={
          vm.paymentStatus === "terverifikasi" ? undefined : (
            <StatusBadge tone={vm.statusUi.tone} dot>
              {vm.statusUi.label}
            </StatusBadge>
          )
        }
      />

      <section
        aria-label={
          vm.paymentStatus === "terverifikasi"
            ? "Progres 5 tahap kursus"
            : "Tahapan checkout pendaftaran"
        }
        className={cardClasses("default", "t-enter px-5 py-3.5")}
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold uppercase tracking-[0.02em] text-neutral-900">
            {vm.paymentStatus === "terverifikasi"
              ? "Progres Kursus 5 Tahap"
              : "Alur Checkout · 3 Langkah"}
          </h2>
          <span className="rounded-md border border-primary/35 bg-primary/10 px-2.5 py-1 text-xs font-bold tabular-nums text-primary-dark">
            {vm.paymentStatus === "terverifikasi"
              ? `Tahap ${vm.enrollmentStepIdx + 1} dari ${ENROLLMENT_STEPS.length}`
              : vm.paymentStatus === "pending"
                ? "Langkah 3 dari 3"
                : "Langkah 2 dari 3"}
          </span>
        </div>
        <TransitRouteStepper
          steps={vm.checkoutSteps}
          currentIndex={
            vm.paymentStatus === "terverifikasi"
              ? vm.enrollmentStepIdx
              : vm.paymentStatus === "pending"
                ? 2
                : 1
          }
          allCompleted={
            vm.paymentStatus === "terverifikasi" &&
            vm.effectiveStatus === "selesai"
          }
          compact
          ariaLabel="Langkah checkout"
        />
      </section>

      <div className="t-enter-delay-1 grid grid-cols-1 items-stretch gap-5 lg:grid-cols-2">
        <OrderSummaryCard
          pkg={pkg}
          branch={vm.selectedBranch}
          participantName={vm.participantName}
          participantCode={vm.participantCode}
          participantWhatsapp={vm.participantWhatsapp}
          canEditParticipant={vm.canEditParticipant}
          latestPayment={vm.latestPayment}
        />
        <PaymentStatusPanel
          pkg={pkg}
          branch={vm.selectedBranch}
          clusterWhatsapp={vm.selectedCluster.whatsapp}
          paymentStatus={vm.paymentStatus}
          effectiveStatus={vm.effectiveStatus}
          trackedSessionsCount={vm.trackedSessionsCount}
          nextSessionLabel={vm.nextSessionLabel}
          nextSessionInstructor={vm.nextSessionInstructor}
          latestPayment={vm.latestPayment}
        />
      </div>
    </div>
  );
}
