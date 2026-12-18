"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { EnrollmentStatus } from "@/lib/domain";
import { EmptyState, StatusBadge } from "@/components/ui";
import { ForwardArrowIcon } from "@/components/landing/icons";
import {
  cardClasses,
  FOCUS_RING,
  getEnrollmentBucket,
  getEnrollmentStatusUI,
  inputClasses,
  type EnrollmentBucket,
} from "@/lib/ui";

export interface SiswaDirectoryRow {
  id: string;
  code?: string;
  fullName: string;
  packageName: string;
  branchName: string;
  enrollmentStatus: EnrollmentStatus;
  createdAtFormatted: string;
}

type FilterKey = "all" | EnrollmentBucket;
type SortKey = "default" | "name-asc" | "status";

const FILTER_OPTIONS: readonly {
  key: FilterKey;
  label: string;
  title?: string;
}[] = [
  { key: "all", label: "Semua" },
  {
    key: "waiting",
    label: "Menunggu",
    title: "Menunggu bayar atau verifikasi admin",
  },
  { key: "active", label: "Aktif", title: "Terkonfirmasi atau Jadwal Dipilih" },
  { key: "done", label: "Selesai", title: "Kursus selesai" },
];

const STATUS_STAGE_INDEX: Record<EnrollmentStatus, number> = {
  menunggu_bayar: 1,
  menunggu_konfirmasi: 2,
  terkonfirmasi: 3,
  jadwal_dipilih: 4,
  selesai: 5,
};

const STAGE_DOT_KEYS = [1, 2, 3, 4, 5] as const;

function matchesFilter(status: EnrollmentStatus, filter: FilterKey): boolean {
  if (filter === "all") return true;
  return getEnrollmentBucket(status) === filter;
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0].charAt(0)}${parts[1].charAt(0)}`.toUpperCase();
}

function shortPackageName(name: string): string {
  return name.includes(" (") ? name.split(" (")[0] : name;
}

const CORRIDOR_B_BRANCHES = new Set(["Manyar", "Pucang"]);

function MiniTransitDots({ status }: { status: EnrollmentStatus }) {
  const step = STATUS_STAGE_INDEX[status] ?? 1;
  const isDone = status === "selesai";
  const isWaiting =
    status === "menunggu_bayar" || status === "menunggu_konfirmasi";
  return (
    <div className="mt-2 flex items-center gap-2">
      <div
        role="img"
        aria-label={`Tahap ${step} dari 5`}
        className="flex items-center gap-1"
      >
        {STAGE_DOT_KEYS.map((idx) => (
          <span
            key={idx}
            className={`h-2.5 w-4 rounded-full ${
              idx <= step
                ? isDone
                  ? "bg-emerald-700"
                  : isWaiting
                    ? idx === step
                      ? "bg-amber-600"
                      : "bg-amber-500"
                    : idx === step
                      ? "bg-primary-dark"
                      : "bg-primary"
                : "border border-neutral-600 bg-neutral-100"
            }`}
          />
        ))}
      </div>
      <span className="text-xs font-semibold tabular-nums text-neutral-700">
        Tahap {step}/5
      </span>
    </div>
  );
}

function SiswaDesktopTable({ rows }: { rows: readonly SiswaDirectoryRow[] }) {
  return (
    <div
      className={cardClasses(
        "default",
        "t-enter hidden overflow-hidden md:block",
      )}
    >
      <div
        tabIndex={0}
        role="region"
        aria-label="Tabel direktori peserta"
        className="t-scroll-region overflow-x-auto outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
      >
        <table className="w-full border-collapse text-left">
          <caption className="sr-only">
            Daftar peserta kursus mengemudi Pulung ({rows.length} ditampilkan)
          </caption>
          <thead className="sticky top-0 z-10">
            <tr className="border-b border-neutral-200 bg-neutral-50 text-xs font-semibold uppercase tracking-wider text-neutral-600">
              <th
                scope="col"
                className="min-w-[215px] whitespace-nowrap px-5 py-3"
              >
                Siswa
              </th>
              <th scope="col" className="whitespace-nowrap px-4 py-3">
                Paket Kursus
              </th>
              <th scope="col" className="whitespace-nowrap px-4 py-3">
                Cabang
              </th>
              <th scope="col" className="whitespace-nowrap px-4 py-3">
                Tanggal Daftar
              </th>
              <th scope="col" className="whitespace-nowrap px-4 py-3">
                Status &amp; Tahap
              </th>
              <th
                scope="col"
                className="whitespace-nowrap px-5 py-3 text-right"
              >
                Aksi
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200 text-sm">
            {rows.map((siswa) => {
              const statusUi = getEnrollmentStatusUI(siswa.enrollmentStatus);
              return (
                <tr
                  key={siswa.id}
                  className="group transition hover:bg-primary/[0.03]"
                >
                  <th
                    scope="row"
                    className="relative whitespace-nowrap px-5 py-3 font-normal"
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-2 left-0 w-[3px] rounded-r-full bg-primary opacity-0 transition group-hover:opacity-100 group-focus-within:opacity-100 motion-reduce:transition-none"
                    />
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10 font-display text-sm font-bold tracking-tight text-primary-dark"
                      >
                        {initialsOf(siswa.fullName)}
                      </span>
                      <div>
                        <p className="whitespace-nowrap font-bold text-neutral-900">
                          {siswa.fullName}
                        </p>
                        <p className="font-mono text-xs text-neutral-700">
                          {siswa.code ?? siswa.id}
                        </p>
                      </div>
                    </div>
                  </th>
                  <td className="px-4 py-3 font-medium text-neutral-800">
                    {shortPackageName(siswa.packageName)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-neutral-700">
                    <span className="inline-flex items-center gap-2 text-[13px] font-medium text-neutral-800">
                      <span
                        aria-hidden="true"
                        className={`inline-flex flex-shrink-0 items-center rounded px-1.5 py-0.5 font-display text-[10px] font-bold uppercase leading-none tracking-wide text-white ${
                          CORRIDOR_B_BRANCHES.has(siswa.branchName)
                            ? "bg-accent"
                            : "bg-primary"
                        }`}
                      >
                        {CORRIDOR_B_BRANCHES.has(siswa.branchName)
                          ? "Kor. B"
                          : "Kor. A"}
                      </span>
                      <span>{siswa.branchName}</span>
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-left text-[13px] tabular-nums text-neutral-700">
                    {siswa.createdAtFormatted}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <StatusBadge tone={statusUi.tone} dot>
                      {statusUi.label}
                    </StatusBadge>
                    <MiniTransitDots status={siswa.enrollmentStatus} />
                  </td>
                  <td className="whitespace-nowrap px-5 py-3 text-right">
                    <Link
                      href={`/admin/siswa/${siswa.id}`}
                      className={`inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-primary bg-white px-3 py-1.5 text-[13px] font-bold text-primary-dark transition hover:bg-primary hover:text-white ${FOCUS_RING.light}`}
                    >
                      <span>
                        Detail <span className="sr-only">{siswa.fullName}</span>
                      </span>
                      <ForwardArrowIcon className="h-3.5 w-3.5" />
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-neutral-200 bg-neutral-50/70 px-5 py-2.5 text-xs font-medium text-neutral-700">
        <span>
          Menampilkan <strong className="font-bold text-neutral-900">{rows.length}</strong> siswa
        </span>
        <span className="inline-flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="inline-flex items-center rounded bg-primary px-1.5 py-0.5 font-display text-[10px] font-bold uppercase leading-none text-white">Kor. A</span>
            <span>MERR / Selatan</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="inline-flex items-center rounded bg-accent px-1.5 py-0.5 font-display text-[10px] font-bold uppercase leading-none text-white">Kor. B</span>
            <span>Manyar / Pusat</span>
          </span>
        </span>
      </div>
    </div>
  );
}

function SiswaMobileList({ rows }: { rows: readonly SiswaDirectoryRow[] }) {
  return (
    <div className={cardClasses("default", "overflow-hidden md:hidden")}>
      <ul className="divide-y divide-neutral-200">
        {rows.map((siswa) => {
          const statusUi = getEnrollmentStatusUI(siswa.enrollmentStatus);
          return (
            <li key={siswa.id}>
              <Link
                href={`/admin/siswa/${siswa.id}`}
                className={`t-row-interactive flex flex-col gap-2.5 p-3.5 transition hover:bg-primary/[0.03] ${FOCUS_RING.light}`}
              >
                <div className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10 font-display text-sm font-bold tracking-tight text-primary-dark"
                  >
                    {initialsOf(siswa.fullName)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-sm font-bold text-neutral-900">
                        {siswa.fullName}
                      </p>
                      {siswa.code ? (
                        <span className="flex-shrink-0 font-mono text-xs text-neutral-600">
                          {siswa.code}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[13px] text-neutral-700">
                      <span>{shortPackageName(siswa.packageName)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 whitespace-nowrap">
                        <span
                          aria-hidden="true"
                          className={`inline-flex items-center rounded px-1.5 py-0.5 font-display text-[10px] font-bold uppercase leading-none tracking-wide text-white ${
                            CORRIDOR_B_BRANCHES.has(siswa.branchName)
                              ? "bg-accent"
                              : "bg-primary"
                          }`}
                        >
                          {CORRIDOR_B_BRANCHES.has(siswa.branchName)
                            ? "Kor. B"
                            : "Kor. A"}
                        </span>
                        <span>{siswa.branchName}</span>
                      </span>
                    </p>
                    <p className="mt-0.5 text-xs text-neutral-600">
                      Terdaftar {siswa.createdAtFormatted}
                    </p>
                  </div>
                </div>

                {/* Full-width status + progress + 44px padded action chip */}
                <div className="flex items-center justify-between gap-2 border-t border-neutral-100 pt-2.5">
                  <div>
                    <StatusBadge tone={statusUi.tone} dot>
                      {statusUi.label}
                    </StatusBadge>
                    <MiniTransitDots status={siswa.enrollmentStatus} />
                  </div>
                  <span className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-primary bg-white px-3 text-xs font-bold text-primary-dark">
                    <span>Detail</span>
                    <ForwardArrowIcon className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-neutral-200 bg-neutral-50/70 px-3.5 py-2.5 text-xs font-medium text-neutral-700">
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="inline-flex items-center rounded bg-primary px-1.5 py-0.5 font-display text-[10px] font-bold uppercase leading-none text-white">Kor. A</span>
          <span>MERR / Selatan</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="inline-flex items-center rounded bg-accent px-1.5 py-0.5 font-display text-[10px] font-bold uppercase leading-none text-white">Kor. B</span>
          <span>Manyar / Pusat</span>
        </span>
      </div>
    </div>
  );
}

export function SiswaDirectory({ rows }: { rows: readonly SiswaDirectoryRow[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FilterKey>("all");
  const [corridorFilter, setCorridorFilter] = useState<"all" | "A" | "B">("all");
  const [sortBy, setSortBy] = useState<SortKey>("default");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = rows.filter((row) => {
      if (!matchesFilter(row.enrollmentStatus, filter)) return false;
      if (corridorFilter === "A" && CORRIDOR_B_BRANCHES.has(row.branchName)) {
        return false;
      }
      if (corridorFilter === "B" && !CORRIDOR_B_BRANCHES.has(row.branchName)) {
        return false;
      }
      if (!q) return true;
      return (
        row.fullName.toLowerCase().includes(q) ||
        row.packageName.toLowerCase().includes(q) ||
        row.branchName.toLowerCase().includes(q) ||
        row.id.toLowerCase().includes(q) ||
        (row.code?.toLowerCase().includes(q) ?? false)
      );
    });
    if (sortBy === "name-asc") {
      return [...list].sort((a, b) =>
        a.fullName.localeCompare(b.fullName, "id"),
      );
    }
    if (sortBy === "status") {
      return [...list].sort(
        (a, b) =>
          STATUS_STAGE_INDEX[a.enrollmentStatus] -
          STATUS_STAGE_INDEX[b.enrollmentStatus],
      );
    }
    return list;
  }, [rows, query, filter, corridorFilter, sortBy]);

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <div
        className={cardClasses(
          "default",
          "flex flex-col gap-2.5 p-3 sm:p-4 lg:flex-row lg:items-center lg:justify-between lg:gap-3",
        )}
      >
        {/* Full-width mobile search + side-by-side Corridor & Sort selects for complete mobile parity */}
        <div className="flex flex-1 flex-col gap-2 md:flex-row md:items-center md:gap-2.5">
          <div className="relative min-w-0 flex-1">
            <label htmlFor="cari-siswa" className="sr-only">
              Cari nama siswa, paket, atau cabang
            </label>
            <svg
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500"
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
              placeholder="Cari siswa, cabang, ID..."
              className={inputClasses("h-11 pl-9 text-[13px] sm:pl-10 sm:text-sm")}
            />
          </div>

          <div className="grid grid-cols-2 gap-2 md:flex md:items-center md:gap-2">
            <div className="relative md:w-[148px]">
              <label htmlFor="koridor-siswa" className="sr-only">
                Filter koridor Surabaya
              </label>
              <select
                id="koridor-siswa"
                value={corridorFilter}
                onChange={(e) =>
                  setCorridorFilter(e.target.value as "all" | "A" | "B")
                }
                className={inputClasses("h-11 appearance-none pl-2.5 pr-7 text-xs sm:pl-3 sm:pr-8 sm:text-sm")}
              >
                <option value="all">Semua Koridor</option>
                <option value="A">Koridor A · MERR</option>
                <option value="B">Koridor B · Manyar</option>
              </select>
              <svg
                className="pointer-events-none absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-600 sm:right-2.5"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.2}
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </div>

            <div className="relative md:w-[148px]">
              <label htmlFor="urut-siswa" className="sr-only">
                Urutkan daftar siswa
              </label>
              <select
                id="urut-siswa"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortKey)}
                className={inputClasses("h-11 appearance-none pl-2.5 pr-7 text-xs sm:pl-3 sm:pr-8 sm:text-sm")}
              >
                <option value="default">Urut: Prioritas</option>
                <option value="name-asc">Urut: Nama A–Z</option>
                <option value="status">Urut: Tahap</option>
              </select>
              <svg
                className="pointer-events-none absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-600 sm:right-2.5"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.2}
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </div>
          </div>
        </div>

        {/* 2x2 generous 44px thumb grid on mobile; exact 44px segmented bar on sm+ matching Search & Selects */}
        <div
          role="group"
          aria-label="Filter status pendaftaran"
          className="grid grid-cols-2 gap-1.5 rounded-xl border border-neutral-500 bg-neutral-100 p-1 sm:flex sm:h-11 sm:items-center sm:gap-1"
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
                title={opt.title}
                aria-pressed={active}
                onClick={() => setFilter(opt.key)}
                className={`inline-flex min-h-11 sm:min-h-0 sm:h-8 flex-shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 text-xs font-semibold transition sm:text-[13px] ${FOCUS_RING.light} ${
                  active
                    ? "bg-primary text-white shadow-xs"
                    : "border border-neutral-400 bg-white text-neutral-800 hover:border-neutral-300 hover:bg-white hover:text-primary-dark sm:border-transparent sm:bg-transparent"
                }`}
              >
                <span>{opt.label}</span>
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[11px] font-bold leading-none tabular-nums ${
                    active
                      ? "bg-white text-primary-dark"
                      : "border border-neutral-300 bg-white text-neutral-900"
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
          <SiswaDesktopTable rows={filtered} />
          <SiswaMobileList rows={filtered} />
        </>
      )}
    </div>
  );
}
