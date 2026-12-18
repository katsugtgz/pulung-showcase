"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { buttonClasses, FOCUS_RING } from "@/lib/ui";

const STORAGE_KEY = "pulung_admin_onboarding_dismissed";

const dismissListeners = new Set<() => void>();

function subscribeDismissed(onStoreChange: () => void): () => void {
  dismissListeners.add(onStoreChange);
  function handleStorage(e: StorageEvent) {
    if (e.key === null || e.key === STORAGE_KEY) {
      onStoreChange();
    }
  }
  window.addEventListener("storage", handleStorage);
  return () => {
    dismissListeners.delete(onStoreChange);
    window.removeEventListener("storage", handleStorage);
  };
}

function getDismissedSnapshot(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

function getDismissedServerSnapshot(): boolean {
  return true;
}

interface ChecklistItem {
  id: string;
  label: string;
  href: string;
  description: string;
}

const ITEMS: readonly ChecklistItem[] = [
  {
    id: "pembayaran",
    label: "Konfirmasi Pembayaran",
    href: "#pending-heading",
    description: "Verifikasi bukti bayar QRIS / transfer dari siswa.",
  },
  {
    id: "siswa",
    label: "Kelola Data Siswa",
    href: "/admin/siswa",
    description: "Cari peserta, edit data, dan majukan status pendaftaran.",
  },
  {
    id: "jadwal-instruktur",
    label: "Atur Jadwal Instruktur",
    href: "/admin/jadwal-instruktur",
    description: "Tambah, ubah, atau hapus slot ketersediaan instruktur.",
  },
  {
    id: "jadwal-siswa",
    label: "Kelola Jadwal Siswa",
    href: "/admin/jadwal-siswa",
    description: "Pindahkan atau batalkan sesi booking aktif siswa.",
  },
  {
    id: "ekspor",
    label: "Ekspor Data Excel",
    href: "/admin/ekspor",
    description: "Unduh laporan siswa, jadwal, dan pembayaran (.xlsx).",
  },
];

/*
 * Slim, zero-CLS collapsible onboarding banner.
 * Defaults collapsed to a single compact strip so KPI tiles and the pending
 * payment queue sit immediately above the fold on both desktop and mobile.
 */
export function OnboardingChecklist() {
  const storedDismissed = useSyncExternalStore(
    subscribeDismissed,
    getDismissedSnapshot,
    getDismissedServerSnapshot,
  );
  const [localDismissed, setLocalDismissed] = useState(false);
  const [expanded, setExpanded] = useState(false);

  function dismiss() {
    try {
      localStorage.setItem(STORAGE_KEY, "true");
    } catch {
      // Ignore storage failures in restricted browsing contexts
    }
    setLocalDismissed(true);
    for (const listener of dismissListeners) {
      listener();
    }
  }

  if (storedDismissed || localDismissed) return null;

  return (
    <section
      aria-labelledby="onboarding-heading"
      className="rounded-2xl border border-primary/25 bg-white px-3.5 py-2.5 shadow-xs sm:px-5 sm:py-3.5"
    >
      <div className="flex items-center justify-between gap-2 sm:gap-3">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <span
            aria-hidden="true"
            className="hidden h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary-dark sm:flex"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z"
              />
            </svg>
          </span>
          <div className="min-w-0">
            <h2
              id="onboarding-heading"
              className="truncate text-[13px] font-bold text-neutral-900 sm:text-sm"
            >
              Panduan Awal Admin
            </h2>
            <p className="hidden text-[13px] text-neutral-600 sm:block">
              5 modul utama pengelolaan operasional Pulung.
            </p>
          </div>
        </div>

        <div className="flex flex-shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            aria-expanded={expanded}
            aria-controls={expanded ? "onboarding-steps" : undefined}
            onClick={() => setExpanded((prev) => !prev)}
            className={buttonClasses({
              variant: "outline",
              size: "xs",
              className: "whitespace-nowrap",
            })}
          >
            {expanded ? "Sembunyikan" : "Lihat panduan"}
          </button>
          <button
            type="button"
            onClick={dismiss}
            aria-label="Tutup panduan awal admin"
            className={`inline-flex min-h-11 min-w-11 sm:min-h-9 sm:min-w-0 items-center justify-center rounded-lg border border-neutral-300 bg-neutral-50 px-3 text-[13px] font-semibold text-neutral-700 transition hover:border-neutral-400 hover:bg-neutral-100 hover:text-neutral-900 ${FOCUS_RING.light}`}
          >
            <svg
              className="h-4 w-4 sm:hidden"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.2}
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
            <span className="hidden sm:inline">Tutup</span>
          </button>
        </div>
      </div>

      {expanded ? (
        <ol
          id="onboarding-steps"
          className="mt-4 grid grid-cols-1 gap-2.5 border-t border-neutral-200 pt-4 sm:grid-cols-2"
        >
          {ITEMS.map((item, index) => (
            <li
              key={item.id}
              className={
                index === ITEMS.length - 1 ? "sm:col-span-2" : undefined
              }
            >
              <Link
                href={item.href}
                className={`group flex min-h-12 items-start gap-3 rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5 transition hover:border-primary/50 hover:bg-white ${FOCUS_RING.light}`}
              >
                <span
                  aria-hidden="true"
                  className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-md bg-primary font-display text-xs font-bold text-white"
                >
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-neutral-900 group-hover:text-primary-dark">
                    {item.label} →
                  </span>
                  <span className="mt-0.5 block text-[13px] leading-snug text-neutral-600">
                    {item.description}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ol>
      ) : null}
    </section>
  );
}
