/**
 * Composable semantic class builders for Pulung UI (`src/lib/ui/styles.ts`).
 *
 * Deep module interface: callers pick semantic variants/sizes rather than
 * repeating raw Tailwind color/focus/touch-target classes across 20+ routes.
 * Borders on interactive light controls use neutral-500 (#64748b, 4.76:1) to
 * satisfy WCAG 2.1 SC 1.4.11 (3:1 non-text contrast).
 */

import { FOCUS_RING, SURFACE_RADIUS, type FocusSurface } from "./tokens";

export type ButtonVariant =
  | "primary"
  | "accent"
  | "accent-on-primary"
  | "secondary"
  | "outline"
  | "outline-on-primary"
  | "inverted"
  | "whatsapp"
  | "danger"
  | "danger-outline"
  | "destructive-outline"
  | "ghost";

export type ButtonSize = "xs" | "sm" | "md" | "lg";

const BUTTON_BASE =
  "inline-flex items-center justify-center gap-2 font-semibold transition duration-200 not-disabled:active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100 disabled:cursor-not-allowed disabled:opacity-50";

const BUTTON_SIZES: Record<ButtonSize, string> = {
  xs: `min-h-11 sm:min-h-9 ${SURFACE_RADIUS.controlCompact} px-3 py-1.5 text-xs sm:px-3.5 sm:text-[13px]`,
  sm: `min-h-11 sm:min-h-9 ${SURFACE_RADIUS.controlCompact} px-3.5 py-2 text-sm sm:text-[13px]`,
  md: `min-h-11 ${SURFACE_RADIUS.control} px-5 py-2.5 text-sm`,
  lg: `min-h-12 ${SURFACE_RADIUS.control} px-6 py-3.5 text-base font-bold`,
};

const BUTTON_VARIANTS: Record<
  ButtonVariant,
  { style: string; focus: FocusSurface }
> = {
  primary: {
    style: "bg-primary text-white shadow-xs not-disabled:hover:bg-primary-dark",
    focus: "light",
  },
  accent: {
    style:
      "bg-accent text-white shadow-sm shadow-accent/25 not-disabled:hover:bg-accent-dark",
    focus: "light",
  },
  "accent-on-primary": {
    /*
     * Crisp 2px white plate border separates iso-luminant red (#D22B3A) from
     * blue (#1E6FB8), guaranteeing >5:1 adjacent boundary contrast (WCAG 1.4.11).
     */
    style:
      "border-2 border-white bg-accent text-white shadow-lg shadow-primary-dark/35 not-disabled:hover:bg-accent-dark",
    focus: "primary",
  },
  secondary: {
    style:
      "border border-neutral-500 bg-neutral-100 text-neutral-900 not-disabled:hover:bg-neutral-200",
    focus: "light",
  },
  outline: {
    style:
      "border border-neutral-500 bg-white text-neutral-800 not-disabled:hover:border-primary not-disabled:hover:bg-primary/5 not-disabled:hover:text-primary-dark",
    focus: "light",
  },
  "outline-on-primary": {
    style:
      "border-2 border-white/85 bg-transparent text-white not-disabled:hover:border-white not-disabled:hover:bg-primary-dark/60",
    focus: "primary",
  },
  inverted: {
    style: "bg-white text-primary-dark shadow-xs not-disabled:hover:bg-neutral-100",
    focus: "primary",
  },
  whatsapp: {
    style: "bg-[#075E54] text-white shadow-xs not-disabled:hover:bg-[#064a43]",
    focus: "whatsapp",
  },
  danger: {
    style: "bg-accent text-white shadow-xs not-disabled:hover:bg-accent-dark",
    focus: "light",
  },
  "danger-outline": {
    style:
      "border border-accent bg-white text-accent-dark not-disabled:hover:bg-accent not-disabled:hover:text-white",
    focus: "light",
  },
  "destructive-outline": {
    style:
      "border border-neutral-500 bg-white text-neutral-800 not-disabled:hover:border-accent not-disabled:hover:bg-red-50 not-disabled:hover:text-accent-dark not-disabled:active:bg-red-100",
    focus: "light",
  },
  ghost: {
    style:
      "bg-transparent text-neutral-700 not-disabled:hover:bg-neutral-100 not-disabled:hover:text-neutral-900",
    focus: "light",
  },
};

export function buttonClasses(options?: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  focusSurface?: FocusSurface;
  fullWidth?: boolean;
  className?: string;
}): string {
  const variant = options?.variant ?? "primary";
  const size = options?.size ?? "md";
  const spec = BUTTON_VARIANTS[variant];
  const focus = FOCUS_RING[options?.focusSurface ?? spec.focus];
  return [
    BUTTON_BASE,
    BUTTON_SIZES[size],
    spec.style,
    focus,
    options?.fullWidth ? "w-full" : "",
    options?.className ?? "",
  ]
    .filter(Boolean)
    .join(" ");
}

export type BadgeTone =
  | "primary"
  | "accent"
  | "success"
  | "warning"
  | "danger"
  | "neutral"
  | "inverted";

/**
 * WCAG AA (≥4.5:1) semantic status badge classes.
 */
const BADGE_TONES: Record<BadgeTone, string> = {
  primary: "border-primary/45 bg-primary/10 text-primary-dark",
  accent: "border-accent/45 bg-accent/10 text-accent-dark",
  success: "border-emerald-500/70 bg-emerald-50 text-emerald-900",
  warning: "border-amber-500/70 bg-amber-50 text-amber-950",
  danger: "border-red-500/70 bg-red-50 text-red-900",
  neutral: "border-neutral-400 bg-neutral-100 text-neutral-800",
  inverted: "border-white/50 bg-primary-dark text-white",
};

export function badgeClasses(
  tone: BadgeTone = "neutral",
  className?: string,
): string {
  return [
    `inline-flex flex-shrink-0 items-center gap-1.5 whitespace-nowrap ${SURFACE_RADIUS.badge} border px-2.5 py-1 text-[13px] font-semibold leading-none`,
    BADGE_TONES[tone],
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");
}

export type CardVariant =
  | "default"
  | "elevated"
  | "tinted"
  | "warning"
  | "warning-outline"
  | "featured"
  | "interactive";

const CARD_VARIANTS: Record<CardVariant, string> = {
  default: `${SURFACE_RADIUS.card} border border-neutral-200 bg-white shadow-xs`,
  elevated: `${SURFACE_RADIUS.card} border border-neutral-200/90 bg-white shadow-sm`,
  tinted: `${SURFACE_RADIUS.card} border border-primary/25 bg-primary/[0.04]`,
  warning: `${SURFACE_RADIUS.card} border border-amber-300 bg-amber-50/40 shadow-xs`,
  "warning-outline": `${SURFACE_RADIUS.card} border border-amber-300 bg-white shadow-xs`,
  featured: `${SURFACE_RADIUS.card} border-2 border-primary bg-primary-dark text-white shadow-lg shadow-primary/20`,
  interactive: `${SURFACE_RADIUS.card} border border-neutral-200 bg-white shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md motion-reduce:transition-none motion-reduce:hover:translate-y-0`,
};

export function cardClasses(
  variant: CardVariant = "default",
  className?: string,
): string {
  return [CARD_VARIANTS[variant], className ?? ""].filter(Boolean).join(" ");
}

/**
 * Accessible form control styling: ≥44px touch height, ≥16px text on mobile
 * (prevents iOS Safari zoom), neutral-500 border (#64748b = 4.76:1 on white,
 * passing WCAG 1.4.11), and visible focus-visible ring.
 */
export function inputClasses(className?: string): string {
  return [
    `min-h-11 w-full ${SURFACE_RADIUS.controlCompact} border border-neutral-500 bg-white px-3.5 py-2.5 text-base text-neutral-900 placeholder:text-neutral-600 transition sm:text-sm`,
    "not-disabled:hover:border-neutral-700 focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/35",
    "disabled:cursor-not-allowed disabled:border-neutral-300 disabled:bg-neutral-100 disabled:text-neutral-500",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");
}

export function labelClasses(className?: string): string {
  return [
    "mb-1.5 block text-xs font-semibold uppercase tracking-wide text-neutral-700",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");
}
