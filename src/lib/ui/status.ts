/**
 * Canonical status presentation map (`src/lib/ui/status.ts`).
 *
 * Single source of truth for EnrollmentStatus, PembayaranStatus, and SesiStatus
 * labels and semantic BadgeTones across student portal, checkout, and admin
 * back office so the same domain state always renders with identical color and
 * wording.
 */

import type { EnrollmentStatus, PembayaranStatus, SesiStatus } from "@/lib/domain";
import type { BadgeTone } from "./styles";

export interface StatusPresentation {
  label: string;
  longLabel: string;
  tone: BadgeTone;
}

export const ENROLLMENT_STATUS_UI: Record<EnrollmentStatus, StatusPresentation> = {
  menunggu_bayar: {
    label: "Menunggu Bayar",
    longLabel: "Menunggu Pembayaran",
    tone: "warning",
  },
  menunggu_konfirmasi: {
    label: "Menunggu Konfirmasi",
    longLabel: "Menunggu Konfirmasi Admin",
    tone: "warning",
  },
  terkonfirmasi: {
    label: "Terkonfirmasi",
    longLabel: "Pendaftaran Terkonfirmasi",
    tone: "success",
  },
  jadwal_dipilih: {
    label: "Jadwal Dipilih",
    longLabel: "Jadwal Sudah Dipilih",
    tone: "primary",
  },
  selesai: {
    label: "Selesai",
    longLabel: "Kursus Selesai",
    tone: "neutral",
  },
};

export const PAYMENT_STATUS_UI: Record<PembayaranStatus, StatusPresentation> = {
  pending: {
    label: "Menunggu Verifikasi",
    longLabel: "Menunggu Verifikasi Admin",
    tone: "warning",
  },
  terverifikasi: {
    label: "Terverifikasi",
    longLabel: "Pembayaran Terverifikasi",
    tone: "success",
  },
  ditolak: {
    label: "Ditolak",
    longLabel: "Pembayaran Ditolak",
    tone: "danger",
  },
};

export const PAYMENT_METHOD_LABEL: Record<"qris" | "manual", string> = {
  qris: "QRIS",
  manual: "Transfer Manual",
};

export const SESI_STATUS_UI: Record<SesiStatus, StatusPresentation> = {
  tersedia: {
    label: "Tersedia",
    longLabel: "Slot Tersedia",
    tone: "success",
  },
  dipesan: {
    label: "Terjadwal",
    longLabel: "Sesi Terjadwal",
    tone: "primary",
  },
  selesai: {
    label: "Selesai",
    longLabel: "Sesi Selesai",
    tone: "neutral",
  },
};

export function getEnrollmentStatusUI(status: string): StatusPresentation {
  return (
    ENROLLMENT_STATUS_UI[status as EnrollmentStatus] ?? {
      label: status,
      longLabel: status,
      tone: "neutral",
    }
  );
}

export function getPaymentStatusUI(status: string): StatusPresentation {
  return (
    PAYMENT_STATUS_UI[status as PembayaranStatus] ?? {
      label: status,
      longLabel: status,
      tone: "neutral",
    }
  );
}

export function getSesiStatusUI(status: string): StatusPresentation {
  return (
    SESI_STATUS_UI[status as SesiStatus] ?? {
      label: status,
      longLabel: status,
      tone: "neutral",
    }
  );
}

export function formatPaymentMethod(method: string): string {
  return PAYMENT_METHOD_LABEL[method as "qris" | "manual"] ?? method.toUpperCase();
}

/**
 * Reconcile a student's displayed enrollment status with live related records
 * (booked sessions and pending payments) so student portal, student ID card,
 * and admin views never contradict each other on the same student.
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
