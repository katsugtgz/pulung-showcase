import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { getDomainSummary, getSesi, getSiswa } from "@/lib/domain";
import {
  getBranches,
  getBranchesByCluster,
  getClusters,
  getPackages,
} from "@/lib/catalog-data";
import { formatIDR } from "@/lib/format";
import { PortalHeroBand, SurabayaTransitMap } from "@/components/portal";
import { CheckIcon, ForwardArrowIcon } from "@/components/landing/icons";
import { buttonClasses, cardClasses, FOCUS_RING } from "@/lib/ui";
import { getDashboardModeBadge } from "./mode-badge";

interface WorkspaceCard {
  href: string;
  category: string;
  tag: string;
  title: string;
  desc: string;
  metric: string;
  cta: string;
  primary: boolean;
  icon: "catalog" | "student" | "admin";
}

function WorkspaceIcon({ kind }: { kind: WorkspaceCard["icon"] }) {
  const cls = "h-5 w-5";
  if (kind === "catalog") {
    return (
      <svg className={cls} fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
      </svg>
    );
  }
  if (kind === "student") {
    return (
      <svg className={cls} fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
      </svg>
    );
  }
  return (
    <svg className={cls} fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
    </svg>
  );
}

const PUBLIC_SITE_HIGHLIGHTS = [
  "Operasional Senin–Sabtu, 08:00–17:00\u00A0WIB",
  "Pilih 5 cabang Surabaya & hubungi WhatsApp admin",
  "Ulasan Google Maps terverifikasi · Terdaftar KORLANTAS",
] as const;

export default async function DashboardPage() {
  const clerkEnabled = Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
  );
  let role: string | undefined;
  if (clerkEnabled) {
    const { sessionClaims } = await auth();
    role = sessionClaims?.metadata?.role;
  }
  const modeBadge = getDashboardModeBadge(clerkEnabled, role);
  const summary = getDomainSummary();
  const packages = getPackages();
  const branches = getBranches();
  const clusters = getClusters();
  const availableSlots = getSesi().filter((s) => s.status === "tersedia").length;
  const minPrice = Math.min(...packages.map((p) => p.priceIdr));
  const allSiswa = getSiswa();
  const corridorCounts = clusters.map((c) => {
    const ids = new Set(getBranchesByCluster(c.id).map((b) => b.id));
    return allSiswa.filter((s) => ids.has(s.branchId)).length;
  });

  const workspaces: readonly WorkspaceCard[] = [
    {
      href: "/catalog",
      category: "Program & Tarif",
      tag: "Publik",
      title: "Katalog Paket",
      desc: "Bandingkan paket Manual, Matic & Kombinasi, cek silabus, serta simulasi pembayaran QRIS.",
      metric: `${packages.length} program · mulai ${formatIDR(minPrice)}`,
      cta: "Lihat Paket",
      primary: false,
      icon: "catalog",
    },
    {
      href: "/app",
      category: "Ruang Siswa",
      tag: "Tahap 4/5",
      title: "Portal Siswa",
      desc: "Pantau progres pendaftaran 5 tahap, atur jadwal latihan, dan unduh Kartu Siswa PDF.",
      metric: `Rizki Pratama · ${availableSlots} slot tersedia`,
      cta: "Buka Portal Siswa",
      primary: true,
      icon: "student",
    },
    {
      href: "/admin",
      category: "Operasional",
      tag:
        summary.pembayaranMenungguKonfirmasi > 0
          ? `${summary.pembayaranMenungguKonfirmasi} Verifikasi`
          : "Peran: Admin",
      title: "Panel Admin",
      desc: "Verifikasi pembayaran QRIS, kelola direktori siswa, jadwal instruktur, dan ekspor Excel.",
      metric: `${summary.pembayaranMenungguKonfirmasi} antrean bayar · ${summary.totalSiswa} siswa`,
      cta: "Buka Panel Admin",
      primary: false,
      icon: "admin",
    },
  ];

  return (
    <div className="flex flex-col gap-5 sm:gap-7">
      <PortalHeroBand
        compactMobile
        eyebrow="Ringkasan Portal"
        title="Portal Terpadu Pulung"
        description="Jelajahi katalog paket, ruang belajar siswa, hingga operasional admin Pulung Surabaya."
        meta={
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/45 bg-primary-dark px-3 py-1 text-xs font-semibold text-white">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-white" />
            {modeBadge.label}
          </span>
        }
        aside={
          <dl className="grid grid-cols-2 gap-x-5 gap-y-3 text-left sm:gap-x-6">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-white">
                Siswa
              </dt>
              <dd className="mt-1 font-display text-2xl font-bold leading-none tabular-nums text-white">
                {summary.totalSiswa}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-white">
                Instruktur
              </dt>
              <dd className="mt-1 font-display text-2xl font-bold leading-none tabular-nums text-white">
                {summary.totalInstruktur}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-white">
                Cabang
              </dt>
              <dd className="mt-1 font-display text-2xl font-bold leading-none tabular-nums text-white">
                {branches.length}
              </dd>
            </div>
            <div>
              <dt className="whitespace-nowrap text-xs font-semibold uppercase tracking-wider text-white">
                Antrean Bayar
              </dt>
              <dd className="mt-1 font-display text-2xl font-bold leading-none tabular-nums text-white">
                {summary.pembayaranMenungguKonfirmasi}
              </dd>
            </div>
          </dl>
        }
      />

      {/* Non-sequential 3-role workspace launcher (Portal Siswa first on mobile so primary CTA sits above fold) */}
      <nav aria-label="Modul aplikasi" className="t-enter-delay-1">
        <ul className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-3">
          {workspaces.map((card) => (
            <li
              key={card.href}
              className={`h-full ${
                card.primary ? "order-first md:order-none" : ""
              }`.trim()}
            >
              <Link
                href={card.href}
                className={`${cardClasses(
                  "interactive",
                  `group flex h-full flex-col p-5 sm:p-6 ${
                    card.primary ? "border-primary/55 ring-1 ring-primary/15" : ""
                  }`.trim(),
                )} ${FOCUS_RING.light}`}
              >
                <div className="mb-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className={`flex h-11 w-11 items-center justify-center rounded-xl transition ${
                        card.primary
                          ? "bg-primary text-white shadow-xs group-hover:bg-primary-dark"
                          : card.icon === "admin"
                            ? "bg-neutral-800 text-white shadow-xs group-hover:bg-primary"
                            : "border border-neutral-400 bg-neutral-100 text-neutral-800 group-hover:border-primary group-hover:bg-primary group-hover:text-white"
                      }`}
                    >
                      <WorkspaceIcon kind={card.icon} />
                    </span>
                    <span className="font-display text-xs font-bold uppercase tracking-[0.12em] text-primary-dark">
                      {card.category}
                    </span>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-bold ${
                      card.icon === "admin" &&
                      summary.pembayaranMenungguKonfirmasi > 0
                        ? "border-amber-400 bg-amber-50 text-amber-950"
                        : card.primary
                          ? "border-primary/35 bg-primary/10 text-primary-dark"
                          : "border-neutral-300 bg-neutral-100 text-neutral-800"
                    }`}
                  >
                    {card.icon === "admin" &&
                    summary.pembayaranMenungguKonfirmasi > 0 ? (
                      <svg
                        className="h-3 w-3 flex-shrink-0 text-amber-900"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2.2}
                        viewBox="0 0 16 16"
                        aria-hidden="true"
                      >
                        <circle cx={8} cy={8} r={5.75} />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8 5v3.25l2 1.25" />
                      </svg>
                    ) : null}
                    <span>{card.tag}</span>
                  </span>
                </div>

                <h2 className="font-display text-2xl font-bold uppercase tracking-[0.01em] text-neutral-900 group-hover:text-primary-dark">
                  {card.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-neutral-700 text-pretty">
                  {card.desc}
                </p>

                <div className="mt-auto pt-4">
                  <p className="mb-3 border-t border-neutral-200 pt-3 text-xs font-semibold text-neutral-700 tabular-nums">
                    {card.metric}
                  </p>
                  <span
                    className={`inline-flex min-h-11 w-full items-center justify-between rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                      card.primary
                        ? "bg-primary text-white shadow-xs group-hover:bg-primary-dark"
                        : "border border-neutral-500 bg-white text-neutral-900 group-hover:border-primary group-hover:bg-primary group-hover:text-white"
                    }`}
                  >
                    <span>{card.cta}</span>
                    <ForwardArrowIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none" />
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* Bottom 2-column split: Natural content-hugging rhythm (zero hollow card voids) */}
      <div className="t-enter-delay-2 grid grid-cols-1 items-start gap-6 lg:grid-cols-[1.22fr_0.78fr]">
        <SurabayaTransitMap
          context="network"
          variant="compact"
          headerTitle="Jaringan Cabang Surabaya"
          footerLeft={`${branches.length} cabang aktif · Koridor A: ${corridorCounts[0] ?? 0} siswa · Koridor B: ${corridorCounts[1] ?? 0} siswa`}
          footerRight="★ Cabang Utama = Registrasi & Uji"
        />

        <section
          aria-label="Pintasan tambahan"
          className={cardClasses(
            "default",
            "flex flex-col gap-4 p-6",
          )}
        >
          <div>
            <p className="font-display text-xs font-semibold uppercase tracking-[0.14em] text-primary-dark">
              Akses Cepat Publik
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-bold uppercase leading-tight tracking-[0.01em] text-neutral-900">
              Situs Publik &amp; Pendaftaran
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-neutral-700 text-pretty">
              Buka beranda publik Kursus Mengemudi Pulung atau mulai alur
              pendaftaran peserta baru secara langsung.
            </p>

            <ul className="mt-4 flex flex-col gap-2.5 rounded-xl border border-neutral-200 bg-neutral-50 p-4">
              {PUBLIC_SITE_HIGHLIGHTS.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 text-[13px] font-medium leading-snug text-neutral-800"
                >
                  <CheckIcon className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary-dark" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-2.5 border-t border-neutral-200 pt-4">
            <Link
              href="/sign-up"
              className={buttonClasses({
                variant: "outline",
                size: "md",
                fullWidth: true,
                className:
                  "justify-between! border-primary bg-white text-primary-dark hover:bg-primary hover:text-white",
              })}
            >
              <span>Daftar Peserta Baru</span>
              <ForwardArrowIcon className="h-4 w-4" />
            </Link>
            <Link
              href="/"
              className={buttonClasses({
                variant: "outline",
                size: "md",
                fullWidth: true,
                className:
                  "justify-between! border-neutral-500 bg-white text-neutral-900 hover:border-primary hover:bg-primary/5 hover:text-primary-dark",
              })}
            >
              <span>Buka Situs Publik</span>
              <ForwardArrowIcon className="h-4 w-4 text-neutral-600" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
