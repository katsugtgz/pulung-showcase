import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import {
  getEffectiveEnrollmentStatus,
  getInstrukturById,
  getPembayaranBySiswa,
  getSesiBySiswa,
  getSiswaById,
} from "@/lib/domain";
import type { Siswa } from "@/lib/domain";
import { openVisitorStore } from "@/lib/domain/visitor-store";
import { getBranchById, getPackageById } from "@/lib/catalog-data";
import { formatDate, formatDateWithDay } from "@/lib/format";
import { invoiceNumber } from "@/lib/pdf/invoice";
import { getMySiswaId } from "@/lib/auth/siswa-id";
import { SegmentedMeter, SessionQuotaLegend } from "@/components/portal";
import { HoverTilt } from "@/components/landing/hover-tilt";
import { ForwardArrowIcon } from "@/components/landing/icons";
import {
  BrandWordmark,
  Callout,
  PageHeader,
  StatusBadge,
} from "@/components/ui";
import { buttonClasses, getEnrollmentStatusUI } from "@/lib/ui";

const clerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

export const metadata: Metadata = {
  title: "Kartu Siswa — Kursus Mengemudi Pulung",
};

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

function isFinderCell(row: number, col: number): boolean | null {
  const checkCorner = (r: number, c: number) => {
    if (r < 0 || r > 6 || c < 0 || c > 6) return null;
    if (r === 0 || r === 6 || c === 0 || c === 6) return true;
    if (r >= 2 && r <= 4 && c >= 2 && c <= 4) return true;
    return false;
  };
  return (
    checkCorner(row, col) ??
    checkCorner(row, col - 14) ??
    checkCorner(row - 14, col)
  );
}

function isSeparatorCell(row: number, col: number): boolean {
  return (
    (row === 7 && (col <= 7 || col >= 13)) ||
    (col === 7 && (row <= 7 || row >= 13)) ||
    (row === 13 && col <= 7) ||
    (col === 13 && row <= 7)
  );
}

/** Deterministic crisp 21×21 Version-1 QR verification matrix with bold finder eyes. */
function CardVerificationStamp({ code }: { code: string }) {
  const seed = [...code].reduce(
    (acc, ch, i) => acc + ch.charCodeAt(0) * (i + 3),
    17,
  );
  const cells: { x: number; y: number; key: string }[] = [];

  for (let row = 0; row < 21; row++) {
    for (let col = 0; col < 21; col++) {
      const finder = isFinderCell(row, col);
      let dark = false;
      if (finder !== null) {
        dark = finder;
      } else if (isSeparatorCell(row, col)) {
        dark = false;
      } else if (row === 6 || col === 6) {
        dark = (row + col) % 2 === 0;
      } else {
        dark = (seed + row * 19 + col * 31 + row * col * 7) % 11 < 5;
      }
      if (dark) {
        cells.push({ x: 8 + col * 4, y: 8 + row * 4, key: `${row}-${col}` });
      }
    }
  }

  return (
    <div className="flex flex-col items-center gap-1.5 rounded-xl border border-neutral-300 bg-white p-2 shadow-2xs">
      <svg
        width={80}
        height={80}
        viewBox="0 0 100 100"
        shapeRendering="crispEdges"
        role="img"
        aria-label={`Kode QR verifikasi kartu ${code}`}
        className="block rounded-md bg-white"
      >
        <rect width="100" height="100" fill="#FFFFFF" />
        {cells.map((c) => (
          <rect
            key={c.key}
            x={c.x}
            y={c.y}
            width={4}
            height={4}
            fill="#0F172A"
          />
        ))}
      </svg>
      <span className="font-mono text-xs font-bold leading-none text-neutral-800">
        {code}
      </span>
    </div>
  );
}

const FULL_MONTHS = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
] as const;

function formatValidUntil(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) return "Aktif 6 Bulan";
  const target = new Date(0);
  target.setFullYear(y, m - 1 + 6, d);
  return `s.d. ${target.getDate()} ${FULL_MONTHS[target.getMonth()]} ${target.getFullYear()}`;
}

interface KartuCardViewModel {
  fullName: string;
  cardNumber: string;
  isBlocked: boolean;
  statusTone: ReturnType<typeof getEnrollmentStatusUI>["tone"];
  statusLongLabel: string;
  transmissionBadge: string;
  packageSummary: string;
  invCode: string | null;
  branchName: string;
  isMainBranch: boolean;
  corridorLabel: string;
  isCorridorB: boolean;
  createdAtFormatted: string;
  validUntilFormatted: string;
}

function StudentIdPhotoSlot({ initials }: { initials: string }) {
  return (
    <div
      aria-hidden="true"
      className="flex h-[78px] w-[62px] flex-shrink-0 flex-col items-center justify-center gap-1 overflow-hidden rounded-lg border-2 border-primary/40 bg-primary/10 shadow-2xs"
    >
      <span className="font-display text-2xl font-bold leading-none tracking-tight text-primary-dark">
        {initials}
      </span>
      <span className="h-0.5 w-7 rounded-full bg-primary/45" />
      <span className="font-display text-[9px] font-bold uppercase tracking-widest text-primary-dark/80">
        Siswa
      </span>
    </div>
  );
}

function KartuPreviewCard({ vm }: { vm: KartuCardViewModel }) {
  const corridorBadgeCls = vm.isCorridorB ? "bg-accent" : "bg-primary";
  const corridorLineCls = vm.isCorridorB ? "bg-accent/55" : "bg-primary/55";
  const corridorTextCls = vm.isCorridorB ? "text-accent-dark" : "text-primary-dark";
  const initials = vm.fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  return (
    <div className="flex flex-col gap-4">
      <HoverTilt maxDegrees={3.5}>
        <section
          aria-labelledby="kartu-preview-heading"
          className="flex flex-col overflow-hidden rounded-2xl border border-neutral-300 bg-white shadow-lg shadow-neutral-900/10"
        >
          <div className="bg-primary px-5 py-3 text-white transit-grid-primary">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <BrandWordmark size="sm" surface="primary" />
                <span className="hidden text-xs font-medium text-white/95 sm:inline">
                  Kursus Mengemudi Pulung · Surabaya
                </span>
              </div>
              <span className="rounded-md border border-white/45 bg-primary-dark px-2.5 py-0.5 font-display text-xs font-bold uppercase tracking-wider text-white">
                Kartu Resmi
              </span>
            </div>
          </div>

          {/* Corridor-accurate divider rule (Blue for Koridor A, Crimson for Koridor B) */}
          <div
            className={`h-1 ${vm.isCorridorB ? "bg-accent" : "bg-primary-dark"}`}
            aria-hidden="true"
          />

          <div className="bg-[radial-gradient(#cbd5e1_0.8px,transparent_0.8px)] [background-size:12px_12px] p-4 sm:px-5 sm:py-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex min-w-0 items-center gap-3.5">
                {/* Phones give the photo's width to the name, status, and QR */}
                <div className="hidden shrink-0 min-[30rem]:block">
                  <StudentIdPhotoSlot initials={initials} />
                </div>
                <div className="min-w-0">
                  <h2
                    id="kartu-preview-heading"
                    className="text-xs font-bold uppercase tracking-widest text-primary-dark"
                  >
                    Peserta Terdaftar · {vm.transmissionBadge}
                  </h2>
                  <p className="mt-1 font-display text-2xl font-bold uppercase leading-none tracking-[0.01em] text-neutral-900 sm:text-3xl">
                    {vm.fullName}
                  </p>
                  <p className="mt-1 font-mono text-xs font-bold text-neutral-700">
                    No. Registrasi: {vm.cardNumber}
                  </p>
                  <div className="mt-2">
                    <StatusBadge
                      tone={vm.isBlocked ? vm.statusTone : "success"}
                      dot
                    >
                      {vm.isBlocked
                        ? vm.statusLongLabel
                        : "Peserta Aktif · Lunas"}
                    </StatusBadge>
                  </div>
                </div>
              </div>
              <CardVerificationStamp code={vm.cardNumber} />
            </div>

            <hr className="my-3 border-neutral-200" />

            {/* Compact 3x2 horizontal metadata matrix matching landscape ISO ID-1 proportions */}
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 sm:grid-cols-3">
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-neutral-600">
                  Paket &amp; Transmisi
                </dt>
                <dd className="mt-0.5 text-[13px] font-bold text-neutral-900">
                  {vm.packageSummary}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-neutral-600">
                  No. Invoice
                </dt>
                <dd className="mt-0.5 font-mono text-sm font-bold text-neutral-900">
                  {vm.invCode ?? "Menunggu"}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-neutral-600">
                  Cabang Terdaftar
                </dt>
                <dd className="mt-0.5 text-[13px] font-bold text-neutral-900">
                  {vm.branchName}
                  {vm.isMainBranch ? " ★" : ""}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-neutral-600">
                  Koridor Layanan
                </dt>
                <dd className="mt-0.5 text-[13px] font-bold text-neutral-900">
                  {vm.corridorLabel}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-neutral-600">
                  Tanggal Daftar
                </dt>
                <dd className="mt-0.5 text-[13px] font-bold text-neutral-900">
                  {vm.createdAtFormatted}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-neutral-600">
                  Masa Berlaku
                </dt>
                <dd className="mt-0.5 text-[13px] font-bold text-neutral-900">
                  {vm.isBlocked ? "Menunggu Aktivasi" : vm.validUntilFormatted}
                </dd>
              </div>
            </dl>
          </div>

          {/* Signature Surabaya transit-corridor strip with (A)/(B) badge + ★ main branch signifier */}
          <div className="flex items-center justify-between gap-3 border-t border-neutral-200 bg-neutral-50 px-5 py-2 text-xs">
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className={`inline-flex h-4 w-4 items-center justify-center rounded-full font-display text-[10px] font-bold leading-none text-white ${corridorBadgeCls}`}
              >
                {vm.isCorridorB ? "B" : "A"}
              </span>
              <span aria-hidden="true" className={`h-0.5 w-6 rounded-full ${corridorLineCls}`} />
              <span className={`font-display text-xs font-bold uppercase tracking-wider ${corridorTextCls}`}>
                {vm.branchName}
                {vm.isMainBranch ? " ★" : ""} · {vm.corridorLabel}
              </span>
            </div>
            <span className="font-display text-xs font-bold uppercase tracking-wider text-neutral-700">
              Surabaya
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 bg-primary-dark px-5 py-2 text-white">
            <p className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Safe Drive Training
            </p>
            <p className="text-xs font-medium text-white">
              Terdaftar KORLANTAS &amp; Dishub · Sejak 2000
            </p>
          </div>
        </section>
      </HoverTilt>

      <section
        aria-label="Ketentuan penggunaan kartu siswa"
        className="rounded-2xl border border-neutral-200 bg-white px-5 py-4 shadow-xs"
      >
        <p className="font-display text-sm font-bold uppercase tracking-wider text-primary-dark">
          Panduan Penggunaan Kartu
        </p>
        <ul className="mt-2 flex flex-col gap-1.5 text-xs leading-relaxed text-neutral-700">
          <li className="flex items-start gap-2">
            <span aria-hidden="true" className="font-bold text-primary-dark">•</span>
            <span>Tunjukkan versi PDF atau layar ponsel beserta KTP/identitas dan kenakan sepatu tertutup saat sesi latihan dimulai.</span>
          </li>
          <li className="flex items-start gap-2">
            <span aria-hidden="true" className="font-bold text-primary-dark">•</span>
            <span>Kartu berlaku di seluruh 5 cabang Pulung Surabaya (<strong className="font-semibold text-neutral-900">★</strong> menandakan cabang utama registrasi &amp; uji).</span>
          </li>
        </ul>
      </section>
    </div>
  );
}

function KartuActionSidebar({
  isBlocked,
  effectiveStatus,
  statusTone,
  statusLongLabel,
  completedCount,
  bookedCount,
  sessionCount,
  nextSessionDetail,
}: {
  isBlocked: boolean;
  effectiveStatus: string;
  statusTone: ReturnType<typeof getEnrollmentStatusUI>["tone"];
  statusLongLabel: string;
  completedCount: number;
  bookedCount: number;
  sessionCount: number;
  nextSessionDetail: {
    date: string;
    time: string;
    instructor: string;
    branch: string;
    address: string;
    mapsLink?: string;
  } | null;
}) {
  const remainingCount = Math.max(0, sessionCount - completedCount - bookedCount);

  return (
    <div className="flex flex-col gap-4">
      {isBlocked ? (
        <Callout tone="warning" title="Kartu belum tersedia">
          <p>
            {effectiveStatus === "menunggu_bayar"
              ? "Selesaikan pembayaran dulu ya — kartu siswa baru bisa diunduh setelah admin mengkonfirmasi pendaftaranmu."
              : "Pembayaranmu sedang dicek admin. Kartu siswa akan tersedia begitu pendaftaranmu terkonfirmasi."}
          </p>
          <p className="mt-2 text-[13px]">
            Sudah bayar tapi belum dikonfirmasi? Hubungi admin lewat WhatsApp.
          </p>
        </Callout>
      ) : (
        <section
          aria-labelledby="unduh-heading"
          className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xs"
        >
          <div className="flex items-center justify-between gap-2 border-b border-neutral-200 bg-neutral-50/70 px-5 py-3">
            <h2
              id="unduh-heading"
              className="font-display text-lg font-bold uppercase tracking-[0.02em] text-neutral-900"
            >
              Dokumen Resmi
            </h2>
            <StatusBadge tone="success" dot>
              Siap diunduh
            </StatusBadge>
          </div>
          <div className="p-5">
            <p className="text-sm leading-relaxed text-neutral-700">
              Unduh kartu resmi dalam format PDF atau tampilkan layar ponsel ini
              saat check-in bersama instruktur di cabang Pulung Surabaya.
            </p>

            <div className="mt-4 flex flex-col gap-2.5">
              <Link
                href="/app/kartu/unduh"
                prefetch={false}
                className={buttonClasses({
                  variant: "primary",
                  size: "md",
                  fullWidth: true,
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
                Unduh Kartu Siswa PDF
              </Link>
              <Link
                href="/app/invoice"
                className={buttonClasses({
                  variant: "outline",
                  size: "md",
                  fullWidth: true,
                  className: "border-neutral-500 text-neutral-900",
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
                    strokeLinejoin="round"
                    d="M7 3h7l5 5v11a2 2 0 01-2 2H7a2 2 0 01-2-2V5a2 2 0 012-2z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M14 3v5h5M9 13h6M9 17h6"
                  />
                </svg>
                <span>Lihat Invoice PDF</span>
              </Link>
            </div>
          </div>
        </section>
      )}

      <section
        aria-labelledby="status-heading"
        className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 bg-neutral-50/70 px-5 py-3">
          <h2
            id="status-heading"
            className="font-display text-lg font-bold uppercase tracking-[0.02em] text-neutral-900"
          >
            Kesiapan Sesi &amp; Kuota
          </h2>
          <StatusBadge tone={statusTone} dot>
            {statusLongLabel}
          </StatusBadge>
        </div>

        <div className="p-5">
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-neutral-700">
                Kuota sesi terpakai
              </span>
              <span className="font-bold tabular-nums text-primary-dark">
                {completedCount + bookedCount} dari {sessionCount} sesi
              </span>
            </div>
            <SegmentedMeter
              ariaLabel={`${completedCount} selesai, ${bookedCount} terjadwal, ${remainingCount} tersisa dari ${sessionCount} sesi`}
              segments={[
                { id: "done", label: "Selesai", value: completedCount, tone: "success" },
                { id: "booked", label: "Terjadwal", value: bookedCount, tone: "primary" },
                { id: "left", label: "Tersisa", value: remainingCount, tone: "neutral" },
              ]}
            />
            <SessionQuotaLegend
              completed={completedCount}
              booked={bookedCount}
              remaining={remainingCount}
              className="mt-2"
            />
          </div>

          {nextSessionDetail ? (
            <div className="mt-4 rounded-xl bg-neutral-100/80 px-3.5 py-3 text-xs">
              <p className="font-semibold uppercase tracking-wider text-neutral-700">
                Sesi Check-In Berikutnya
              </p>
              <p className="mt-1 text-sm font-bold tabular-nums text-neutral-900">
                {nextSessionDetail.date} · {nextSessionDetail.time}
              </p>
              <p className="mt-0.5 font-medium text-neutral-800">
                {nextSessionDetail.instructor} · Cabang {nextSessionDetail.branch}
              </p>
              <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-neutral-700">
                <span>{nextSessionDetail.address}</span>
                {nextSessionDetail.mapsLink ? (
                  <a
                    href={nextSessionDetail.mapsLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-primary-dark underline underline-offset-2 hover:text-primary"
                  >
                    Rute Maps ↗
                  </a>
                ) : null}
              </div>
            </div>
          ) : null}

          <div className="mt-4 border-t border-neutral-200 pt-4">
            <Link
              href="/app/jadwal"
              className={buttonClasses({
                variant: "outline",
                size: "md",
                fullWidth: true,
                className: "border-primary text-primary-dark",
              })}
            >
              <span>Atur Jadwal Latihan</span>
              <ForwardArrowIcon className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function buildPackageSummary(name: string, transmission: string, sessionCount: number): string {
  const displayName = name.includes(" (") ? name.split(" (")[0] : name;
  const transmissionText = TRANSMISSION_LABEL[transmission] ?? transmission;
  if (displayName.toLowerCase().includes(transmissionText.toLowerCase())) {
    return `${displayName} (${sessionCount} Sesi)`;
  }
  return `${displayName} · ${transmissionText}`;
}

function buildNextSessionDetail(siswaId: string) {
  const nextSession = getSesiBySiswa(siswaId)
    .filter((s) => s.status === "dipesan")
    .sort((a, b) => a.date.localeCompare(b.date))[0];
  if (!nextSession) return null;
  const instructor = getInstrukturById(nextSession.instrukturId);
  const branch = getBranchById(nextSession.branchId);
  return {
    date: formatDateWithDay(nextSession.date),
    time: `${nextSession.startTime}–${nextSession.endTime}\u00A0WIB`,
    instructor: instructor.fullName,
    branch: branch.name,
    address: branch.address,
    mapsLink: branch.mapsLink,
  };
}

export default async function KartuSiswaPage() {
  await openVisitorStore();
  const userId = clerkEnabled ? (await auth()).userId : null;
  const siswaId = getMySiswaId(userId);
  let siswa: Siswa;
  try {
    siswa = getSiswaById(siswaId);
  } catch {
    notFound();
  }

  const pkg = getPackageById(siswa.packageId);
  const branch = getBranchById(siswa.branchId);
  const effectiveStatus = getEffectiveEnrollmentStatus(siswaId);
  const verifiedPayment = [...getPembayaranBySiswa(siswaId)]
    .reverse()
    .find((p) => p.status === "terverifikasi");
  const siswaSessions = getSesiBySiswa(siswaId);
  const completedCount = siswaSessions.filter(
    (s) => s.status === "selesai",
  ).length;
  const bookedCount = siswaSessions.filter(
    (s) => s.status === "dipesan",
  ).length;

  const isBlocked = BLOCKED_STATUSES.has(effectiveStatus);
  const statusUi = getEnrollmentStatusUI(effectiveStatus);
  const isCorridorB = branch.clusterId !== "cluster_a_merr_selatan";

  const cardVm: KartuCardViewModel = {
    fullName: siswa.fullName,
    cardNumber: formatCardNumber(siswa.id, siswa.createdAt.slice(0, 4)),
    isBlocked,
    statusTone: statusUi.tone,
    statusLongLabel: statusUi.longLabel,
    transmissionBadge: `SIM A · ${(TRANSMISSION_LABEL[pkg.transmission] ?? pkg.transmission).toUpperCase()}`,
    packageSummary: buildPackageSummary(pkg.name, pkg.transmission, pkg.sessionCount),
    invCode: verifiedPayment ? invoiceNumber(verifiedPayment) : null,
    branchName: branch.name,
    isMainBranch: Boolean(branch.isMain),
    corridorLabel: isCorridorB ? "Koridor B · Manyar" : "Koridor A · MERR",
    isCorridorB,
    createdAtFormatted: formatDate(siswa.createdAt),
    validUntilFormatted: formatValidUntil(siswa.createdAt),
  };

  return (
    <div className="flex flex-col gap-7">
      <PageHeader
        eyebrow="Identitas Resmi Peserta"
        title="Kartu Siswa Digital"
        description="Kartu identitas resmi peserta Kursus Mengemudi Pulung untuk ditunjukkan di ponsel atau PDF saat sesi latihan."
      />

      <div className="t-enter grid grid-cols-1 items-start gap-7 lg:grid-cols-[1.14fr_0.86fr]">
        <KartuPreviewCard vm={cardVm} />
        <KartuActionSidebar
          isBlocked={isBlocked}
          effectiveStatus={effectiveStatus}
          statusTone={statusUi.tone}
          statusLongLabel={statusUi.label}
          completedCount={completedCount}
          bookedCount={bookedCount}
          sessionCount={pkg.sessionCount}
          nextSessionDetail={buildNextSessionDetail(siswaId)}
        />
      </div>
    </div>
  );
}
