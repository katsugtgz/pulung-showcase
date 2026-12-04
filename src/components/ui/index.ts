/*
 * Clerk-free UI primitives barrel (`@/components/ui`).
 *
 * ADR-002 invariant: Clerk-dependent shells (`portal-header.tsx`,
 * `portal-shell.tsx`, `auth-shell.tsx`) MUST NOT be exported here because the
 * public landing page (`/`) imports `SkipLink`, `SectionHeader`, and
 * `BrandWordmark` through this barrel.
 */
export { BrandWordmark, type BrandWordmarkProps } from "./brand-wordmark";
export {
  SkipLink,
  SectionHeader,
  PageHeader,
  StatusBadge,
  StatTile,
  Callout,
  LiveCallout,
  EmptyState,
  type SectionHeaderProps,
  type PageHeaderProps,
  type StatTileProps,
  type CalloutTone,
  type LiveCalloutProps,
} from "./primitives";
