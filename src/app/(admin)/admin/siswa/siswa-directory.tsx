"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { EnrollmentStatus } from "@/lib/domain";
import { EmptyState, StatusBadge } from "@/components/ui";
import {
  cardClasses,
  FOCUS_RING,
  getEnrollmentStatusUI,
  inputClasses,
} from "@/lib/ui";

export interface SiswaDirectoryRow {
  id: string;
  fullName: string;
  packageName: string;
  branchName: string;
  enrollmentStatus: EnrollmentStatus;
  createdAtFormatted: string;
}

type FilterKey = "all" | "waiting" | "active" | "done";

const FILTER_OPTIONS: readonly { key: FilterKey; label: string }[] = [
  { key: "all", label: "Semua" },
  { key: "waiting", label: "Menunggu" },
  { key: "active", label: "Aktif" },
  { key: "done", label: "Selesai" },
];

function matchesFilter(status: EnrollmentStatus, filter: FilterKey): boolean {
  if (filter === "all") return true;
  if (filter === "waiting") {
    return status === "menunggu_bayar" || status === "menunggu_konfirmasi";
  }
  if (filter === "active") {
    return status === "terkonfirmasi" || status === "jadwal_dipilih";
  }
  return status === "selesai";
}

function initialsOf(name: string): string {
  return name.trim().charAt(0).toUpperCase() || "?";
}

export function SiswaDirectory({ rows }: { rows: readonly SiswaDirectoryRow[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FilterKey>("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((row) => {
      if (!matchesFilter(row.enrollmentStatus, filter)) return false;
      if (!q) return true;
      return (
        row.fullName.toLowerCase().includes(q) ||
        row.packageName.toLowerCase().includes(q) ||
        row.branchName.toLowerCase().includes(q) ||
        row.id.toLowerCase().includes(q)
      );
    });
  }, [rows, query, filter]);

  return (
    <div className="flex flex-col gap-5">
      {/* Search + status filter toolbar */}
      <div
        className={cardClasses(
          "default",
          "flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between",
        )}
      >
        <div className="relative flex-1 lg:max-w-md">
          <label htmlFor="cari-siswa" className="sr-only">
            Cari nama siswa, paket, atau cabang
          </label>
          <svg
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 105.25 5.25a7.5 7.5 0 0011.4 11.4z"
            />
          </svg>
          <input
            id="cari-siswa"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari siswa, paket, cabang..."
            className={inputClasses("pl-10")}
          />
        </div>

        <div
          role="group"
          aria-label="Filter status pendaftaran"
          className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-1.5"
        >
          {FILTER_OPTIONS.map((opt) => {
            const active = filter === opt.key;
            const count = rows.filter((r) =>
              matchesFilter(r.enrollmentStatus, opt.key),
            ).length;
            return (
              <button
                key={opt.key}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(opt.key)}
                className={`inline-flex min-h-11 sm:min-h-9 items-center justify-between sm:justify-center gap-1.5 rounded-lg px-3 py-1.5 text-[13px] font-semibold transition ${FOCUS_RING.light} ${
                  active
                    ? "bg-primary text-white shadow-xs"
                    : "border border-neutral-500 bg-white text-neutral-800 hover:border-primary hover:text-primary-dark"
                }`}
              >
                <span>{opt.label}</span>
                <span
                  className={`rounded px-1.5 py-0.5 text-xs tabular-nums ${
                    active
                      ? "bg-primary-dark text-white"
                      : "bg-neutral-100 text-neutral-700"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <p className="sr-only" aria-live="polite" aria-atomic="true">
        Menampilkan {filtered.length} dari {rows.length} siswa.
      </p>

      {filtered.length === 0 ? (
        <div role="status">
          <EmptyState
            title="Tidak ada siswa yang cocok"
            description="Coba ubah kata kunci pencarian atau pilih filter status lainnya."
          />
        </div>
      ) : (
        <>
          {/* Desktop structured directory table (zero truncation, clear action affordance) */}
          <div className={cardClasses("default", "hidden overflow-hidden md:block")}>
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-neutral-200 bg-neutral-50 text-xs font-semibold uppercase tracking-wider text-neutral-600">
                  <th scope="col" className="px-5 py-3.5">
                    Siswa
                  </th>
                  <th scope="col" className="px-5 py-3.5">
                    Paket Kursus
                  </th>
                  <th scope="col" className="px-5 py-3.5">
                    Cabang
                  </th>
                  <th scope="col" className="px-5 py-3.5">
                    Tanggal Daftar
                  </th>
                  <th scope="col" className="px-5 py-3.5">
                    Status
                  </th>
                  <th scope="col" className="px-5 py-3.5 text-right">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 text-sm">
                {filtered.map((siswa) => {
                  const statusUi = getEnrollmentStatusUI(
                    siswa.enrollmentStatus,
                  );
                  return (
                    <tr
                      key={siswa.id}
                      className="transition hover:bg-neutral-50/80"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <span
                            aria-hidden="true"
                            className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10 font-display text-base font-bold text-primary-dark"
                          >
                            {initialsOf(siswa.fullName)}
                          </span>
                          <div>
                            <Link
                              href={`/admin/siswa/${siswa.id}`}
                              className={`rounded-sm font-bold text-neutral-900 hover:text-primary-dark hover:underline ${FOCUS_RING.light}`}
                            >
                              {siswa.fullName}
                            </Link>
                            <p className="font-mono text-xs text-neutral-600">
                              {siswa.id}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 font-medium text-neutral-800">
                        {siswa.packageName}
                      </td>
                      <td className="px-5 py-4 text-neutral-700">
                        {siswa.branchName}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap text-neutral-700">
                        {siswa.createdAtFormatted}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <StatusBadge tone={statusUi.tone} dot>
                          {statusUi.label}
                        </StatusBadge>
                      </td>
                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        <Link
                          href={`/admin/siswa/${siswa.id}`}
                          className={`inline-flex min-h-9 items-center gap-1 rounded-lg px-2.5 py-1.5 text-[13px] font-semibold text-primary-dark transition hover:bg-primary/10 hover:text-primary ${FOCUS_RING.light}`}
                        >
                          Detail
                          <span aria-hidden="true">→</span>
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile card list */}
          <ul className="flex flex-col gap-3 md:hidden">
            {filtered.map((siswa) => {
              const statusUi = getEnrollmentStatusUI(siswa.enrollmentStatus);
              return (
                <li key={siswa.id}>
                  <Link
                    href={`/admin/siswa/${siswa.id}`}
                    className={`${cardClasses("interactive", "flex flex-col gap-3 p-4")} ${FOCUS_RING.light}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span
                          aria-hidden="true"
                          className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10 font-display text-lg font-bold text-primary-dark"
                        >
                          {initialsOf(siswa.fullName)}
                        </span>
                        <div>
                          <p className="text-sm font-bold text-neutral-900">
                            {siswa.fullName}
                          </p>
                          <p className="text-[13px] text-neutral-700">
                            {siswa.packageName}
                          </p>
                        </div>
                      </div>
                      <StatusBadge
                        tone={statusUi.tone}
                        dot
                        className="flex-shrink-0"
                      >
                        {statusUi.label}
                      </StatusBadge>
                    </div>
                    <div className="flex items-center justify-between border-t border-neutral-200 pt-2.5 text-[13px] text-neutral-600">
                      <span>
                        Cabang {siswa.branchName} · {siswa.createdAtFormatted}
                      </span>
                      <span className="font-semibold text-primary-dark">
                        Detail <span aria-hidden="true">→</span>
                      </span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}
