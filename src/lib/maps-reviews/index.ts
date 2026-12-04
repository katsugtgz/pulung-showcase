/**
 * maps-reviews — typed query interface over Pulung's real Google Maps
 * reputation, sibling to catalog-data/copy and mirroring their conventions.
 *
 * Data source is the committed `snapshot.json` (SerpAPI
 * google_maps_reviews; refresh manually with
 * `scripts/fetch-maps-reviews.mjs`). Zero network at build or runtime — the
 * landing page renders ratings and reviews fully offline, and the rotating
 * SerpAPI key is never needed to deploy.
 *
 * All numbers are COMPUTED from the snapshot; nothing is hardcoded, and
 * quotes are verbatim (trimmed only) — never rewritten or fabricated.
 */

import snapshotJson from "./snapshot.json";
import type { TestimonialEntry } from "@/lib/copy/types";
import type {
  MapsBranch,
  MapsRatingSummary,
  MapsSnapshot,
} from "./types";

export type {
  MapsBranch,
  MapsBranchRatingSummary,
  MapsRatingSummary,
  MapsReview,
  MapsSnapshot,
} from "./types";

const snapshot = snapshotJson as MapsSnapshot;

/**
 * Aggregate Google Maps rating across all Pulung listings: review-count-
 * weighted average (1 decimal) plus the total review count and per-branch
 * breakdown.
 */
export function getMapsRating(): MapsRatingSummary {
  const branches = snapshot.branches.map(
    ({ slug, label, rating, reviewCount }) => ({
      slug,
      label,
      rating,
      reviewCount,
    }),
  );
  const reviewCount = branches.reduce((sum, b) => sum + b.reviewCount, 0);
  if (reviewCount === 0) {
    return { rating: 0, reviewCount: 0, branches };
  }
  const weighted = branches.reduce(
    (sum, b) => sum + b.rating * b.reviewCount,
    0,
  );
  return {
    rating: Math.round((weighted / reviewCount) * 10) / 10,
    reviewCount,
    branches,
  };
}

const TESTIMONIAL_COUNT = 6;
const MIN_EDITORIAL_LENGTH = 55;
const MAX_EDITORIAL_LENGTH = 290;

interface Candidate {
  slug: string;
  label: string;
  author: string;
  quote: string;
  /** Index of the review within its branch's snapshot array — stable id. */
  reviewIndex: number;
  score: number;
}

function normalizePrefix(quote: string): string {
  return quote
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .slice(0, 28);
}

/**
 * Score 5-star verbatim reviews for editorial clarity without altering text:
 * prefers concise, substantive quotes (55–290 chars) that fit cleanly in cards
 * without truncation, and ranks by clarity. (Guarantee-wording "dijamin"
 * quotes are excluded earlier in `candidatesFor`.)
 */
function editorialScore(quote: string): number {
  let score = 0;
  const len = quote.length;
  if (len >= MIN_EDITORIAL_LENGTH && len <= MAX_EDITORIAL_LENGTH) {
    score += 1000;
    // Prefer balanced medium-length quotes (~140–240 chars)
    score += 300 - Math.abs(len - 180);
  } else if (len > MAX_EDITORIAL_LENGTH) {
    score += 200 - Math.min(len - MAX_EDITORIAL_LENGTH, 200);
  } else {
    score += len;
  }
  if (/(.)\1{3,}/.test(quote)) score -= 400; // repeated stretched letters like "buuuuuaik"
  return score;
}

/**
 * 5-star reviews with a non-empty quote, excluding guarantee wording
 * ("dijamin"), ranked for balanced editorial readability.
 */
function candidatesFor(branch: MapsBranch): Candidate[] {
  const candidates: Candidate[] = [];
  for (const [reviewIndex, review] of branch.reviews.entries()) {
    const quote = review.snippet.trim();
    if (review.rating !== 5 || quote.length === 0 || /dijamin/i.test(quote)) {
      continue;
    }
    candidates.push({
      slug: branch.slug,
      label: branch.label,
      author: review.author,
      quote,
      reviewIndex,
      score: editorialScore(quote),
    });
  }
  return candidates.sort((a, b) => b.score - a.score);
}

/**
 * Six curated real Google reviews as landing testimonials: the clearest
 * verbatim 5-star quote from every branch first (each cabang represented),
 * then the next clearest distinct quotes across branches (deduplicating
 * near-identical templated prefixes so cards never look copy-pasted).
 */
export function getMapsTestimonials(): TestimonialEntry[] {
  const perBranch = snapshot.branches.map(candidatesFor);
  const picked: Candidate[] = [];
  const seenPrefixes = new Set<string>();

  for (const list of perBranch) {
    const best = list.find((c) => !seenPrefixes.has(normalizePrefix(c.quote))) ?? list[0];
    if (best) {
      picked.push(best);
      seenPrefixes.add(normalizePrefix(best.quote));
    }
  }

  const pickedIds = new Set(picked.map((c) => `${c.slug}-${c.reviewIndex}`));
  const rest = perBranch
    .flat()
    .filter((c) => !pickedIds.has(`${c.slug}-${c.reviewIndex}`))
    .sort((a, b) => b.score - a.score);

  for (const candidate of rest) {
    if (picked.length >= TESTIMONIAL_COUNT) break;
    const prefix = normalizePrefix(candidate.quote);
    if (seenPrefixes.has(prefix)) continue;
    picked.push(candidate);
    seenPrefixes.add(prefix);
  }

  return picked.map((c) => ({
    id: `maps-${c.slug}-${c.reviewIndex}`,
    name: c.author,
    quote: c.quote,
    context: `Ulasan Google — cabang ${c.label}`,
  }));
}
