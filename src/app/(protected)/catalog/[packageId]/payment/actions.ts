"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { bayarQris } from "@/lib/pembayaran-flow";
import { visitorAction } from "@/lib/domain/visitor-store";
import { getCallerUserId } from "@/lib/auth/caller";
import { getMySiswaId } from "@/lib/auth/siswa-id";
import { todayYmd } from "@/lib/format";

/*
 * Server actions untuk layar pembayaran QRIS siswa.
 *
 * Demo note: signed-in Clerk user is mapped via getMySiswaId — in dev that
 * resolves to the seed siswa "siswa-001"; in production it is derived from
 * the Clerk userId. A real siswa-table lookup remains a later epic.
 *
 * Auth: gate the auth() call on NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY (same
 * pattern as /app/kartu/unduh/route.ts) so local dev / build works without
 * Clerk keys. Without Clerk, only `next dev` and the public demo have a caller
 * (see lib/auth/caller.ts); anything else gets the "silakan masuk" error.
 */

const clerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

export type BayarActionResult = { ok: true } | { ok: false; error: string };

/**
 * bayarQrisAction — creates a pending QRIS payment for the calling siswa and
 * advances enrollment when applicable.
 *
 * Authorization: only siswa-role users (or signed-in users without a role —
 * treating a brand-new Clerk user paying for the first time) may pay. Admins
 * are explicitly rejected so an admin session cannot create siswa payments.
 */
export const bayarQrisAction = visitorAction(async function bayarQrisAction(
  packageId: string,
): Promise<BayarActionResult> {
  let userId: string | null = null;
  let role: string | undefined = undefined;
  if (clerkEnabled) {
    const clerkAuth = await auth();
    userId = clerkAuth.userId;
    role = clerkAuth.sessionClaims?.metadata?.role;
  } else {
    userId = await getCallerUserId();
  }
  if (!userId) {
    return { ok: false, error: "Tidak diizinkan: silakan masuk terlebih dahulu." };
  }

  if (role === "admin") {
    return {
      ok: false,
      error: "Admin tidak dapat melakukan pembayaran siswa.",
    };
  }

  if (!packageId || typeof packageId !== "string") {
    return { ok: false, error: "packageId tidak valid." };
  }

  const siswaId = getMySiswaId(userId);
  try {
    bayarQris(siswaId, packageId, todayYmd());
  } catch (err) {
    // Production-only: the clerk-derived siswa id has no row in the siswa
    // table until the prodmigration epic ships (see siswa-id.ts). bayarQris
    // throws "Unknown siswa id" — surface a clear Indonesian message that
    // tells the user to contact admin instead of leaking the synthetic id.
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes("Unknown siswa id")) {
      return {
        ok: false,
        error:
          "Akunmu belum terhubung ke data siswa. Hubungi admin untuk mengaktifkan akunmu.",
      };
    }
    return { ok: false, error: msg };
  }

  revalidatePath(`/catalog/${packageId}/payment`);
  revalidatePath("/app");
  revalidatePath("/admin");

  return { ok: true };
});
