/**
 * Pulung Brand Kit & Design System tokens (`src/lib/ui/tokens.ts`).
 *
 * Programmatic JS/TS mirror of the CSS `@theme` palette in `src/app/globals.css`
 * (for consumers like Clerk `appearance`) plus canonical Tailwind utility sets
 * (`FOCUS_RING`, `SURFACE_RADIUS`) shared across public landing, student app,
 * catalog, auth, and admin back office.
 *
 * Note: `FOCUS_RING.whatsapp` keeps `#075E54` as a static literal so Tailwind
 * v4's content scanner extracts the utility class reliably.
 *
 * Brand contract (DECISIONS.md ADR-004 & docs/design-contract.md):
 *   - Primary blue: #1E6FB8 (hover/dark #185A99, decorative tint #4A8FCE)
 *   - Accent red:   #D22B3A (hover/dark #A8222E) — ONE conversion CTA per
 *                   viewport + PULUNG wordmark on white/neutral-50 plate (~5.06:1 AA)
 *   - WhatsApp:     #075E54 (hover #064A43) — WCAG AAA ~7.67:1 on white
 *   - Forbidden:    #5E4399 (legacy purple), #25D366 (low-contrast WA green)
 */

export const BRAND_COLORS = {
  primary: "#1e6fb8",
  primaryDark: "#185a99",
  primaryLight: "#4a8fce",
  accent: "#d22b3a",
  accentDark: "#a8222e",
  whatsapp: "#075E54",
  whatsappDark: "#064a43",
  surfaceBase: "#f8fafc",
  surfaceCard: "#ffffff",
  inkPrimary: "#0f172a",
  inkSecondary: "#475569",
  inkTertiary: "#64748b",
} as const;

export type FocusSurface = "light" | "primary" | "dark" | "whatsapp";

/**
 * Keyboard-visible focus rings matching each background surface.
 * Includes `focus-visible:ring-*` (verified by accessibility-baseline tests)
 * plus forced-colors outline fallback via global CSS.
 */
export const FOCUS_RING: Record<FocusSurface, string> = {
  light:
    "focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-white",
  primary:
    "focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary",
  dark:
    "focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary-dark",
  whatsapp:
    "focus:outline-none focus-visible:ring-2 focus-visible:ring-[#075E54] focus-visible:ring-offset-2 focus-visible:ring-offset-white",
} as const;

/**
 * Canonical radii aligned with docs/design-contract.md §7.
 * Consumed by `styles.ts` and `auth-provider.tsx`.
 */
export const SURFACE_RADIUS = {
  pill: "rounded-full",
  card: "rounded-2xl",
  cardCompact: "rounded-xl",
  control: "rounded-xl",
  controlCompact: "rounded-lg",
  badge: "rounded-md",
  cssControl: "0.75rem",
} as const;
