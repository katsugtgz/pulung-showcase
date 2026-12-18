import type { ReactNode } from "react";
import Link from "next/link";
import { AuthProvider } from "@/components/auth-provider";
import { SurabayaTransitMap } from "@/components/portal";
import { CheckIcon } from "@/components/landing/icons";
import { BrandWordmark } from "./brand-wordmark";
import { SkipLink } from "./primitives";
import { cardClasses, FOCUS_RING } from "@/lib/ui";

export function DemoAuthCardFrame({
  eyebrow,
  title,
  description,
  children,
  footer,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <div
      className={cardClasses(
        "elevated",
        "flex w-full flex-col overflow-hidden shadow-lg shadow-neutral-900/8",
      )}
    >
      <div className="flex items-center justify-between gap-3 border-b border-neutral-200 bg-neutral-50/80 px-5 py-3 sm:px-7">
        <p className="inline-flex items-center gap-1.5 font-display text-xs font-semibold uppercase tracking-[0.14em] text-primary-dark">
          <span
            aria-hidden="true"
            className="h-2 w-2 rounded-full bg-primary"
          />
          {eyebrow}
        </p>
        <span className="whitespace-nowrap rounded-md border border-primary/25 bg-primary/10 px-2.5 py-1 font-display text-xs font-bold uppercase tracking-wider text-primary-dark lg:hidden">
          Mode Pratinjau
        </span>
      </div>

      <div className="flex flex-col p-5 sm:p-7">
        <h1 className="font-display text-3xl font-bold uppercase leading-[1.06] tracking-[0.01em] text-neutral-900">
          {title}
        </h1>

        <p className="mt-2 text-sm leading-relaxed text-neutral-700">
          {description}
        </p>

        {children}

        <div className="mt-5 border-t border-neutral-200 pt-4">{footer}</div>
      </div>
    </div>
  );
}

export interface AuthShellProps {
  children: ReactNode;
  mode: "sign-in" | "sign-up";
  activeBranchId?: string;
  onSelectBranch?: (branchId: string) => void;
  alternateHref: string;
  alternatePrompt: string;
  alternateLabel: string;
}

const AUTH_SHOWCASE_COPY = {
  "sign-in": {
    eyebrow: "Portal Terpadu Pulung",
    headline: "Lanjut latihan nyetir lebih terarah.",
    description:
      "Pantau tahapan pendaftaran, pilih slot jadwal instruktur di 5 cabang Surabaya, dan unduh Kartu Siswa serta Invoice PDF dari satu pintu.",
    mapFooterLeft: "Koridor A (MERR) & Koridor B (Manyar)",
    mapFooterRight: "★ Cabang Utama = Registrasi & Uji",
    highlights: [
      "Terdaftar KORLANTAS POLRI & Dishub Surabaya",
      "5 cabang aktif di 2 koridor utama Surabaya",
      "Jadwal fleksibel & armada Full AC",
    ],
  },
  "sign-up": {
    eyebrow: "Pendaftaran Peserta Baru",
    headline: "Mulai belajar nyetir di Surabaya.",
    description:
      "Pilih cabang terdekat dan paket Manual, Matic, atau Kombinasi untuk langsung melanjutkan ke pembayaran QRIS.",
    mapFooterLeft: "Klik cabang di peta atau pilih di formulir",
    mapFooterRight: "★ Cabang Utama = Registrasi & Uji",
    highlights: [
      "Pilihan paket Manual, Matic & Kombinasi",
      "Instruktur sabar & berpengalaman 25+ tahun",
      "Kartu Siswa & Invoice PDF aktif setelah verifikasi admin",
    ],
  },
} as const;

/**
 * Split architectural AuthShell for /sign-in and /sign-up.
 * Uses top-aligned natural column rhythm (items-start) so neither card stretches
 * hollow whitespace, while syncing the Surabaya transit map directly with the
 * active route or chosen registration branch.
 */
export function AuthShell({
  children,
  mode,
  activeBranchId,
  onSelectBranch,
  alternateHref,
  alternatePrompt,
  alternateLabel,
}: AuthShellProps) {
  const copy = AUTH_SHOWCASE_COPY[mode];
  const resolvedBranchId =
    activeBranchId ?? (mode === "sign-up" ? "gunung-anyar" : undefined);

  return (
    <AuthProvider>
      <div className="flex min-h-dvh flex-col bg-neutral-100/75">
        <SkipLink href="#main-content" />

        <header className="sticky top-0 z-30 border-b border-primary-dark bg-primary text-white shadow-xs">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
            <BrandWordmark
              href="/"
              size="sm"
              surface="primary"
              contextLabel={mode === "sign-in" ? "Masuk" : "Daftar"}
            />
            <div className="flex items-center gap-2.5">
              <span className="hidden min-h-10 items-center gap-2 rounded-lg bg-[#144B80] px-3.5 py-2 text-xs font-semibold text-white lg:inline-flex">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-emerald-300" />
                <span>Mode Pratinjau</span>
              </span>
              <Link
                href="/"
                className={`inline-flex min-h-11 sm:min-h-10 items-center gap-2 whitespace-nowrap rounded-lg border border-white bg-primary-dark/45 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-primary-dark ${FOCUS_RING.primary}`}
              >
                <svg
                  className="h-3.5 w-3.5 flex-shrink-0"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <circle cx={12} cy={12} r={9} />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3.6 9h16.8M3.6 15h16.8M12 3a14.5 14.5 0 010 18M12 3a14.5 14.5 0 000 18"
                  />
                </svg>
                <span>Situs Publik</span>
              </Link>
            </div>
          </div>
        </header>

        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-4 py-4 outline-none sm:px-6 lg:px-8 lg:py-7"
        >
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1.06fr_0.94fr] lg:items-stretch lg:gap-8">
            {/* Desktop Left Column: Pulung Blue Transit-Map Showcase (bottom-locked with right card) */}
            <aside
              aria-label="Informasi jaringan cabang Pulung"
              className="t-enter relative hidden h-full flex-col gap-4 overflow-hidden rounded-2xl border border-primary-dark bg-primary p-5 text-white shadow-sm transit-grid-primary lg:flex xl:p-6"
            >
              <div>
                <p className="inline-flex items-center gap-2.5 font-display text-xs font-semibold uppercase tracking-[0.16em] text-white">
                  <span
                    aria-hidden="true"
                    className="inline-block h-0.5 w-4 rounded-full bg-white"
                  />
                  <span>{copy.eyebrow}</span>
                  <span aria-hidden="true" className="text-white/75">
                    ·
                  </span>
                  <span>Sejak 2000</span>
                </p>

                <h2 className="mt-2 font-display text-4xl font-bold uppercase leading-[1.02] tracking-[0.01em] text-balance text-white">
                  {copy.headline}
                </h2>

                <p className="mt-2 max-w-lg text-sm leading-relaxed text-white text-pretty xl:text-[15px]">
                  {copy.description}
                </p>
              </div>

              <div>
                <SurabayaTransitMap
                  context={mode}
                  activeBranchId={resolvedBranchId}
                  onSelectBranch={onSelectBranch}
                  variant="compact"
                  footerLeft={copy.mapFooterLeft}
                  footerRight={copy.mapFooterRight}
                />
              </div>

              <ul className="mt-auto flex flex-col gap-1.5 border-t border-white/25 pt-3.5">
                {copy.highlights.map((item) => (
                  <li
                    key={item}
                    className="inline-flex items-center gap-2.5 text-sm font-medium text-white"
                  >
                    <CheckIcon className="h-4 w-4 flex-shrink-0 text-white" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </aside>

            {/* Right Column: Unified card frame stretched to exact desktop bottom baseline */}
            <div className="t-enter-delay-1 flex flex-col">
              <div className="mx-auto flex h-full w-full max-w-md flex-col gap-3 lg:max-w-none">
                <div className="flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-lg shadow-neutral-900/8 [&>div:first-child]:flex-1 [&>div:first-child]:rounded-none [&>div:first-child]:border-0 [&>div:first-child]:shadow-none">
                  {children}

                  <div className="border-t border-neutral-200 bg-neutral-50/90 px-5 py-2.5 text-center sm:px-7">
                    <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm text-neutral-700">
                      <span>{alternatePrompt}</span>
                      <Link
                        href={alternateHref}
                        className={`inline-flex min-h-11 items-center rounded-lg border border-primary/75 bg-white px-3.5 text-sm font-bold text-primary-dark transition hover:bg-primary hover:text-white ${FOCUS_RING.light}`}
                      >
                        {alternateLabel}
                      </Link>
                    </p>
                  </div>
                </div>

                {/* Compact mobile trust strip without orphan middot or city truncation */}
                <p className="text-center text-xs font-semibold leading-relaxed text-neutral-700 lg:hidden">
                  <span className="block">Terdaftar KORLANTAS POLRI &amp; Dishub Surabaya</span>
                  <span className="block">5 Cabang Surabaya · Sejak 2000</span>
                </p>
              </div>
            </div>
          </div>
        </main>
      </div>
    </AuthProvider>
  );
}
