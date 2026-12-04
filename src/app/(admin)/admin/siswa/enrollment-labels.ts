/**
 * Label dan kelas badge untuk status pendaftaran siswa.
 * Diderivasi dari sumber tunggal `@/lib/ui` agar seluruh halaman admin & siswa
 * selalu seragam.
 */

import type { EnrollmentStatus } from "@/lib/domain";
import { badgeClasses, ENROLLMENT_STATUS_UI } from "@/lib/ui";

export const ENROLLMENT_LABEL: Record<EnrollmentStatus, string> = {
  menunggu_bayar: ENROLLMENT_STATUS_UI.menunggu_bayar.label,
  menunggu_konfirmasi: ENROLLMENT_STATUS_UI.menunggu_konfirmasi.label,
  terkonfirmasi: ENROLLMENT_STATUS_UI.terkonfirmasi.label,
  jadwal_dipilih: ENROLLMENT_STATUS_UI.jadwal_dipilih.label,
  selesai: ENROLLMENT_STATUS_UI.selesai.label,
};

export const ENROLLMENT_BADGE_CLASS: Record<EnrollmentStatus, string> = {
  menunggu_bayar: badgeClasses(ENROLLMENT_STATUS_UI.menunggu_bayar.tone),
  menunggu_konfirmasi: badgeClasses(
    ENROLLMENT_STATUS_UI.menunggu_konfirmasi.tone,
  ),
  terkonfirmasi: badgeClasses(ENROLLMENT_STATUS_UI.terkonfirmasi.tone),
  jadwal_dipilih: badgeClasses(ENROLLMENT_STATUS_UI.jadwal_dipilih.tone),
  selesai: badgeClasses(ENROLLMENT_STATUS_UI.selesai.tone),
};
