/**
 * SurabayaTransitMap — True 0°/45°/90° octilinear schematic transit-map of
 * Pulung's 5 Surabaya branches across 2 geographically faithful corridors:
 *   - Koridor A (MERR / Selatan — Signal Blue #1E6FB8, Eastern N->S MERR Spine -> SE Airport):
 *       Pandugo (north MERR) --90° S--> Gunung Anyar ★ (mid-south MERR hub)
 *       --45° SE--> Juanda (southeast Area Juanda)
 *   - Koridor B (Manyar / Pusat — Signal Red #D22B3A, Central -> East):
 *       Pucang (west/central) --0° E--> 45° NE --0° E--> Manyar ★ (east-central hub)
 *
 * Supports optional two-way station selection (`onSelectBranch`) with clear
 * tactile button affordances on `/sign-up`, while keeping static map labels
 * flat and architectural on `/sign-in` and `/dashboard`.
 */

export interface SurabayaTransitMapProps {
  /** Optional branch id to highlight as the active station beacon. */
  activeBranchId?: string;
  /** Optional interactive callback invoked when a station pill is clicked/activated. */
  onSelectBranch?: (branchId: string) => void;
  /** Optional card title displayed above the legend (e.g., on Portal Hub). */
  headerTitle?: string;
  /** Tailors visual framing for Sign-In, Sign-Up, or Portal Hub. */
  context?: "sign-in" | "sign-up" | "network";
  /** Compact height ratio for dashboard cards vs showcase ratio for auth panels. */
  variant?: "showcase" | "compact";
  /** Optional caption shown in the bottom bar of the schematic card. */
  footerLeft?: string;
  footerRight?: string;
  className?: string;
}

interface StationPoint {
  id: string;
  label: string;
  mobileLabel: string;
  x: number;
  y: number;
  pillX: number;
  pillY: number;
  pillW: number;
  tickX1: number;
  tickY1: number;
  tickX2: number;
  tickY2: number;
  corridor: "A" | "B";
  isMain?: boolean;
}

const PILL_H = 32;

const STATIONS: readonly StationPoint[] = [
  // Koridor B (Crimson — Central to East: Pucang -> 45° NE -> Manyar ★)
  {
    id: "pucang",
    label: "PUCANG",
    mobileLabel: "Pucang",
    x: 118,
    y: 108,
    pillX: 56,
    pillY: 46,
    pillW: 124,
    tickX1: 118,
    tickY1: 78,
    tickX2: 118,
    tickY2: 96,
    corridor: "B",
  },
  {
    id: "manyar",
    label: "MANYAR ★",
    mobileLabel: "Manyar ★",
    x: 334,
    y: 76,
    pillX: 262,
    pillY: 14,
    pillW: 144,
    tickX1: 334,
    tickY1: 46,
    tickX2: 334,
    tickY2: 59,
    corridor: "B",
    isMain: true,
  },
  // Koridor A (Signal Blue — Eastern N->S MERR Spine -> 45° SE into Area Juanda)
  {
    id: "pandugo",
    label: "PANDUGO",
    mobileLabel: "Pandugo",
    x: 428,
    y: 92,
    pillX: 446,
    pillY: 76,
    pillW: 114,
    tickX1: 440,
    tickY1: 92,
    tickX2: 446,
    tickY2: 92,
    corridor: "A",
  },
  {
    id: "gunung-anyar",
    label: "GUNUNG ANYAR ★",
    mobileLabel: "Gunung Anyar ★",
    x: 428,
    y: 164,
    pillX: 204,
    pillY: 148,
    pillW: 182,
    tickX1: 386,
    tickY1: 164,
    tickX2: 410,
    tickY2: 164,
    corridor: "A",
    isMain: true,
  },
  {
    id: "juanda",
    label: "JUANDA",
    mobileLabel: "Juanda",
    x: 488,
    y: 224,
    pillX: 334,
    pillY: 208,
    pillW: 116,
    tickX1: 450,
    tickY1: 224,
    tickX2: 476,
    tickY2: 224,
    corridor: "A",
  },
];

const BRANCH_META: Record<string, { name: string; corridor: "A" | "B" }> = {
  juanda: { name: "Juanda", corridor: "A" },
  "gunung-anyar": { name: "Gunung Anyar", corridor: "A" },
  pandugo: { name: "Pandugo", corridor: "A" },
  manyar: { name: "Manyar", corridor: "B" },
  pucang: { name: "Pucang", corridor: "B" },
};

function getContextIndicator(
  context: NonNullable<SurabayaTransitMapProps["context"]>,
  activeBranchId?: string,
): { label: string; dotClass: string } {
  const branch = activeBranchId ? BRANCH_META[activeBranchId] : undefined;
  const corridorDot =
    branch?.corridor === "B" ? "bg-accent" : "bg-primary";

  if (context === "sign-in") {
    return {
      label: branch ? `Rute Aktif · ${branch.name}` : "Jaringan Aktif · 5 Cabang",
      dotClass: branch ? corridorDot : "bg-emerald-700",
    };
  }
  if (context === "sign-up") {
    return {
      label: branch
        ? `Dipilih · ${branch.name}`
        : "Pilih 1 Cabang",
      dotClass: corridorDot,
    };
  }
  return {
    label: "Jaringan Aktif · 2 Koridor",
    dotClass: "bg-emerald-700",
  };
}

function StationNode({
  station,
  isHighlighted,
}: {
  station: StationPoint;
  isHighlighted: boolean;
}) {
  const isCorridorB = station.corridor === "B";
  const ringColor = isCorridorB ? "#D22B3A" : "#1E6FB8";
  const outerR = station.isMain ? 12.5 : 9.5;

  return (
    <g transform={`translate(${station.x}, ${station.y})`}>
      {isHighlighted ? (
        <>
          <circle
            cx={0}
            cy={0}
            r={23}
            fill={ringColor}
            className="t-station-pulse"
          />
          <circle
            cx={0}
            cy={0}
            r={18.5}
            fill="#FFFFFF"
            stroke={ringColor}
            strokeWidth={2.8}
          />
        </>
      ) : null}
      {station.isMain && !isHighlighted ? (
        <circle
          cx={0}
          cy={0}
          r={16.5}
          fill="#FFFFFF"
          stroke={ringColor}
          strokeWidth={1.8}
        />
      ) : null}
      <circle
        cx={0}
        cy={0}
        r={outerR}
        fill={isHighlighted ? ringColor : "#FFFFFF"}
        stroke={isHighlighted ? "#FFFFFF" : ringColor}
        strokeWidth={3.6}
      />
      <circle
        cx={0}
        cy={0}
        r={station.isMain || isHighlighted ? 4.5 : 3.5}
        fill={isHighlighted ? "#FFFFFF" : ringColor}
      />
    </g>
  );
}

/** Crisp >=13px mobile schematic using true N->S MERR order and unified corridor labels. */
function MobileCorridorSchematic({
  activeBranchId,
  onSelectBranch,
}: {
  activeBranchId?: string;
  onSelectBranch?: (branchId: string) => void;
}) {
  const corridorA = STATIONS.filter((s) => s.corridor === "A");
  const corridorB = STATIONS.filter((s) => s.corridor === "B");

  function renderStationRow(st: StationPoint, tone: "primary" | "accent") {
    const active = activeBranchId === st.id;
    const borderCls = tone === "accent" ? "border-accent" : "border-primary";
    const ringCls =
      tone === "accent" ? "ring-accent/25" : "ring-primary/25";
    const dotBgCls = tone === "accent" ? "bg-accent" : "bg-primary";
    const activeTextCls =
      tone === "accent" ? "text-accent-dark" : "text-primary-dark";
    const badgeCls =
      tone === "accent"
        ? "bg-accent/10 text-accent-dark"
        : "bg-primary/10 text-primary-dark";

    const content = (
      <>
        <span
          aria-hidden="true"
          className={`absolute -left-[22px] flex items-center justify-center rounded-full border-[3px] ${borderCls} bg-white ${
            st.isMain ? `h-4 w-4 ring-2 ${ringCls}` : "h-3.5 w-3.5"
          }`}
        >
          {st.isMain ? (
            <span className={`h-1.5 w-1.5 rounded-full ${dotBgCls}`} />
          ) : null}
        </span>
        <span
          className={`text-[13px] leading-snug ${
            active
              ? `font-bold ${activeTextCls}`
              : "font-semibold text-neutral-900"
          }`}
        >
          {st.mobileLabel}
        </span>
        {active ? (
          <span
            className={`rounded px-1.5 py-0.5 text-xs font-bold ${badgeCls}`}
          >
            Dipilih
          </span>
        ) : null}
      </>
    );

    if (onSelectBranch) {
      return (
        <li key={st.id} className="relative">
          <button
            type="button"
            onClick={() => onSelectBranch(st.id)}
            aria-pressed={active}
            className="flex min-h-9 w-full items-center justify-between gap-2 rounded-lg text-left transition hover:opacity-80"
          >
            {content}
          </button>
        </li>
      );
    }

    return (
      <li
        key={st.id}
        className="relative flex items-center justify-between gap-2"
      >
        {content}
      </li>
    );
  }

  return (
    <div
      aria-label="Skema koridor cabang Pulung Surabaya (tampilan ringkas)"
      className="flex flex-col gap-3.5 rounded-xl border border-neutral-200 bg-neutral-50 p-3.5 sm:hidden"
    >
      <div>
        <p className="mb-2 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary-dark">
          <span
            aria-hidden="true"
            className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-primary font-display text-[10px] font-bold text-white"
          >
            A
          </span>
          Koridor A — MERR / Selatan
        </p>
        <ol className="relative ml-2.5 flex flex-col gap-2.5 border-l-[3px] border-primary pl-4">
          {corridorA.map((st) => renderStationRow(st, "primary"))}
        </ol>
      </div>

      <div className="border-t border-neutral-200 pt-3">
        <p className="mb-2 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-accent-dark">
          <span
            aria-hidden="true"
            className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-accent font-display text-[10px] font-bold text-white"
          >
            B
          </span>
          Koridor B — Manyar / Pusat
        </p>
        <ol className="relative ml-2.5 flex flex-col gap-2.5 border-l-[3px] border-accent pl-4">
          {corridorB.map((st) => renderStationRow(st, "accent"))}
        </ol>
      </div>
    </div>
  );
}

function InteractiveStationPlate({
  station: st,
  corridorColor,
  isHighlighted,
}: {
  station: StationPoint;
  corridorColor: string;
  isHighlighted: boolean;
}) {
  const pillBg = isHighlighted ? corridorColor : "#FFFFFF";
  const pillText = isHighlighted ? "#FFFFFF" : "#0F172A";
  return (
    <>
      {!isHighlighted ? (
        <rect
          x={st.pillX}
          y={st.pillY + 2.5}
          width={st.pillW}
          height={PILL_H}
          rx={7}
          fill="#0F172A"
          opacity={0.1}
        />
      ) : null}
      <rect
        x={st.pillX}
        y={st.pillY}
        width={st.pillW}
        height={PILL_H}
        rx={7}
        fill={pillBg}
        stroke={isHighlighted ? "#FFFFFF" : "#64748B"}
        strokeWidth={isHighlighted ? 2 : 1.5}
      />
      {!isHighlighted ? (
        <rect
          x={st.pillX + 1.5}
          y={st.pillY + 1.5}
          width={5}
          height={PILL_H - 3}
          rx={3}
          fill={corridorColor}
        />
      ) : (
        <rect
          x={st.pillX - 2}
          y={st.pillY - 2}
          width={st.pillW + 4}
          height={PILL_H + 4}
          rx={9}
          fill="none"
          stroke={corridorColor}
          strokeWidth={2}
        />
      )}
      {isHighlighted ? (
        <path
          d={`M ${st.pillX + 10} ${st.pillY + 16.5} L ${st.pillX + 13.5} ${st.pillY + 20} L ${st.pillX + 20} ${st.pillY + 12.5}`}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={2.4}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : null}
      <text
        x={
          isHighlighted
            ? st.pillX + 22 + (st.pillW - 24) / 2
            : st.pillX + 7 + (st.pillW - 8) / 2
        }
        y={st.pillY + 21.5}
        textAnchor="middle"
        fill={pillText}
        fontSize="15"
        fontWeight="700"
        letterSpacing="0.03em"
        fontFamily="var(--font-barlow), Arial Narrow, sans-serif"
      >
        {st.label}
      </text>
    </>
  );
}

function StaticStationPlate({
  station: st,
  corridorColor,
}: {
  station: StationPoint;
  corridorColor: string;
}) {
  return (
    <>
      <rect
        x={st.pillX}
        y={st.pillY}
        width={st.pillW}
        height={PILL_H}
        rx={5}
        fill="#FFFFFF"
        stroke="#CBD5E1"
        strokeWidth={1.2}
      />
      <rect
        x={st.pillX + 1}
        y={st.pillY + 1}
        width={4.5}
        height={PILL_H - 2}
        rx={3}
        fill={corridorColor}
      />
      <text
        x={st.pillX + 6 + (st.pillW - 6) / 2}
        y={st.pillY + 21.5}
        textAnchor="middle"
        fill="#0F172A"
        fontSize="16"
        fontWeight="700"
        letterSpacing="0.03em"
        fontFamily="var(--font-barlow), Arial Narrow, sans-serif"
      >
        {st.label}
      </text>
    </>
  );
}

function StationPlateItem({
  station: st,
  isHighlighted,
  onSelectBranch,
}: {
  station: StationPoint;
  isHighlighted: boolean;
  onSelectBranch?: (branchId: string) => void;
}) {
  const corridorColor = st.corridor === "B" ? "#D22B3A" : "#1E6FB8";
  const interactiveProps = onSelectBranch
    ? {
        role: "button" as const,
        tabIndex: 0,
        "aria-label": `Pilih Cabang ${st.mobileLabel}`,
        "aria-pressed": isHighlighted,
        className: "cursor-pointer outline-none",
        onClick: () => onSelectBranch(st.id),
        onKeyDown: (e: React.KeyboardEvent<SVGGElement>) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onSelectBranch(st.id);
          }
        },
      }
    : {};

  return (
    <g {...interactiveProps}>
      <line
        x1={st.tickX1}
        y1={st.tickY1}
        x2={st.tickX2}
        y2={st.tickY2}
        stroke={corridorColor}
        strokeWidth={isHighlighted ? 2.6 : 1.8}
        opacity={isHighlighted ? 1 : 0.9}
      />
      <StationNode station={st} isHighlighted={isHighlighted} />
      {onSelectBranch ? (
        <InteractiveStationPlate
          station={st}
          corridorColor={corridorColor}
          isHighlighted={isHighlighted}
        />
      ) : (
        <StaticStationPlate station={st} corridorColor={corridorColor} />
      )}
    </g>
  );
}

function DesktopCorridorSvg({
  activeBranchId,
  onSelectBranch,
  aspectCls,
}: {
  activeBranchId?: string;
  onSelectBranch?: (branchId: string) => void;
  aspectCls: string;
}) {
  return (
    <div
      className={`relative hidden w-full overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50 sm:block ${aspectCls}`}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 640 282"
        role="img"
        aria-label="Peta skematis jaringan 5 cabang Kursus Mengemudi Pulung di 2 koridor Surabaya: Koridor A MERR (Pandugo, Gunung Anyar, Juanda) dan Koridor B Manyar (Pucang, Manyar)"
        className="block h-full w-full"
      >
        <rect width="640" height="282" fill="#F8FAFC" />

        <g stroke="#E2E8F0" strokeWidth="1">
          {[64, 128, 192, 256, 320, 384, 448, 512, 576].map((x) => (
            <line key={`gx-${x}`} x1={x} y1={0} x2={x} y2={282} />
          ))}
          {[47, 94, 141, 188, 235].map((y) => (
            <line key={`gy-${y}`} x1={0} y1={y} x2={640} y2={y} />
          ))}
        </g>

        <text
          x="18"
          y="23"
          fill="#334155"
          fontSize="14.5"
          fontWeight="700"
          letterSpacing="0.08em"
          fontFamily="var(--font-barlow), Arial Narrow, sans-serif"
        >
          SURABAYA PUSAT
        </text>
        <text
          x="622"
          y="23"
          textAnchor="end"
          fill="#334155"
          fontSize="14.5"
          fontWeight="700"
          letterSpacing="0.08em"
          fontFamily="var(--font-barlow), Arial Narrow, sans-serif"
        >
          SURABAYA TIMUR
        </text>
        <g aria-hidden="true" transform="translate(18, 166)">
          <path d="M8 2 L14 14 L8 11 L2 14 Z" fill="#1E6FB8" />
          <text
            x="20"
            y="13"
            fill="#334155"
            fontSize="13.5"
            fontWeight="700"
            letterSpacing="0.08em"
            fontFamily="var(--font-barlow), Arial Narrow, sans-serif"
          >
            UTARA
          </text>
        </g>
        <text
          x="18"
          y="268"
          fill="#334155"
          fontSize="14.5"
          fontWeight="700"
          letterSpacing="0.08em"
          fontFamily="var(--font-barlow), Arial Narrow, sans-serif"
        >
          SURABAYA SELATAN
        </text>
        <text
          x="622"
          y="268"
          textAnchor="end"
          fill="#334155"
          fontSize="14.5"
          fontWeight="700"
          letterSpacing="0.08em"
          fontFamily="var(--font-barlow), Arial Narrow, sans-serif"
        >
          BANDARA / SIDOARJO
        </text>

        <path
          d="M 334 76 L 418 76 Q 428 76 428 86 L 428 92"
          fill="none"
          stroke="#64748B"
          strokeWidth="3.2"
          strokeDasharray="6 5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Crisp white-rimmed Indonesian route-shield capsules positioned clear of bends & station labels */}
        <g aria-hidden="true">
          <rect
            x="78"
            y="126"
            width="104"
            height="24"
            rx="12"
            fill="#FFFFFF"
            stroke="#D22B3A"
            strokeWidth="1.4"
          />
          <circle cx="91" cy="138" r="9" fill="#D22B3A" />
          <text
            x="91"
            y="142"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="11.5"
            fontWeight="800"
            fontFamily="var(--font-barlow), Arial Narrow, sans-serif"
          >
            B
          </text>
          <text
            x="106"
            y="142.5"
            fill="#0F172A"
            fontSize="12.5"
            fontWeight="700"
            letterSpacing="0.06em"
            fontFamily="var(--font-barlow), Arial Narrow, sans-serif"
          >
            JL. MANYAR
          </text>

          <rect
            x="448"
            y="122"
            width="92"
            height="24"
            rx="12"
            fill="#FFFFFF"
            stroke="#1E6FB8"
            strokeWidth="1.4"
          />
          <circle cx="461" cy="134" r="9" fill="#1E6FB8" />
          <text
            x="461"
            y="138"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="11.5"
            fontWeight="800"
            fontFamily="var(--font-barlow), Arial Narrow, sans-serif"
          >
            A
          </text>
          <text
            x="476"
            y="138.5"
            fill="#0F172A"
            fontSize="12.5"
            fontWeight="700"
            letterSpacing="0.06em"
            fontFamily="var(--font-barlow), Arial Narrow, sans-serif"
          >
            JL. MERR
          </text>
        </g>

        <path
          d="M 118 108 L 194 108 L 226 76 L 334 76"
          fill="none"
          stroke="#D22B3A"
          strokeWidth="12"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 118 108 L 194 108 L 226 76 L 334 76"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2"
          strokeDasharray="9 8"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.72"
        />

        <path
          d="M 428 92 L 428 164 L 488 224"
          fill="none"
          stroke="#1E6FB8"
          strokeWidth="12"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 428 92 L 428 164 L 488 224"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2"
          strokeDasharray="9 8"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.72"
        />

        {STATIONS.map((st) => (
          <StationPlateItem
            key={st.id}
            station={st}
            isHighlighted={activeBranchId === st.id}
            onSelectBranch={onSelectBranch}
          />
        ))}
      </svg>
    </div>
  );
}

export function SurabayaTransitMap({
  activeBranchId,
  onSelectBranch,
  headerTitle,
  context = "network",
  variant = "showcase",
  footerLeft = "Koridor A (MERR) & Koridor B (Manyar)",
  footerRight = "★ Cabang Utama = Registrasi & Uji",
  className,
}: SurabayaTransitMapProps) {
  const aspectCls =
    variant === "compact" ? "aspect-[16/6.8]" : "aspect-[16/7.4]";
  const ctx = getContextIndicator(context, activeBranchId);

  return (
    <figure
      className={`flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white p-3.5 text-neutral-900 shadow-sm sm:p-5 ${className ?? ""}`.trim()}
    >
      {headerTitle ? (
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2 border-b border-neutral-200 pb-2.5">
          <div>
            <p className="font-display text-xs font-semibold uppercase tracking-[0.14em] text-primary-dark">
              Peta Koridor Operasional
            </p>
            <h2 className="mt-0.5 font-display text-2xl font-bold uppercase leading-tight tracking-[0.01em] text-neutral-900">
              {headerTitle}
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-700">
            <span
              aria-hidden="true"
              className={`h-2 w-2 rounded-full ${ctx.dotClass}`}
            />
            {ctx.label}
          </span>
        </div>
      ) : null}

      {/* Unified A-then-B corridor legend order kept cleanly on one row */}
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-x-2.5 gap-y-1.5 px-0.5">
        <div className="hidden flex-wrap items-center gap-x-3 gap-y-1 sm:flex">
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-display text-xs font-bold uppercase tracking-wider text-primary-dark">
            <span
              aria-hidden="true"
              className="h-2.5 w-3.5 rounded-full bg-primary"
            />
            Koridor A · MERR
          </span>
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-display text-xs font-bold uppercase tracking-wider text-accent-dark">
            <span
              aria-hidden="true"
              className="h-2.5 w-3.5 rounded-full bg-accent"
            />
            Koridor B · Manyar
          </span>
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-display text-xs font-semibold uppercase tracking-wider text-neutral-700">
            <span
              aria-hidden="true"
              className="w-3.5 border-t-2 border-dashed border-neutral-500"
            />
            Lintas Koridor
          </span>
        </div>

        {!headerTitle ? (
          <>
            <span className="font-display text-sm font-bold uppercase tracking-wider text-neutral-900 sm:hidden">
              Jaringan Cabang Surabaya
            </span>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-neutral-700">
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full ${ctx.dotClass}`}
              />
              {ctx.label}
            </span>
          </>
        ) : null}
      </div>

      {/* Dedicated >=13px mobile schematic */}
      <MobileCorridorSchematic
        activeBranchId={activeBranchId}
        onSelectBranch={onSelectBranch}
      />

      {/* True 0°/45°/90° octilinear Surabaya 2-corridor SVG schematic (sm+) */}
      <DesktopCorridorSvg
        activeBranchId={activeBranchId}
        onSelectBranch={onSelectBranch}
        aspectCls={aspectCls}
      />

      <figcaption className="mt-2.5 flex flex-wrap items-center justify-between gap-2 px-0.5 text-xs font-semibold text-neutral-700">
        <span>{footerLeft}</span>
        <span className="whitespace-nowrap rounded-md border border-neutral-300 bg-neutral-100 px-2 py-0.5 font-display text-xs font-bold uppercase tracking-wider text-neutral-800">
          {footerRight}
        </span>
      </figcaption>
    </figure>
  );
}
