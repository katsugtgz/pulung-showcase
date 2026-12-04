import Link from "next/link";
import { SignIn } from "@clerk/nextjs";
import { Callout } from "@/components/ui";
import { AuthShell } from "@/components/ui/auth-shell";
import { buttonClasses, cardClasses } from "@/lib/ui";

const clerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

/*
 * Halaman Masuk. Komponen <SignIn/> Clerk (tema biru #1E6FB8 + lokal Indonesia)
 * dibungkus <AuthShell> lokal (ADR-002). Saat lingkungan lokal berjalan dalam
 * mode pratinjau demo, merender kartu akses demo aman tanpa istilah teknis.
 */
export default function SignInPage() {
  return (
    <AuthShell
      alternatePrompt="Belum punya akun?"
      alternateHref="/sign-up"
      alternateLabel="Daftar sekarang"
    >
      {clerkEnabled ? (
        <SignIn />
      ) : (
        <div className={cardClasses("elevated", "w-full p-6 sm:p-8")}>
          <div className="mb-5">
            <p className="font-display text-sm font-semibold uppercase tracking-[0.14em] text-primary-dark">
              Akses Portal
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold uppercase leading-[1.06] tracking-[0.01em] text-neutral-900">
              Masuk ke PULUNG
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-neutral-600">
              Akses dasbor siswa, jadwal latihan mengemudi, kartu siswa, dan
              panel operasional admin.
            </p>
          </div>

          <Callout tone="info" title="Mode Pratinjau Demo">
            Login akun belum diaktifkan di pratinjau ini. Kamu bisa langsung
            mencoba seluruh alur aplikasi melalui pintasan di bawah.
          </Callout>

          <div className="mt-6 flex flex-col gap-2.5">
            <Link
              href="/dashboard"
              className={buttonClasses({ variant: "primary", fullWidth: true })}
            >
              Buka Pusat Portal Demo
            </Link>
            <div className="grid grid-cols-2 gap-2.5">
              <Link
                href="/app"
                className={buttonClasses({ variant: "outline", fullWidth: true })}
              >
                Portal Siswa
              </Link>
              <Link
                href="/admin"
                className={buttonClasses({ variant: "outline", fullWidth: true })}
              >
                Panel Admin
              </Link>
            </div>
          </div>
        </div>
      )}
    </AuthShell>
  );
}
