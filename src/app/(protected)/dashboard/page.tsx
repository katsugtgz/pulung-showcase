import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { getDomainSummary, getSesi, getSiswa } from "@/lib/domain";
import { openVisitorStore } from "@/lib/domain/visitor-store";
import {
  getBranches,
  getBranchesByCluster,
  getClusters,
  getPackages,
} from "@/lib/catalog-data";
import { formatIDR } from "@/lib/format";
import { toInternationalDigits } from "@/lib/wa-router";
import { PortalHeroBand, SurabayaTransitMap } from "@/components/portal";
import { ForwardArrowIcon, WhatsappIcon } from "@/components/landing/icons";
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

function DashboardQuickAccessCard({
  clusters,
}: {
  clusters: ReturnType<typeof getClusters>;
}) {
  return (
    <section
      aria-label="Pintasan tambahan"
      className={cardClasses(
        "default",
        "flex h-full flex-col justify-between gap-4 p-5 sm:p-6",
      )}
    >
      <div>
        <p className="font-display text-xs font-semibold uppercase tracking-[0.14em] text-primary-dark">
          Akses Cepat &amp; Layanan
        </p>
        <h2 className="mt-1 font-display text-2xl font-bold uppercase leading-tight tracking-[0.01em] text-neutral-900">
          Daftar &amp; Kontak Admin
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-neutral-700 text-pretty">
          Mulai pendaftaran peserta baru, ganti peran pratinjau, atau hubungi
          admin koridor Surabaya{" "}
          <span className="whitespace-nowrap">(Senin–Sabtu, 08:00–17:00 WIB)</span>.
        </p>

        {/* Direct actionable Corridor WhatsApp links with >=44px mobile touch ergonomics */}
        <ul className="mt-4 flex flex-col gap-2">
          {clusters.map((cluster, idx) => {
            const isCorridorA = idx === 0;
            return (
              <li key={cluster.id}>
                <a
                  href={`https://wa.me/${toInternationalDigits(cluster.whatsapp)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`group flex min-h-14 items-center justify-between gap-2.5 rounded-xl bg-neutral-50 px-3.5 py-2.5 text-xs transition hover:bg-primary/[0.06] ${FOCUS_RING.whatsapp}`}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className={`inline-flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full font-display text-[11px] font-bold text-white ${
                        isCorridorA ? "bg-primary" : "bg-accent"
                      }`}
                    >
                      {isCorridorA ? "A" : "B"}
                    </span>
                    <span className="min-w-0">
                      <span className="block font-bold text-neutral-900">
                        {isCorridorA
                          ? "Admin Koridor A · MERR"
                          : "Admin Koridor B · Manyar"}
                      </span>
                      <span className="block font-sans font-semibold tabular-nums text-neutral-700">
                        {cluster.whatsapp}
                      </span>
                    </span>
                  </span>
                  <span className="inline-flex min-h-10 flex-shrink-0 items-center gap-1.5 rounded-lg border border-[#075E54] bg-white px-3 py-1.5 text-xs font-bold text-[#075E54] transition group-hover:bg-[#075E54] group-hover:text-white">
                    <WhatsappIcon className="h-3.5 w-3.5" />
                    <span>Chat WA</span>
                  </span>
                </a>
              </li>
            );
          })}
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
              "border-primary bg-white text-primary-dark hover:bg-primary hover:text-white",
          })}
        >
          <span>Daftar Peserta Baru</span>
          <ForwardArrowIcon className="h-4 w-4" />
        </Link>
        <Link
          href="/sign-in"
          className={buttonClasses({
            variant: "outline",
            size: "md",
            fullWidth: true,
            className:
              "border-neutral-500 bg-white text-neutral-900 hover:border-primary hover:bg-primary/5 hover:text-primary-dark",
          })}
        >
          <span>Masuk / Ganti Peran</span>
          <ForwardArrowIcon className="h-4 w-4 text-neutral-700" />
        </Link>
      </div>
    </section>
  );
}

export default async function DashboardPage() {
  await openVisitorStore();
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
        hideDescriptionOnMobile
        eyebrow="Ringkasan Portal"
        title="Portal Terpadu Pulung"
        description="Jelajahi katalog paket, ruang belajar siswa, hingga operasional admin Pulung Surabaya."
        meta={
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/45 bg-[#144B80] px-3 py-1 text-xs font-semibold text-white">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-white" />
            {modeBadge.label}
          </span>
        }
        aside={
          <dl className="grid grid-cols-2 gap-x-5 gap-y-2 text-left sm:gap-x-6 sm:gap-y-3">
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wider text-white sm:text-xs">
                Siswa
              </dt>
              <dd className="mt-0.5 font-display text-xl font-bold leading-none tabular-nums text-white sm:mt-1 sm:text-2xl">
                {summary.totalSiswa}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wider text-white sm:text-xs">
                Instruktur
              </dt>
              <dd className="mt-0.5 font-display text-xl font-bold leading-none tabular-nums text-white sm:mt-1 sm:text-2xl">
                {summary.totalInstruktur}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wider text-white sm:text-xs">
                Cabang
              </dt>
              <dd className="mt-0.5 font-display text-xl font-bold leading-none tabular-nums text-white sm:mt-1 sm:text-2xl">
                {branches.length}
              </dd>
            </div>
            <div>
              <dt className="whitespace-nowrap text-[11px] font-semibold uppercase tracking-wider text-white sm:text-xs">
                Antrean Bayar
              </dt>
              <dd className="mt-0.5 font-display text-xl font-bold leading-none tabular-nums text-white sm:mt-1 sm:text-2xl">
                {summary.pembayaranMenungguKonfirmasi}
              </dd>
            </div>
          </dl>
        }
      />

      {/* Consistent 3-role workspace launcher across desktop & mobile (Portal Siswa first) */}
      <nav aria-label="Modul aplikasi" className="t-enter-delay-1">
        <ul className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-3">
          {workspaces.map((card) => (
            <li key={card.href} className="h-full">
              <Link
                href={card.href}
                className={`${cardClasses(
                  "interactive",
                  "group flex h-full flex-col p-5 sm:p-6",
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
                    className={`inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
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

      {/* Bottom 2-column split: Equalized heights with crisp direct corridor WA contacts */}
      <div className="t-enter-delay-2 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-[1.22fr_0.78fr]">
        <SurabayaTransitMap
          context="network"
          variant="compact"
          headerTitle="Jaringan Cabang Surabaya"
          footerLeft={`${branches.length} cabang aktif · Koridor A: ${corridorCounts[0] ?? 0} siswa · Koridor B: ${corridorCounts[1] ?? 0} siswa`}
          footerRight="★ Cabang Utama = Registrasi & Uji"
        />

        <DashboardQuickAccessCard clusters={clusters} />
      </div>
    </div>
  );
}
