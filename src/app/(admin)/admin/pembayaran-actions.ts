"use server";

import { revalidatePath } from "next/cache";
import { getAdminId, requireAdmin } from "@/lib/auth/caller";
import {
  konfirmasiPembayaran,
  tolakPembayaranFlow,
} from "@/lib/pembayaran-flow";
import { getPembayaranById } from "@/lib/domain";
import { visitorAction } from "@/lib/domain/visitor-store";
import { todayYmd } from "@/lib/format";

/* Server actions untuk konfirmasi / penolakan pembayaran di panel admin. */

export type PembayaranActionResult =
  | { ok: true }
  | { ok: false; error: string };

/**
 * konfirmasiPembayaranAction — memverifikasi pembayaran pending dan
 * memajukan enrollment siswa ke terkonfirmasi.
 */
export const konfirmasiPembayaranAction = visitorAction(async function konfirmasiPembayaranAction(
  pembayaranId: string,
): Promise<PembayaranActionResult> {
  if (!pembayaranId || typeof pembayaranId !== "string") {
    return { ok: false, error: "pembayaranId tidak valid." };
  }
  if (!(await requireAdmin())) {
    return { ok: false, error: "Tidak diizinkan: hanya admin." };
  }

  // Ambil packageId sebelum memanggil flow agar revalidate bisa menargetkan
  // halaman bayar siswa yang sesuai.
  let packageId: string;
  try {
    const p = getPembayaranById(pembayaranId);
    packageId = p.packageId;
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : String(err),
    };
  }

  const adminId = await getAdminId();

  try {
    konfirmasiPembayaran(pembayaranId, adminId, todayYmd());
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : String(err),
    };
  }

  revalidatePath("/admin");
  revalidatePath("/app");
  revalidatePath(`/catalog/${packageId}/payment`);

  return { ok: true };
});

/**
 * tolakPembayaranAction — menolak pembayaran pending. Enrollment siswa tidak
 * diubah; siswa dapat mencoba kembali dengan membuat pembayaran baru.
 */
export const tolakPembayaranAction = visitorAction(async function tolakPembayaranAction(
  pembayaranId: string,
): Promise<PembayaranActionResult> {
  if (!pembayaranId || typeof pembayaranId !== "string") {
    return { ok: false, error: "pembayaranId tidak valid." };
  }
  if (!(await requireAdmin())) {
    return { ok: false, error: "Tidak diizinkan: hanya admin." };
  }

  let packageId: string;
  try {
    const p = getPembayaranById(pembayaranId);
    packageId = p.packageId;
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : String(err),
    };
  }

  const adminId = await getAdminId();

  try {
    tolakPembayaranFlow(pembayaranId, adminId, todayYmd());
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : String(err),
    };
  }

  revalidatePath("/admin");
  revalidatePath("/app");
  revalidatePath(`/catalog/${packageId}/payment`);

  return { ok: true };
});
