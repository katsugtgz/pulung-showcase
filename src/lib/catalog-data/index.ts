/**
 * catalog-data — typed query interface over the business data source of truth.
 *
 * UI and other modules MUST consume data through these functions; the raw data
 * constants live in `data.ts` and are intentionally not re-exported here.
 * `*ById` lookups throw a TypeError on unknown ids so callers can surface a
 * 404 (e.g. via next/navigation `notFound()`).
 */

import {
  branches,
  clusters,
  packages,
  socialPosts,
} from "./data";
import type {
  Branch,
  Cluster,
  ClusterRegionParts,
  Package,
  SocialPost,
} from "./types";

export type {
  Branch,
  Cluster,
  ClusterRegionParts,
  Package,
  SocialPost,
  SocialPlatform,
  TransmissionType,
} from "./types";

function findById<T extends { id: string }>(
  items: readonly T[],
  id: string,
  kind: string,
): T {
  for (const item of items) {
    if (item.id === id) return item;
  }
  throw new TypeError(`Unknown ${kind} id: ${id}`);
}

export function getPackages(): Package[] {
  return [...packages];
}

export function getPackageById(id: string): Package {
  return findById(packages, id, "package");
}

export function getClusters(): Cluster[] {
  return [...clusters];
}

export function getClusterById(id: string): Cluster {
  return findById(clusters, id, "cluster");
}

export function getBranches(): Branch[] {
  return [...branches];
}

export function getBranchById(id: string): Branch {
  return findById(branches, id, "branch");
}

export function getBranchesByCluster(clusterId: string): Branch[] {
  return branches.filter((b) => b.clusterId === clusterId);
}

export function getBranchCluster(branchId: string): Cluster {
  const branch = getBranchById(branchId);
  return getClusterById(branch.clusterId);
}

export function getSocialPosts(): SocialPost[] {
  return [...socialPosts];
}

/**
 * Split a cluster `region` label such as
 * `"Surabaya Selatan & Timur (MERR / Rungkut / Juanda)"` into its base
 * title and middle-dot-separated area list.
 */
export function splitClusterRegion(region: string): ClusterRegionParts {
  const trimmed = region.trim();
  const match = /^([^(]+?)\s*\(([^)]+)\)$/.exec(trimmed);
  if (!match) {
    return { title: trimmed };
  }
  const areas = match[2]
    .split(/[/,]/)
    .map((part) => part.trim())
    .filter(Boolean)
    .join(" · ");
  return areas ? { title: match[1].trim(), areas } : { title: match[1].trim() };
}
