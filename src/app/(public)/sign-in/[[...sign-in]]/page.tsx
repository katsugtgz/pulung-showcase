import Link from "next/link";
import { SignIn } from "@clerk/nextjs";
import { getDomainSummary } from "@/lib/domain";
import { openVisitorStore } from "@/lib/domain/visitor-store";
import { authCardAppearance } from "@/components/auth-provider";
import { AuthShell, DemoAuthCardFrame } from "@/components/ui/auth-shell";
import { DemoInvite } from "@/components/ui/demo-invite";
import { ForwardArrowIcon } from "@/components/landing/icons";
import { FOCUS_RING } from "@/lib/ui";

const clerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

interface RoleShortcut {
  href: string;
  role: string;
  title: string;
  ctaLabel: string;
  metaPrimary: string;
  metaSecondary: string;
  primary: boolean;
  icon: "student" | "admin";
}

function RoleIcon({ icon }: { icon: RoleShortcut["icon"] }) {
  const cls = "h-5 w-5";
  if (icon === "student") {
    return (
      <svg className={cls} fill="none" stroke="currentColor" strokeWidth={1.9} viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
      </svg>
    );
  }
  return (
    <svg className={cls} fill="none" stroke="currentColor" strokeWidth={1.9} viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
    </svg>
  );
}

export default async function SignInPage() {
  await openVisitorStore();
  const summary = getDomainSummary();

  const shortcuts: readonly RoleShortcut[] = [
    {
      href: "/app",
      role: "Tahap 4/5",
      title: "Portal Siswa",
      ctaLabel: "Masuk sebagai Siswa",
      metaPrimary: "Demo · Rizki · Gunung Anyar",
      metaSecondary: "",
      primary: true,
      icon: "student",
    },
    {
      href: "/admin",
      role: `${summary.pembayaranMenungguKonfirmasi} Verifikasi`,
      title: "Panel Admin",
      ctaLabel: "Masuk sebagai Admin",
      metaPrimary: `Demo · ${summary.totalSiswa} siswa · 5 cabang`,
      metaSecondary: "",
      primary: false,
      icon: "admin",
    },
  ];

  return (
    <AuthShell
      mode="sign-in"
      alternatePrompt="Belum punya akun?"
      alternateHref="/sign-up"
      alternateLabel="Daftar sekarang"
    >
      {clerkEnabled ? (
        <>
          <SignIn appearance={authCardAppearance} />
          <DemoInvite />
        </>
      ) : (
        <DemoAuthCardFrame
          eyebrow="Akses Portal"
          title="Masuk ke PULUNG"
          description="Mode pratinjau tanpa kata sandi — pilih akun demo di bawah untuk langsung membuka dasbor siswa atau panel operasional admin Surabaya."
          footer={
            <>
              <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-neutral-700">
                Akses Cepat Lainnya
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <Link
                  href="/dashboard"
                  className={`inline-flex min-h-11 items-center justify-between gap-2 rounded-lg border border-neutral-500 bg-white px-3.5 py-2 text-[13px] font-semibold text-neutral-800 transition hover:border-primary hover:bg-primary/5 hover:text-primary-dark ${FOCUS_RING.light}`}
                >
                  <span>Pusat Portal</span>
                  <ForwardArrowIcon className="h-3.5 w-3.5 text-neutral-600" />
                </Link>
                <Link
                  href="/catalog"
                  className={`inline-flex min-h-11 items-center justify-between gap-2 rounded-lg border border-neutral-500 bg-white px-3.5 py-2 text-[13px] font-semibold text-neutral-800 transition hover:border-primary hover:bg-primary/5 hover:text-primary-dark ${FOCUS_RING.light}`}
                >
                  <span>Katalog Paket</span>
                  <ForwardArrowIcon className="h-3.5 w-3.5 text-neutral-600" />
                </Link>
              </div>
            </>
          }
        >
          <nav
            aria-label="Pilih peran masuk portal"
            className="mt-5 flex flex-col gap-3"
          >
            {shortcuts.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`group flex min-h-20 flex-col gap-3 rounded-xl border p-4 shadow-xs transition sm:flex-row sm:items-center sm:gap-2.5 ${FOCUS_RING.light} ${
                  item.primary
                    ? "border-primary bg-primary/[0.03] hover:bg-primary/[0.07]"
                    : "border-neutral-300 bg-white hover:border-primary hover:bg-primary/[0.03]"
                }`}
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <span
                    aria-hidden="true"
                    className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl shadow-xs transition ${
                      item.primary
                        ? "bg-primary text-white group-hover:bg-primary-dark"
                        : "bg-neutral-800 text-white group-hover:bg-primary"
                    }`}
                  >
                    <RoleIcon icon={item.icon} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5 sm:flex-nowrap">
                      <span className="whitespace-nowrap text-[15px] font-bold text-neutral-900 group-hover:text-primary-dark">
                        {item.title}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 whitespace-nowrap rounded border px-1.5 py-0.5 text-[11px] font-bold leading-none ${
                          item.primary
                            ? "border-primary/40 bg-primary/10 text-primary-dark"
                            : "border-amber-500/80 bg-amber-50 text-amber-950"
                        }`}
                      >
                        {!item.primary ? (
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
                        <span>{item.role}</span>
                      </span>
                    </div>
                    <p className="mt-1 text-[13px] leading-snug text-neutral-700">
                      {item.metaPrimary}
                    </p>
                  </div>
                </div>

                <span
                  className={`inline-flex min-h-11 sm:min-h-10 sm:w-[208px] flex-shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-2 text-[13px] font-bold transition ${
                    item.primary
                      ? "bg-primary text-white shadow-xs group-hover:bg-primary-dark"
                      : "border border-neutral-800 bg-neutral-900/[0.04] text-neutral-900 group-hover:border-primary group-hover:bg-primary group-hover:text-white"
                  }`}
                >
                  <span>{item.ctaLabel}</span>
                  <ForwardArrowIcon className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none" />
                </span>
              </Link>
            ))}
          </nav>
        </DemoAuthCardFrame>
      )}
    </AuthShell>
  );
}
