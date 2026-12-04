import type { EnrollmentStatus } from "./types";

/**
 * Reconcile a student's displayed enrollment status with live related records
 * (booked sessions and pending payments) so student portal, student ID card,
 * and admin views never contradict each other on the same student.
 *
 * Kept pure (type-only import) so client UI modules can re-export it without
 * bundling the server-side in-memory domain store.
 */
export function resolveEffectiveEnrollmentStatus(
  rawStatus: EnrollmentStatus,
  opts?: { bookedSesiCount?: number; hasPendingPayment?: boolean },
): EnrollmentStatus {
  if (rawStatus === "terkonfirmasi" && (opts?.bookedSesiCount ?? 0) > 0) {
    return "jadwal_dipilih";
  }
  if (rawStatus === "menunggu_bayar" && opts?.hasPendingPayment) {
    return "menunggu_konfirmasi";
  }
  return rawStatus;
}
