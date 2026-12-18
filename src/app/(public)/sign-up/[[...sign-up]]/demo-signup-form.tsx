"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthShell, DemoAuthCardFrame } from "@/components/ui/auth-shell";
import { TransitRouteStepper, type TransitStep } from "@/components/portal";
import { ForwardArrowIcon, WhatsappIcon } from "@/components/landing/icons";
import {
  buttonClasses,
  FOCUS_RING,
  inputClasses,
  labelClasses,
} from "@/lib/ui";

export interface DemoSignUpPackageOption {
  id: string;
  label: string;
  priceFormatted: string;
  summary: string;
}

export interface DemoSignUpBranchOption {
  id: string;
  label: string;
  corridorLabel: string;
}

const SIGNUP_STEPS: readonly TransitStep[] = [
  { key: "paket", label: "Data & Paket", fullLabel: "Isi data, cabang & paket" },
  { key: "bayar", label: "Bayar QRIS", fullLabel: "Pembayaran via QRIS" },
  { key: "aktif", label: "Verifikasi Admin", fullLabel: "Aktivasi kartu & jadwal" },
];

function SelectChevron() {
  return (
    <svg
      className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-600"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  );
}

/**
 * Interactive /sign-up preview workspace when Clerk is unconfigured.
 * Synchronizes the chosen Surabaya branch directly to the left-column
 * SurabayaTransitMap and displays a live package & corridor summary strip.
 */
export function DemoSignUpWorkspace({
  packages,
  branches,
}: {
  packages: readonly DemoSignUpPackageOption[];
  branches: readonly DemoSignUpBranchOption[];
}) {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [branchId, setBranchId] = useState(
    () => branches[0]?.id ?? "gunung-anyar",
  );
  const [packageId, setPackageId] = useState(
    () =>
      packages.find((p) => p.id === "paket-matic")?.id ??
      packages[0]?.id ??
      "paket-matic",
  );

  const activeBranch =
    branches.find((b) => b.id === branchId) ?? branches[0];
  const activePackage =
    packages.find((p) => p.id === packageId) ?? packages[0];

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const params = new URLSearchParams({
      daftar: "1",
      cabang: branchId,
    });
    if (fullName.trim()) params.set("nama", fullName.trim());
    if (whatsapp.trim()) params.set("wa", whatsapp.trim());
    router.push(`/catalog/${packageId}/payment?${params.toString()}`);
  }

  return (
    <AuthShell
      mode="sign-up"
      activeBranchId={branchId}
      onSelectBranch={setBranchId}
      alternatePrompt="Sudah punya akun?"
      alternateHref="/sign-in"
      alternateLabel="Masuk di sini"
    >
      <DemoAuthCardFrame
        eyebrow="Pendaftaran Peserta"
        title="Daftar Kursus PULUNG"
        description="Isi data awal, pilih cabang & paket, lalu lanjut QRIS — akses Portal Siswa aktif otomatis setelah verifikasi admin."
        footer={
          <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-neutral-700">
            <span>
              Bandingkan paket dulu?{" "}
              <Link
                href="/catalog"
                className={`font-semibold text-primary-dark underline underline-offset-4 hover:text-primary ${FOCUS_RING.light}`}
              >
                Katalog Paket
              </Link>
            </span>
            <Link
              href="/#lokasi"
              className={`inline-flex items-center gap-1.5 font-semibold text-[#075E54] underline underline-offset-4 hover:text-[#064a43] ${FOCUS_RING.whatsapp}`}
            >
              <WhatsappIcon className="h-3.5 w-3.5" />
              <span>Tanya via WhatsApp →</span>
            </Link>
          </div>
        }
      >
        <div className="mt-4 border-y border-neutral-200 py-3.5">
          <TransitRouteStepper
            steps={SIGNUP_STEPS}
            currentIndex={0}
            compact
            ariaLabel="Alur pendaftaran peserta"
          />
        </div>

        <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3.5">
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label htmlFor="signup-name" className={labelClasses()}>
                Nama Lengkap <span className="text-accent">*</span>
              </label>
              <input
                id="signup-name"
                name="fullName"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Contoh: Budi Santoso"
                autoComplete="name"
                className={inputClasses("placeholder:font-normal placeholder:text-neutral-500")}
              />
            </div>

            <div>
              <label htmlFor="signup-wa" className={labelClasses()}>
                Nomor WhatsApp <span className="text-accent">*</span>
              </label>
              <input
                id="signup-wa"
                name="whatsapp"
                type="tel"
                inputMode="tel"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="Contoh: 0812-3456-7890"
                autoComplete="tel"
                className={inputClasses("placeholder:font-normal placeholder:text-neutral-500")}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label htmlFor="signup-branch" className={labelClasses()}>
                Cabang Pilihan <span className="text-accent">*</span>
              </label>
              <div className="relative">
                <select
                  id="signup-branch"
                  name="branchId"
                  value={branchId}
                  onChange={(e) => setBranchId(e.target.value)}
                  className={inputClasses("appearance-none pr-10 font-semibold text-neutral-900")}
                >
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.label}
                    </option>
                  ))}
                </select>
                <SelectChevron />
              </div>
            </div>

            <div>
              <label htmlFor="signup-package" className={labelClasses()}>
                Paket Latihan <span className="text-accent">*</span>
              </label>
              <div className="relative">
                <select
                  id="signup-package"
                  name="packageId"
                  value={packageId}
                  onChange={(e) => setPackageId(e.target.value)}
                  className={inputClasses("appearance-none pr-10 font-semibold text-neutral-900")}
                >
                  {packages.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
                <SelectChevron />
              </div>
            </div>
          </div>

          {activeBranch && activePackage ? (
            <div className="flex flex-col gap-1.5 rounded-xl bg-primary/[0.06] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-wider text-primary-dark">
                  Ringkasan Pilihan
                </p>
                <p className="mt-0.5 text-xs font-semibold text-neutral-900">
                  {activePackage.summary}
                </p>
                <p className="mt-0.5 text-xs font-medium text-neutral-700">
                  {activeBranch.label} · {activeBranch.corridorLabel}
                </p>
              </div>
              <p className="flex-shrink-0 whitespace-nowrap font-sans text-xl font-extrabold leading-none tabular-nums text-neutral-900">
                {activePackage.priceFormatted}
              </p>
            </div>
          ) : null}

          <button
            type="submit"
            className={buttonClasses({
              variant: "primary",
              size: "lg",
              fullWidth: true,
              className: "mt-1",
            })}
          >
            <span>Lanjut ke Pembayaran QRIS</span>
            <ForwardArrowIcon className="h-4 w-4" />
          </button>
          <p className="text-center text-xs font-medium text-neutral-700">
            Simulasi pratinjau — pendaftaran demo tidak menarik dana nyata.
          </p>
        </form>
      </DemoAuthCardFrame>
    </AuthShell>
  );
}
