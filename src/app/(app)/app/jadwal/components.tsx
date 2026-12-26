"use client";

import { useMemo, useState, useTransition } from "react";
import type { Sesi } from "@/lib/domain";
import { EmptyState, LiveCallout, StatusBadge } from "@/components/ui";
import { buttonClasses, cardClasses, FOCUS_RING } from "@/lib/ui";
import { bookSesiAction, batalkanSesiAction } from "./actions";

export interface SesiDisplay extends Sesi {
  instrukturName: string;
  branchName: string;
  branchAddress?: string;
  branchMapsLink?: string;
  corridorCode?: string;
  dateFormatted: string;
  durationMinutes?: number;
  transmissionsLabel?: string;
}

type ScopeFilterValue = "all" | "mine" | "other";

const H1_DAY_NAMES = [
  "Minggu",
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
] as const;
const H1_MONTH_NAMES = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
] as const;

function formatPrevDayCutoff(isoDate: string): string | null {
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) return null;
  const prev = new Date(Date.UTC(y, m - 1, d - 1));
  return `${H1_DAY_NAMES[prev.getUTCDay()]}, ${prev.getUTCDate()} ${H1_MONTH_NAMES[prev.getUTCMonth()]} ${prev.getUTCFullYear()}`;
}

interface BookableSlotListProps {
  headingId?: string;
  groups: { date: string; dateFormatted: string; sesi: SesiDisplay[] }[];
  studentBranchId?: string;
  studentBranchName?: string;
  bookedDates?: readonly string[];
}

interface SlotFilterHeaderProps {
  headingId: string;
  totalCount: number;
  mineCount: number;
  otherCount: number;
  hasCrossBranch: boolean;
  studentBranchName?: string;
  scopeFilter: ScopeFilterValue;
  onChangeScope: (next: ScopeFilterValue) => void;
}

function SlotFilterHeader({
  headingId,
  totalCount,
  mineCount,
  otherCount,
  hasCrossBranch,
  studentBranchName,
  scopeFilter,
  onChangeScope,
}: SlotFilterHeaderProps) {
  const scopeOptions: {
    value: ScopeFilterValue;
    label: string;
    count: number;
    title?: string;
  }[] = [
    { value: "all", label: "Semua", count: totalCount },
    {
      value: "mine",
      label: studentBranchName ?? "Cabang Saya",
      count: mineCount,
      title: studentBranchName
        ? `Hanya tampilkan slot di Cabang ${studentBranchName}`
        : undefined,
    },
    {
      value: "other",
      label: "Cabang Lain",
      count: otherCount,
      title: "Tampilkan slot lintas cabang Pulung Surabaya lainnya",
    },
  ];

  return (
    <div className="mb-3 flex flex-col gap-2.5 sm:min-h-11 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
      {/* Matched min-h-11 header baseline locks JADWAL KAMU and SLOT TERSEDIA top card edges flush */}
      <div className="flex items-center gap-2.5">
        <h2
          id={headingId}
          className="font-display text-lg font-bold uppercase tracking-[0.02em] text-neutral-900"
        >
          Slot Tersedia
        </h2>
        <StatusBadge tone="success">
          {totalCount} slot
        </StatusBadge>
      </div>

      {hasCrossBranch && studentBranchName ? (
        /* Strictly mutually exclusive 3-way partition with >=3:1 WCAG 1.4.11 chip boundaries */
        <div
          role="group"
          aria-label="Filter lokasi slot tersedia"
          className="grid grid-cols-1 gap-1.5 sm:inline-flex sm:h-10 sm:w-fit sm:items-center sm:gap-1.5 sm:rounded-xl sm:bg-neutral-100 sm:p-1"
        >
          {scopeOptions.map((opt) => {
            const active = scopeFilter === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                title={opt.title}
                aria-pressed={active}
                onClick={() => onChangeScope(opt.value)}
                className={`inline-flex min-h-11 sm:min-h-0 sm:h-8 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 text-xs font-semibold transition ${FOCUS_RING.light} ${
                  active
                    ? "bg-primary text-white shadow-xs"
                    : "border border-neutral-500/75 bg-white text-neutral-900 hover:border-primary hover:text-primary-dark"
                }`}
              >
                <span>{opt.label}</span>
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[11px] font-bold leading-none tabular-nums ${
                    active
                      ? "bg-white text-primary-dark"
                      : "bg-neutral-100 text-neutral-900"
                  }`}
                >
                  {opt.count}
                </span>
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

interface BookableDateCardProps {
  group: { date: string; dateFormatted: string; sesi: SesiDisplay[] };
  studentBranchId?: string;
  isSameDayAsBooking?: boolean;
  pending: string | null;
  onBook: (sesiId: string) => void;
}

function BookableDateCard({
  group,
  studentBranchId,
  isSameDayAsBooking = false,
  pending,
  onBook,
}: BookableDateCardProps) {
  const allOtherBranch =
    Boolean(studentBranchId) &&
    group.sesi.every((s) => s.branchId !== studentBranchId);

  return (
    <section
      aria-labelledby={`date-${group.date}-heading`}
      className={cardClasses("default", "overflow-hidden")}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 bg-neutral-50/90 px-4 py-2.5 sm:px-5">
        <div className="flex flex-wrap items-center gap-2">
          <h3
            id={`date-${group.date}-heading`}
            className="text-sm font-bold text-neutral-900"
          >
            {group.dateFormatted}
          </h3>
          {isSameDayAsBooking ? (
            <span className="rounded-md border border-primary/40 bg-primary/10 px-2 py-0.5 text-[11px] font-bold text-primary-dark">
              Hari sama · boleh 2 sesi/hari
            </span>
          ) : null}
        </div>
        <div className="flex items-center gap-1.5">
          {allOtherBranch ? (
            <StatusBadge tone="neutral" className="text-xs">
              <svg
                className="h-3 w-3 flex-shrink-0 text-neutral-700"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.2}
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"
                />
              </svg>
              <span>
                Cabang lain
                {group.sesi[0]?.corridorCode
                  ? ` · ${group.sesi[0].corridorCode}`
                  : ""}
              </span>
            </StatusBadge>
          ) : (
            <StatusBadge tone="primary" className="text-xs">
              Cabang Kamu
            </StatusBadge>
          )}
        </div>
      </div>

      {/* AstryX divided row list inside unified date frame (zero hover:border- on non-interactive li) */}
      <ul className="divide-y divide-neutral-200">
        {group.sesi.map((s) => {
          const showInlineBranchTag =
            !allOtherBranch &&
            Boolean(studentBranchId) &&
            s.branchId !== studentBranchId;
          return (
            <li
              key={s.id}
              className="flex items-center justify-between gap-3 px-4 py-4 sm:px-5"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <p className="font-sans text-base font-bold leading-none tabular-nums text-primary-dark">
                    {s.startTime}–{s.endTime} WIB
                  </p>
                  {s.transmissionsLabel ? (
                    <span className="text-xs font-semibold text-neutral-700">
                      {s.transmissionsLabel}
                    </span>
                  ) : null}
                </div>
                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[13px] text-neutral-700">
                  <span>
                    {s.instrukturName} · Cabang {s.branchName}
                  </span>
                  {showInlineBranchTag ? (
                    <StatusBadge tone="neutral" className="text-xs">
                      Cabang lain{s.corridorCode ? ` · ${s.corridorCode}` : ""}
                    </StatusBadge>
                  ) : null}
                </div>
                {s.branchAddress ? (
                  <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-neutral-700">
                    <span>{s.branchAddress}</span>
                    {s.branchMapsLink ? (
                      <a
                        href={s.branchMapsLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`font-semibold text-primary-dark underline underline-offset-2 hover:text-primary ${FOCUS_RING.light}`}
                      >
                        Rute Maps ↗
                      </a>
                    ) : null}
                  </p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => onBook(s.id)}
                disabled={pending !== null}
                className={buttonClasses({
                  variant: "primary",
                  size: "md",
                  className: "flex-shrink-0 px-4",
                })}
              >
                {pending === s.id ? "Memesan…" : "Pesan"}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function BookableSlotList({
  headingId,
  groups,
  studentBranchId,
  studentBranchName,
  bookedDates,
}: BookableSlotListProps) {
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [scopeFilter, setScopeFilter] = useState<ScopeFilterValue>("all");
  const [, startTransition] = useTransition();

  const bookedDateSet = useMemo(() => new Set(bookedDates ?? []), [bookedDates]);
  const allSesi = useMemo(() => groups.flatMap((g) => g.sesi), [groups]);
  const totalCount = allSesi.length;
  const mineCount = useMemo(
    () =>
      studentBranchId
        ? allSesi.filter((s) => s.branchId === studentBranchId).length
        : 0,
    [allSesi, studentBranchId],
  );
  const otherCount = Math.max(0, totalCount - mineCount);

  const hasCrossBranch = useMemo(
    () =>
      Boolean(studentBranchId) &&
      allSesi.some((s) => s.branchId !== studentBranchId),
    [allSesi, studentBranchId],
  );

  const visibleGroups = useMemo(() => {
    if (scopeFilter === "all") return groups;
    return groups
      .map((g) => ({
        ...g,
        sesi: g.sesi.filter((s) =>
          scopeFilter === "mine"
            ? s.branchId === studentBranchId
            : s.branchId !== studentBranchId,
        ),
      }))
      .filter((g) => g.sesi.length > 0);
  }, [groups, scopeFilter, studentBranchId]);

  function handleBook(sesiId: string) {
    setError(null);
    setPending(sesiId);
    startTransition(async () => {
      const r = await bookSesiAction(sesiId);
      setPending(null);
      if (!r.ok) setError(r.error);
    });
  }

  return (
    <div>
      {headingId ? (
        <SlotFilterHeader
          headingId={headingId}
          totalCount={totalCount}
          mineCount={mineCount}
          otherCount={otherCount}
          hasCrossBranch={hasCrossBranch}
          studentBranchName={studentBranchName}
          scopeFilter={scopeFilter}
          onChangeScope={setScopeFilter}
        />
      ) : null}

      {groups.length === 0 ? (
        <EmptyState
          title="Belum ada slot kosong"
          description="Belum ada slot tersedia. Cek lagi nanti ya, atau hubungi admin lewat WhatsApp kalau kamu perlu jadwal segera."
        />
      ) : (
        <div className="flex flex-col gap-4">
          <LiveCallout role="alert" tone="error" message={error} />

          {visibleGroups.length === 0 ? (
            <EmptyState
              title="Belum ada slot di cabang ini"
              description="Pilih filter Semua untuk melihat jadwal yang tersedia di cabang Pulung Surabaya lainnya."
            />
          ) : (
            visibleGroups.map((group) => (
              <BookableDateCard
                key={group.date}
                group={group}
                studentBranchId={studentBranchId}
                isSameDayAsBooking={bookedDateSet.has(group.date)}
                pending={pending}
                onBook={handleBook}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
}

interface MyBookingListProps {
  bookings: SesiDisplay[];
}

export function MyBookingList({ bookings }: MyBookingListProps) {
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  if (bookings.length === 0) {
    return (
      <EmptyState
        title="Belum ada jadwal aktif"
        description="Belum ada jadwal yang dipesan. Pilih dari daftar Slot Tersedia untuk mulai."
      />
    );
  }

  function handleBatalkan(sesiId: string) {
    setError(null);
    setPending(sesiId);
    startTransition(async () => {
      const r = await batalkanSesiAction(sesiId);
      setPending(null);
      if (!r.ok) setError(r.error);
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <LiveCallout role="alert" tone="error" message={error} />

      {bookings.map((s) => (
        <article
          key={s.id}
          className={cardClasses("default", "overflow-hidden")}
        >
          <div className="flex items-center justify-between gap-2 border-b border-neutral-200 bg-neutral-50/90 px-4 py-2.5 sm:px-5">
            <p className="text-sm font-bold text-neutral-900">
              {s.dateFormatted}
            </p>
            <StatusBadge tone="primary" dot>
              Terjadwal
            </StatusBadge>
          </div>

          <div className="px-4 py-4 sm:px-5">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <p className="font-sans text-base font-bold leading-none tabular-nums text-primary-dark">
                {s.startTime}–{s.endTime} WIB
              </p>
              {s.transmissionsLabel ? (
                <span className="text-xs font-semibold text-neutral-700">
                  {s.transmissionsLabel}
                </span>
              ) : null}
            </div>
            <p className="mt-1.5 text-[13px] font-medium text-neutral-800">
              {s.instrukturName} · Cabang {s.branchName}
            </p>
            {s.branchAddress ? (
              <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-neutral-700">
                <span>{s.branchAddress}</span>
                {s.branchMapsLink ? (
                  <a
                    href={s.branchMapsLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`font-semibold text-primary-dark underline underline-offset-2 hover:text-primary ${FOCUS_RING.light}`}
                  >
                    Rute Maps ↗
                  </a>
                ) : null}
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-200 bg-neutral-50/70 px-4 py-2.5 sm:px-5">
            <p className="min-w-0 flex-1 text-xs leading-snug text-neutral-700">
              Gratis batalkan hingga{" "}
              <strong className="font-semibold text-neutral-900">
                {formatPrevDayCutoff(s.date) ?? "H-1"}
              </strong>{" "}
              lalu pesan slot pengganti tanpa potong kuota.
            </p>
            <button
              type="button"
              onClick={() => handleBatalkan(s.id)}
              disabled={pending !== null}
              className={buttonClasses({
                variant: "danger-outline",
                size: "sm",
                className: "min-h-11 sm:min-h-9 flex-shrink-0 px-3.5",
              })}
            >
              {pending === s.id ? "Membatalkan…" : "Batalkan"}
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}
