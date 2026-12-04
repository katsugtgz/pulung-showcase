import Link from "next/link";
import { SignUp } from "@clerk/nextjs";
import { Callout } from "@/components/ui";
import { AuthShell } from "@/components/ui/auth-shell";
import { buttonClasses, cardClasses } from "@/lib/ui";

const clerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

/*
 * Halaman Daftar. Komponen <SignUp/> Clerk dibungkus <AuthShell> lokal
 * (ADR-002). Mode pratinjau demo merender kartu pendaftaran aman tanpa crash.
 */
export default function SignUpPage() {
  return (
    <AuthShell
      alternatePrompt="Sudah punya akun?"
      alternateHref="/sign-in"
      alternateLabel="Masuk di sini"
    >
      {clerkEnabled ? (
        <SignUp />
      ) : (
        <div className={cardClasses("elevated", "w-full p-6 sm:p-8")}>
          <div className="mb-5">
            <p className="font-display text-sm font-semibold uppercase tracking-[0.14em] text-primary-dark">
              Pendaftaran Peserta
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold uppercase leading-[1.06] tracking-[0.01em] text-neutral-900">
              Buat Akun PULUNG
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-neutral-600">
              Pilih paket kursus manual atau matic, tinjau silabus pertemuan,
              dan jadwalkan sesi latihanmu.
            </p>
          </div>

          <Callout tone="info" title="Mode Pratinjau Demo">
            Pembuatan akun baru belum diaktifkan di pratinjau ini. Kamu dapat
            langsung menjelajahi katalog paket atau portal demo di bawah.
          </Callout>

          <div className="mt-6 flex flex-col gap-2.5">
            <Link
              href="/catalog"
              className={buttonClasses({ variant: "accent", fullWidth: true })}
            >
              Lihat Katalog Paket
            </Link>
            <div className="grid grid-cols-2 gap-2.5">
              <Link
                href="/app"
                className={buttonClasses({ variant: "outline", fullWidth: true })}
              >
                Portal Siswa
              </Link>
              <Link
                href="/dashboard"
                className={buttonClasses({ variant: "outline", fullWidth: true })}
              >
                Pusat Demo
              </Link>
            </div>
          </div>
        </div>
      )}
    </AuthShell>
  );
}
