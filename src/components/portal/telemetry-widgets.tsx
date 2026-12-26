/**
 * Telemetry widgets inspired by OpenDota tactical meters (`PiePercent`,
 * `PercentContainer`) and AstryX data-density craft, strictly calibrated to
 * Pulung's light rambu palette (#1E6FB8, #185A99, #D22B3A, Slate 50–900).
 */

import Link from "next/link";

export type MeterTone =
  | "primary"
  | "primary-dark"
  | "warning"
  | "success"
  | "danger"
  | "slate"
  | "neutral";

export interface MeterSegment {
  id: string;
  label: string;
  value: number;
  tone: MeterTone;
}

const SEGMENT_BG: Record<MeterTone, string> = {
  primary: "bg-primary",
  "primary-dark": "bg-primary-dark",
  warning: "bg-amber-500",
  success: "bg-emerald-600",
  danger: "bg-accent",
  slate: "bg-neutral-600",
  neutral: "bg-transparent",
};

/**
 * Proportional multi-segment telemetry bar (OpenDota PercentContainer style).
 * Uses a WCAG 1.4.11 (>=3:1) neutral-500 track border on light surfaces so
 * unfilled capacity always reads clearly alongside filled segments.
 */
export function SegmentedMeter({
  segments,
  ariaLabel,
  className,
}: {
  segments: readonly MeterSegment[];
  ariaLabel: string;
  className?: string;
}) {
  const activeSegments = segments.filter((s) => s.value > 0);
  const total = activeSegments.reduce((sum, s) => sum + s.value, 0);

  return (
    <div
      role="img"
      aria-label={ariaLabel}
      className={`flex h-2.5 w-full gap-0.5 overflow-hidden rounded-full border border-neutral-600 bg-neutral-200 p-[1px] ${className ?? ""}`.trim()}
    >
      {total > 0
        ? activeSegments.map((seg) => {
            const pct = (seg.value / total) * 100;
            return (
              <div
                key={seg.id}
                className={`t-bar-fill h-full first:rounded-l-full last:rounded-r-full ${SEGMENT_BG[seg.tone]}`}
                style={{ width: `${pct}%` }}
              />
            );
          })
        : null}
    </div>
  );
}

/** Shared color-keyed 3-dot session quota legend (selesai / terjadwal / tersisa). */
export function SessionQuotaLegend({
  completed,
  booked,
  remaining,
  className,
}: {
  completed: number;
  booked: number;
  remaining: number;
  className?: string;
}) {
  return (
    <div
      className={`flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-neutral-700 ${className ?? ""}`.trim()}
    >
      <span className="inline-flex items-center gap-1">
        <span aria-hidden="true" className="h-2 w-2 rounded-full bg-emerald-600" />
        <span>{completed} selesai</span>
      </span>
      <span className="inline-flex items-center gap-1">
        <span aria-hidden="true" className="h-2 w-2 rounded-full bg-primary" />
        <span>{booked} terjadwal</span>
      </span>
      <span className="inline-flex items-center gap-1">
        <span aria-hidden="true" className="h-2 w-2 rounded-full border border-neutral-600 bg-neutral-200" />
        <span>{remaining} tersisa</span>
      </span>
    </div>
  );
}

/**
 * Compact circular SVG progress ring (OpenDota PiePercent style) for
 * session completion & readiness telemetry on light or primary blue surfaces.
 * Track stroke clears WCAG 1.4.11 (>=3:1) against primary-dark (#185A99).
 */
export function RadialGauge({
  value,
  max,
  label,
  sublabel,
  surface = "primary",
  size = 72,
}: {
  value: number;
  max: number;
  label: string;
  sublabel: string;
  surface?: "primary" | "light";
  size?: number;
}) {
  const ratio = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  const pct = Math.round(ratio * 100);
  const stroke = size < 58 ? 5.5 : 6.5;
  const trackStroke = size < 58 ? 4 : 4.5;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - ratio);
  const isPrimary = surface === "primary";

  return (
    <div className="inline-flex items-center gap-3">
      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuetext={`${value} dari ${max} (${pct}%)`}
        className="relative flex flex-shrink-0 items-center justify-center"
        style={{ width: size, height: size }}
      >
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="-rotate-90"
          aria-hidden="true"
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={isPrimary ? "rgba(255,255,255,0.64)" : "#64748B"}
            strokeWidth={trackStroke}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={isPrimary ? "#FFFFFF" : "#1E6FB8"}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span
            className={`font-display font-bold leading-none tabular-nums ${
              size < 64 ? "text-base" : "text-lg"
            } ${isPrimary ? "text-white" : "text-neutral-900"}`}
          >
            {pct}%
          </span>
        </div>
      </div>

      <div className="min-w-0">
        <p
          className={`font-display text-xs font-semibold uppercase tracking-[0.12em] ${
            isPrimary ? "text-white" : "text-neutral-700"
          }`}
        >
          {label}
        </p>
        <p
          className={`mt-0.5 font-display font-bold leading-tight tabular-nums ${
            size < 58 ? "text-lg" : "text-xl"
          } ${isPrimary ? "text-white" : "text-neutral-900"}`}
        >
          {sublabel}
        </p>
      </div>
    </div>
  );
}

export interface CorridorBranchCoverage {
  name: string;
  isMain?: boolean;
  instructorCount: number;
}

export interface CorridorMetric {
  id: string;
  code: string;
  name: string;
  branches: readonly string[];
  branchCoverage?: readonly CorridorBranchCoverage[];
  siswaCount: number;
  instrukturCount: number;
  coveredBranchesCount?: number;
  whatsapp: string;
}

/**
 * Compact Surabaya 2-Corridor operational pulse widget for Admin & Portal Hub.
 * Displays explicit student share denominators, hub markers, per-branch
 * instructor coverage pills (zero orphan dashes on 390px mobile), and >=3:1 bars.
 */
export function CorridorPulseCard({
  corridors,
  title = "Distribusi Koridor Surabaya",
  manageHref,
  className,
}: {
  corridors: readonly CorridorMetric[];
  title?: string;
  manageHref?: string;
  className?: string;
}) {
  const totalSiswa = Math.max(
    1,
    corridors.reduce((sum, c) => sum + c.siswaCount, 0),
  );
  const totalBranches = corridors.reduce((sum, c) => sum + c.branches.length, 0);
  const coveredBranches = corridors.reduce(
    (sum, c) => sum + (c.coveredBranchesCount ?? c.branches.length),
    0,
  );

  return (
    <section
      aria-labelledby="corridor-pulse-heading"
      className={`flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xs ${className ?? ""}`.trim()}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 bg-neutral-50/70 px-5 py-3.5">
        <h2
          id="corridor-pulse-heading"
          className="font-display text-lg font-bold uppercase tracking-[0.02em] text-neutral-900"
        >
          {title}
        </h2>
        <span className="whitespace-nowrap rounded-md border border-primary/30 bg-primary/10 px-2.5 py-1 font-display text-xs font-bold uppercase tracking-wider text-primary-dark">
          2 Koridor · {totalBranches} Cabang
        </span>
      </div>

      <ul className="divide-y divide-neutral-200 px-5">
        {corridors.map((c, idx) => {
          const share = Math.round((c.siswaCount / totalSiswa) * 100);
          const toneBg = idx === 0 ? "bg-primary" : "bg-accent";
          const toneBorder = idx === 0 ? "border-primary" : "border-accent";
          const toneText = idx === 0 ? "text-primary-dark" : "text-accent-dark";
          const coverageNote =
            c.coveredBranchesCount !== undefined
              ? ` (${c.coveredBranchesCount}/${c.branches.length} cabang)`
              : "";
          return (
            <li key={c.id} className="flex flex-col justify-center py-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className={`flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full border-2 bg-white font-display text-xs font-bold ${toneBorder} ${toneText}`}
                  >
                    {c.code}
                  </span>
                  <p className="text-sm font-bold text-neutral-900">
                    {c.name}
                  </p>
                </div>
                <strong
                  className={`flex-shrink-0 font-display text-base font-bold leading-none tabular-nums ${toneText}`}
                >
                  {share}%
                </strong>
              </div>

              <p className="mt-1 pl-8 text-xs font-semibold tabular-nums text-neutral-700">
                {c.siswaCount} / {totalSiswa} siswa · {c.instrukturCount}{" "}
                instruktur{coverageNote}
              </p>

              {/* Student share bar anchored directly beneath student count so it never reads as instructor coverage */}
              <div
                role="img"
                aria-label={`${c.name}: ${c.siswaCount} dari ${totalSiswa} siswa (${share}%)`}
                className="mt-2 ml-8 h-2.5 overflow-hidden rounded-full border border-neutral-600 bg-neutral-200 p-[1px]"
              >
                <div
                  className={`t-bar-fill h-full rounded-full ${toneBg}`}
                  style={{ width: `${Math.max(12, share)}%` }}
                />
              </div>

              <div className="mt-2.5 flex flex-wrap items-center gap-1.5 pl-8 text-xs">
                {c.branchCoverage ? (
                  <>
                    <span className="text-[11px] font-semibold text-neutral-700">
                      Instruktur:
                    </span>
                    {c.branchCoverage.map((bc) => (
                      <span
                        key={bc.name}
                        title={`${bc.name}: ${bc.instructorCount} instruktur`}
                        className={`inline-flex items-center gap-1 whitespace-nowrap rounded-md border px-2 py-0.5 font-medium ${
                          bc.instructorCount > 0
                            ? "border-neutral-300 bg-neutral-50 text-neutral-900"
                            : "border-amber-500 bg-amber-50 text-amber-950"
                        }`}
                      >
                        <span>
                          {bc.name}
                          {bc.isMain ? " ★" : ""}
                        </span>
                        <span className="text-[11px] font-bold tabular-nums opacity-85">
                          · {bc.instructorCount}
                        </span>
                      </span>
                    ))}
                  </>
                ) : (
                  c.branches.map((branch) => (
                    <span
                      key={branch}
                      className="whitespace-nowrap rounded-md border border-neutral-300 bg-neutral-50 px-2 py-0.5 font-semibold text-neutral-800"
                    >
                      {branch}
                    </span>
                  ))
                )}
              </div>
            </li>
          );
        })}
      </ul>

      <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-neutral-200 bg-neutral-50/70 px-5 py-3 text-xs font-medium text-neutral-700">
        <span className="inline-flex flex-wrap items-center gap-x-1.5 gap-y-1">
          <span className="whitespace-nowrap">★ Cabang utama</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span className="rounded border border-amber-500 bg-amber-50 px-1.5 py-0.5 text-[11px] font-bold leading-none text-amber-950">
              0
            </span>
            <span>= belum ada instruktur</span>
          </span>
          <span aria-hidden="true">·</span>
          <span className="whitespace-nowrap tabular-nums">
            {coveredBranches}/{totalBranches} cabang terisi
          </span>
        </span>
        {manageHref ? (
          <Link
            href={manageHref}
            className="inline-flex min-h-11 sm:min-h-9 items-center gap-1 whitespace-nowrap rounded-lg border border-primary bg-white px-3 text-xs font-bold text-primary-dark transition hover:bg-primary hover:text-white"
          >
            Atur Instruktur →
          </Link>
        ) : (
          <span className="whitespace-nowrap text-right font-semibold tabular-nums text-neutral-900">
            {totalSiswa} siswa terdaftar
          </span>
        )}
      </div>
    </section>
  );
}
