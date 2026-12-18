import Link from "next/link";
import type { Metadata } from "next";
import {
  getBranchById,
  getBranchesByCluster,
  getClusters,
} from "@/lib/catalog-data";
import { getEffectiveEnrollmentStatus, getSiswaById } from "@/lib/domain";
import type { EnrollmentStatus } from "@/lib/domain";
import { getMySiswaId } from "@/lib/auth/siswa-id";
import { toInternationalDigits } from "@/lib/wa-router";
import { ForwardArrowIcon, WhatsappIcon } from "@/components/landing/icons";
import { PageHeader, StatusBadge } from "@/components/ui";
import { buttonClasses, cardClasses, FOCUS_RING } from "@/lib/ui";

export const metadata: Metadata = {
  title: "Panduan Kursus — Kursus Mengemudi Pulung",
};

interface StepLink {
  href: string;
  label: string;
}

interface Step {
  number: number;
  stationCode: string;
  title: string;
  desc: string;
  links?: readonly StepLink[];
}

const STAGE_TO_STEP_INDEX: Record<EnrollmentStatus, number> = {
  menunggu_bayar: 0,
  menunggu_konfirmasi: 1,
  terkonfirmasi: 2,
  jadwal_dipilih: 3,
  selesai: 5,
};

/** Canonical 5-station journey aligned 1-to-1 with every horizontal stepper:
 *  01 Bayar -> 02 Cek Admin -> 03 Aktif -> 04 Jadwal -> 05 Selesai
 */
const STEPS: readonly Step[] = [
  {
    number: 1,
    stationCode: "Bayar",
    title: "Pilih paket & bayar via QRIS",
    desc: "Bandingkan Paket Manual, Matic, atau Kombinasi di Katalog Paket, lalu daftar dan kirim konfirmasi pembayaran QRIS di cabang pilihanmu.",
    links: [
      { href: "/catalog", label: "Ke Katalog Paket" },
      { href: "/sign-up", label: "Daftar Peserta Baru" },
    ],
  },
  {
    number: 2,
    stationCode: "Cek Admin",
    title: "Verifikasi pembayaran oleh admin",
    desc: "Admin cabang memeriksa konfirmasi pembayaran QRIS di jam operasional Senin–Sabtu (08:00–17:00 WIB).",
    links: [{ href: "/app/invoice", label: "Pantau Status Invoice" }],
  },
  {
    number: 3,
    stationCode: "Aktif",
    title: "Pendaftaran & dokumen resmi aktif",
    desc: "Begitu diverifikasi, status pendaftaran menjadi Aktif serta Invoice PDF dan Kartu Siswa resmi otomatis tersedia untuk diunduh.",
    links: [
      { href: "/app/invoice", label: "Lihat Invoice PDF" },
      { href: "/app/kartu", label: "Lihat Kartu Siswa" },
    ],
  },
  {
    number: 4,
    stationCode: "Jadwal",
    title: "Jadwal Dipilih — atur sesi latihan",
    desc: 'Buka Jadwal Latihan, pilih slot instruktur yang tersedia di cabangmu atau cabang Pulung Surabaya lainnya, lalu klik "Pesan". Batalkan gratis hingga H-1 untuk ganti slot.',
    links: [{ href: "/app/jadwal", label: "Atur Jadwal Latihan" }],
  },
  {
    number: 5,
    stationCode: "Selesai",
    title: "Tunjukkan kartu siswa & selesaikan sesi",
    desc: "Tunjukkan Kartu Siswa PDF saat latihan bersama instruktur. Setelah seluruh pertemuan tuntas, admin menandai pendaftaran ke tahap Selesai.",
    links: [{ href: "/app/kartu", label: "Unduh Kartu Siswa PDF" }],
  },
];

function getStudentProgressContext(): {
  activeStepIdx: number;
  studentClusterId: string | null;
} {
  try {
    const siswaId = getMySiswaId(null);
    const siswa = getSiswaById(siswaId);
    const eff = getEffectiveEnrollmentStatus(siswaId);
    const branch = getBranchById(siswa.branchId);
    return {
      activeStepIdx: STAGE_TO_STEP_INDEX[eff] ?? 0,
      studentClusterId: branch.clusterId,
    };
  } catch {
    return { activeStepIdx: 0, studentClusterId: null };
  }
}

const POLICY_HIGHLIGHTS = [
  {
    icon: "card" as const,
    title: "Yang Perlu Dibawa",
    desc: "Tunjukkan Kartu Siswa PDF (di ponsel atau cetak), KTP/identitas, dan gunakan sepatu tertutup saat latihan di cabang.",
  },
  {
    icon: "calendar" as const,
    title: "Ganti Jadwal Gratis H-1",
    desc: "Batalkan sesi hingga 1 hari sebelumnya lalu pilih slot pengganti langsung di menu Jadwal Latihan.",
  },
  {
    icon: "map" as const,
    title: "Bebas Lintas Cabang",
    desc: "Kuota paket berlaku di seluruh 5 cabang Pulung Surabaya (Koridor MERR & Manyar).",
  },
] as const;

function PolicyIcon({ kind }: { kind: "card" | "calendar" | "map" }) {
  const cls = "h-4 w-4 flex-shrink-0 text-primary-dark";
  if (kind === "card") {
    return (
      <svg className={cls} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
        <rect x={2} y={5} width={20} height={14} rx={2} />
        <circle cx={8} cy={11} r={1.6} />
        <path strokeLinecap="round" d="M13 10h5M13 14h4" />
      </svg>
    );
  }
  if (kind === "calendar") {
    return (
      <svg className={cls} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
        <rect x={3} y={4} width={18} height={18} rx={2} />
        <path strokeLinecap="round" d="M3 9h18M8 2v4M16 2v4" />
      </svg>
    );
  }
  return (
    <svg className={cls} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
    </svg>
  );
}

export default function CaraPakaiPage() {
  const clusters = getClusters();
  const { activeStepIdx, studentClusterId } = getStudentProgressContext();

  const steps = STEPS.map((step) => {
    if ((step.number === 1 || step.number === 2) && activeStepIdx >= 2) {
      return {
        ...step,
        links: undefined,
      };
    }
    return step;
  });

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Panduan Siswa"
        title="Panduan Kursus"
        description="5 tahap pendaftaran — dari Bayar, Cek Admin, Aktif, Jadwal hingga Selesai."
      />

      {/* Continuous vertical transit rail isolated in left gutter so every segment stays uniform */}
      <div className={cardClasses("default", "t-enter p-4 sm:p-6")}>
        <ol className="flex flex-col">
          {steps.map((step, idx) => {
            const isLast = idx === STEPS.length - 1;
            const isDone = idx < activeStepIdx;
            const isCurrent = idx === activeStepIdx;
            const connectorDone = idx < activeStepIdx;

            return (
              <li
                key={step.number}
                aria-current={isCurrent ? "step" : undefined}
                className={`relative flex gap-4 ${isLast ? "" : "pb-5"}`}
              >
                {/* Uniform solid transit rail spanning cleanly from node center to next node */}
                {!isLast ? (
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute -bottom-1 left-[18px] top-11 w-1 rounded-full ${
                      connectorDone ? "bg-primary" : "bg-neutral-300"
                    }`}
                  />
                ) : null}

                <span
                  aria-hidden="true"
                  className={`relative z-10 mt-1 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border-[3px] font-display text-sm font-bold shadow-xs ${
                    isDone
                      ? "border-primary bg-primary text-white"
                      : isCurrent
                        ? "border-primary bg-white text-primary-dark ring-4 ring-primary/15"
                        : "border-neutral-500 bg-white text-neutral-700"
                  }`}
                >
                  {isDone ? (
                    <svg
                      className="h-4 w-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={3}
                      viewBox="0 0 16 16"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M3.5 8.5l3 3 6-6.5"
                      />
                    </svg>
                  ) : (
                    String(step.number)
                  )}
                </span>

                <div
                  className={`min-w-0 flex-1 ${
                    isCurrent
                      ? "rounded-xl border border-primary/35 bg-primary/[0.04] p-4"
                      : "pt-1"
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <h2
                      className={`font-display text-xl font-bold uppercase leading-tight tracking-[0.02em] ${
                        isDone ? "text-neutral-800" : "text-neutral-900"
                      }`}
                    >
                      {step.title}
                    </h2>
                    {isCurrent ? (
                      <StatusBadge tone="primary" dot className="text-xs">
                        Tahap Saat Ini
                      </StatusBadge>
                    ) : isDone ? (
                      <StatusBadge tone="success" dot className="text-xs">
                        Selesai
                      </StatusBadge>
                    ) : null}
                  </div>
                  <p
                    className={`mt-1.5 text-sm leading-relaxed text-pretty ${
                      isDone ? "text-neutral-600" : "text-neutral-700"
                    }`}
                  >
                    {step.desc}
                  </p>
                  {step.links && step.links.length > 0 ? (
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                      {step.links.map((link, linkIdx) =>
                        isCurrent && linkIdx === 0 ? (
                          <Link
                            key={`${step.number}-${link.href}`}
                            href={link.href}
                            className={buttonClasses({
                              variant: "primary",
                              size: "sm",
                            })}
                          >
                            <span>{link.label}</span>
                            <ForwardArrowIcon className="h-3.5 w-3.5" />
                          </Link>
                        ) : (
                          <Link
                            key={`${step.number}-${link.href}`}
                            href={link.href}
                            className={`inline-flex min-h-11 sm:min-h-9 items-center gap-1.5 rounded-md text-[13px] font-bold uppercase tracking-wide text-primary-dark hover:text-primary hover:underline ${FOCUS_RING.light}`}
                          >
                            <span>{link.label}</span>
                            <ForwardArrowIcon className="h-3.5 w-3.5" />
                          </Link>
                        ),
                      )}
                    </div>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Practical driving-school session policies strip */}
      <section aria-label="Ketentuan singkat latihan">
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {POLICY_HIGHLIGHTS.map((policy) => (
            <li
              key={policy.title}
              className={cardClasses("default", "p-4 sm:p-5")}
            >
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10">
                  <PolicyIcon kind={policy.icon} />
                </span>
                <p className="font-display text-sm font-bold uppercase tracking-wider text-primary-dark">
                  {policy.title}
                </p>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-neutral-700">
                {policy.desc}
              </p>
            </li>
          ))}
        </ul>
      </section>

      {/* Surabaya 2-Corridor WhatsApp Help Desk — primary solid CTA on student's home corridor */}
      <section className="rounded-2xl border border-primary/25 bg-primary/[0.04] p-5 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="font-display text-sm font-bold uppercase tracking-wider text-primary-dark">
            Butuh bantuan? Hubungi Admin Koridor Surabaya
          </p>
          <p className="text-xs font-semibold text-neutral-700">
            Operasional Senin–Sabtu · 08:00–17:00 WIB · ★ Cabang utama
          </p>
        </div>
        <ul className="mt-3.5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {clusters.map((cluster, idx) => {
            const clusterBranches = getBranchesByCluster(cluster.id);
            const isCorridorA = idx === 0;
            const isMyCorridor = studentClusterId === cluster.id;
            return (
              <li key={cluster.id}>
                <a
                  href={`https://wa.me/${toInternationalDigits(cluster.whatsapp)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`group flex h-full min-h-16 flex-col justify-between gap-3.5 rounded-xl border bg-white p-4 text-sm shadow-xs transition hover:border-[#075E54] ${
                    isMyCorridor
                      ? "border-primary/60 ring-1 ring-primary/15"
                      : "border-neutral-200"
                  } ${FOCUS_RING.whatsapp}`}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded px-2.5 py-0.5 font-display text-xs font-bold uppercase tracking-wider text-white ${
                          isCorridorA ? "bg-primary" : "bg-accent"
                        }`}
                      >
                        {isCorridorA
                          ? "Koridor A · MERR"
                          : "Koridor B · Manyar"}
                      </span>
                      {isMyCorridor ? (
                        <span className="rounded border border-primary/40 bg-primary/10 px-2 py-0.5 text-xs font-bold text-primary-dark">
                          Koridor Kamu
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-2 font-bold leading-snug text-neutral-900">
                      {cluster.region}
                    </p>
                    <ul className="mt-1.5 flex flex-col gap-1 text-xs text-neutral-700">
                      {clusterBranches.map((b) => (
                        <li key={b.id} className="leading-snug">
                          <strong className="font-semibold text-neutral-900">
                            {b.name}
                            {b.isMain ? " ★" : ""}
                          </strong>{" "}
                          — {b.address}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-neutral-100 pt-3">
                    <span className="font-mono text-xs font-semibold tabular-nums text-neutral-800">
                      {cluster.whatsapp}
                    </span>
                    <span
                      className={`inline-flex min-h-11 sm:min-h-10 items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                        isMyCorridor
                          ? "bg-[#075E54] text-white shadow-xs group-hover:bg-[#064a43]"
                          : "border border-[#075E54] bg-white text-[#075E54] group-hover:bg-[#075E54] group-hover:text-white"
                      }`}
                    >
                      <WhatsappIcon className="h-4 w-4" />
                      <span>Chat WhatsApp</span>
                    </span>
                  </div>
                </a>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
