/**
 * TransitRouteStepper — Horizontal Surabaya transit-map route line with
 * circular interchange station nodes:
 *   - completed = solid Signal Blue (#1E6FB8) + white checkmark
 *   - active    = double-ringed Signal Blue beacon (never red, avoiding error cues)
 *   - upcoming  = hollow Slate-500 ring (WCAG 1.4.11 >=3:1 boundary contrast)
 *
 * Every station uses a uniform h-8 w-8 node container so labels always share an
 * identical horizontal baseline across desktop and 390px mobile viewports.
 */

export interface TransitStep {
  key: string;
  label: string;
  fullLabel: string;
  sublabel?: string;
}

export interface TransitRouteStepperProps {
  steps: readonly TransitStep[];
  currentIndex: number;
  ariaLabel: string;
  /** Compact variant omits extra sublabels for denser operational headers. */
  compact?: boolean;
  /** When true, marks all steps including currentIndex as completed checkmarks. */
  allCompleted?: boolean;
}

function StepCheckGlyph() {
  return (
    <svg
      className="h-3.5 w-3.5 text-white"
      fill="none"
      stroke="currentColor"
      strokeWidth={3}
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  );
}

export function TransitRouteStepper({
  steps,
  currentIndex,
  ariaLabel,
  compact = false,
  allCompleted = false,
}: TransitRouteStepperProps) {
  const safeIndex = Math.max(0, Math.min(currentIndex, steps.length - 1));
  const fillPercent = allCompleted
    ? 100
    : steps.length > 1
      ? (safeIndex / (steps.length - 1)) * 100
      : 100;
  const insetPercent = 50 / Math.max(1, steps.length);

  return (
    <div className="relative">
      {/* Continuous transit rail anchored precisely between first & last station centers (>=3:1 WCAG 1.4.11) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[14px] h-1 rounded-full bg-neutral-400/80"
        style={{ left: `${insetPercent}%`, right: `${insetPercent}%` }}
      >
        <div
          className="t-bar-fill h-full rounded-full bg-primary"
          style={{ width: `${fillPercent}%` }}
        />
      </div>

      <ol
        aria-label={ariaLabel}
        className="relative grid gap-1 sm:gap-2"
        style={{
          gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))`,
        }}
      >
        {steps.map((step, idx) => {
          const completed = allCompleted || idx < safeIndex;
          const current = !allCompleted && idx === safeIndex;
          const stateText = completed
            ? "selesai"
            : current
              ? "saat ini"
              : "belum";

          return (
            <li
              key={step.key}
              aria-current={current ? "step" : undefined}
              className="flex flex-col items-center text-center"
            >
              <span className="sr-only">
                Tahap {idx + 1}: {step.fullLabel} ({stateText})
              </span>

              {/* Uniform 32px node slot guarantees equal vertical clearance for every label */}
              <div
                aria-hidden="true"
                className="relative flex h-8 w-8 items-center justify-center"
              >
                {current ? (
                  <span className="t-station-pulse absolute inset-0 rounded-full bg-primary/25" />
                ) : null}

                {completed ? (
                  <span className="relative flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-primary shadow-xs">
                    <StepCheckGlyph />
                  </span>
                ) : current ? (
                  <span className="relative flex h-7 w-7 items-center justify-center rounded-full border-[3px] border-primary bg-white font-display text-xs font-bold text-primary-dark shadow-sm ring-2 ring-primary/20">
                    {idx + 1}
                  </span>
                ) : (
                  <span className="relative flex h-7 w-7 items-center justify-center rounded-full border-2 border-neutral-500 bg-white font-display text-xs font-bold text-neutral-700">
                    {idx + 1}
                  </span>
                )}
              </div>

              <span
                aria-hidden="true"
                className={`mt-2 block whitespace-nowrap text-xs leading-tight sm:text-[13px] ${
                  current
                    ? "font-bold text-primary-dark"
                    : completed
                      ? "font-semibold text-neutral-900"
                      : "font-medium text-neutral-700"
                }`}
              >
                {step.label}
              </span>

              {!compact && step.sublabel ? (
                <span
                  aria-hidden="true"
                  className="mt-0.5 hidden text-xs leading-snug text-neutral-700 sm:block"
                >
                  {step.sublabel}
                </span>
              ) : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
