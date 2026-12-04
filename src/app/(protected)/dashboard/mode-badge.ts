import type { BadgeTone } from "@/lib/ui";

export interface DashboardModeBadge {
  tone: BadgeTone;
  label: string;
}

/**
 * Derive the portal mode/role badge distinguishing demo preview (Clerk off),
 * signed-in with assigned role, and signed-in without a role yet.
 */
export function getDashboardModeBadge(
  clerkEnabled: boolean,
  role?: string,
): DashboardModeBadge {
  if (!clerkEnabled) {
    return { tone: "neutral", label: "Mode: Pratinjau Demo" };
  }
  if (role) {
    return { tone: "primary", label: `Peran: ${role}` };
  }
  return { tone: "warning", label: "Peran: Belum diatur" };
}
