/**
 * Regression tests for siswa/actions.ts advanceEnrollmentStatusAction guard (#23).
 */

import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@clerk/nextjs/server", () => ({
  auth: async () => ({
    userId: "user_admin_test",
    sessionClaims: {
      sub: "user_admin_test",
      metadata: { role: "admin" },
    },
  }),
}));

vi.mock("next/cache", () => ({
  revalidatePath: () => {},
}));

import { getSiswaById, resetDomainStore } from "@/lib/domain";
import { advanceEnrollmentStatusAction } from "../actions";

beforeEach(() => {
  resetDomainStore();
});

describe("advanceEnrollmentStatusAction", () => {
  it("menolak transisi tidak valid pada siswa dengan status tertinggal tanpa memutasi store", async () => {
    // siswa-001: raw "terkonfirmasi", memiliki sesi dipesan -> efektif "jadwal_dipilih"
    const backward = await advanceEnrollmentStatusAction(
      "siswa-001",
      "menunggu_bayar",
    );
    expect(backward).toEqual({
      ok: false,
      error: "Perubahan status tidak diizinkan.",
    });
    expect(getSiswaById("siswa-001").enrollmentStatus).toBe("terkonfirmasi");

    const sameAsEffective = await advanceEnrollmentStatusAction(
      "siswa-001",
      "jadwal_dipilih",
    );
    expect(sameAsEffective).toEqual({
      ok: false,
      error: "Perubahan status tidak diizinkan.",
    });
    expect(getSiswaById("siswa-001").enrollmentStatus).toBe("terkonfirmasi");

    // siswa-005: raw "menunggu_bayar", memiliki pembayaran pending -> efektif "menunggu_konfirmasi"
    const skip = await advanceEnrollmentStatusAction("siswa-005", "selesai");
    expect(skip).toEqual({
      ok: false,
      error: "Perubahan status tidak diizinkan.",
    });
    expect(getSiswaById("siswa-005").enrollmentStatus).toBe("menunggu_bayar");
  });

  it("mengizinkan transisi maju satu langkah dari status efektif pada siswa tertinggal maupun sinkron", async () => {
    // Lagged: siswa-001 efektif "jadwal_dipilih" -> "selesai"
    const res1 = await advanceEnrollmentStatusAction("siswa-001", "selesai");
    expect(res1).toEqual({ ok: true });
    expect(getSiswaById("siswa-001").enrollmentStatus).toBe("selesai");

    // Lagged: siswa-005 efektif "menunggu_konfirmasi" -> "terkonfirmasi"
    const res5 = await advanceEnrollmentStatusAction(
      "siswa-005",
      "terkonfirmasi",
    );
    expect(res5).toEqual({ ok: true });
    expect(getSiswaById("siswa-005").enrollmentStatus).toBe("terkonfirmasi");

    // Unlagged: siswa-003 raw & efektif "menunggu_konfirmasi" -> "terkonfirmasi"
    const res3 = await advanceEnrollmentStatusAction(
      "siswa-003",
      "terkonfirmasi",
    );
    expect(res3).toEqual({ ok: true });
    expect(getSiswaById("siswa-003").enrollmentStatus).toBe("terkonfirmasi");
  });
});
