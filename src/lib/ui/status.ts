/**
 * Canonical status presentation map (`src/lib/ui/status.ts`).
 *
 * Single source of truth for EnrollmentStatus, PembayaranStatus, and SesiStatus
 * labels and semantic BadgeTones across student portal, checkout, and admin
 * back office so the same domain state always renders with identical color and
 * wording.
 */

import type { EnrollmentStatus, PembayaranStatus, SesiStatus } from "@/lib/domain";
import { resolveEffectiveEnrollmentStatus } from "@/lib/domain/enrollment";
import type { BadgeTone } from "./styles";

export { resolveEffectiveEnrollmentStatus };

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

function hasOwnKey<T extends object>(
  obj: T,
  key: string,
): key is Extract<keyof T, string> {
  return Object.hasOwn(obj, key);
}

export function getEnrollmentStatusUI(status: string): StatusPresentation {
  if (hasOwnKey(ENROLLMENT_STATUS_UI, status)) {
    return ENROLLMENT_STATUS_UI[status];
  }
  return {
    label: status,
    longLabel: status,
    tone: "neutral",
  };
}

export function getPaymentStatusUI(status: string): StatusPresentation {
  if (hasOwnKey(PAYMENT_STATUS_UI, status)) {
    return PAYMENT_STATUS_UI[status];
  }
  return {
    label: status,
    longLabel: status,
    tone: "neutral",
  };
}

export function getSesiStatusUI(status: string): StatusPresentation {
  if (hasOwnKey(SESI_STATUS_UI, status)) {
    return SESI_STATUS_UI[status];
  }
  return {
    label: status,
    longLabel: status,
    tone: "neutral",
  };
}

export function formatPaymentMethod(method: string): string {
  if (hasOwnKey(PAYMENT_METHOD_LABEL, method)) {
    return PAYMENT_METHOD_LABEL[method];
  }
  return method.toUpperCase();
}

export type EnrollmentBucket = "waiting" | "active" | "done";

/**
 * Shared 3-bucket grouping for admin KPI summary counts and student directory
 * filter chips so counts and filters stay 1:1 synchronized.
 */
export function getEnrollmentBucket(
  status: EnrollmentStatus,
): EnrollmentBucket {
  switch (status) {
    case "menunggu_bayar":
    case "menunggu_konfirmasi":
      return "waiting";
    case "terkonfirmasi":
    case "jadwal_dipilih":
      return "active";
    case "selesai":
      return "done";
  }
}
