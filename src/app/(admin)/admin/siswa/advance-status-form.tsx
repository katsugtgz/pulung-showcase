"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import type { EnrollmentStatus } from "@/lib/domain";
import { LiveCallout } from "@/components/ui";
import { buttonClasses } from "@/lib/ui";
import { advanceEnrollmentStatusAction } from "./actions";
import { ENROLLMENT_LABEL } from "./enrollment-labels";

interface AdvanceStatusFormProps {
  siswaId: string;
  currentStatus: EnrollmentStatus;
  nextStatuses: EnrollmentStatus[];
  trackedSessionsCount?: number;
  totalSessionsCount?: number;
}

export function AdvanceStatusForm({
  siswaId,
  nextStatuses,
  trackedSessionsCount,
  totalSessionsCount,
}: AdvanceStatusFormProps) {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<{ ok: boolean; error?: string } | null>(
    null,
  );

  if (nextStatuses.length === 0) {
    return (
      <p className="text-sm text-neutral-700">
        Status saat ini adalah status akhir. Tidak ada perubahan yang tersedia.
      </p>
    );
  }

  function handleAdvance(to: EnrollmentStatus) {
    setResult(null);
    startTransition(async () => {
      const res = await advanceEnrollmentStatusAction(siswaId, to);
      setResult(res);
    });
  }

  const error =
    result && !result.ok ? (result.error ?? "Gagal memperbarui status.") : null;
  const success = result?.ok
    ? "Status pendaftaran berhasil diperbarui."
    : null;
  const isEarlyCompletion =
    nextStatuses.includes("selesai") &&
    trackedSessionsCount !== undefined &&
    totalSessionsCount !== undefined &&
    trackedSessionsCount < totalSessionsCount;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-700">
            Aksi Tahap Berikutnya
          </p>
          <p className="mt-0.5 text-sm text-neutral-700">
            {isEarlyCompletion
              ? `Baru ${trackedSessionsCount} dari ${totalSessionsCount} sesi terjadwal — pastikan seluruh pertemuan tuntas sebelum menandai selesai.`
              : "Majukan status pendaftaran siswa ke tahap selanjutnya."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {isEarlyCompletion ? (
            <Link
              href="/admin/jadwal-siswa"
              className={buttonClasses({
                variant: "primary",
                size: "md",
              })}
            >
              <span>Kelola Jadwal</span>
              <span aria-hidden="true">→</span>
            </Link>
          ) : null}
          {nextStatuses.map((status) => (
            <button
              key={status}
              type="button"
              disabled={isPending}
              onClick={() => handleAdvance(status)}
              className={buttonClasses({
                variant: isEarlyCompletion ? "outline" : "primary",
                size: "md",
                className: isEarlyCompletion
                  ? "border-neutral-500 bg-white text-neutral-700 hover:border-amber-600 hover:bg-amber-50 hover:text-amber-950"
                  : undefined,
              })}
            >
              {isEarlyCompletion ? (
                <svg
                  className="h-4 w-4 flex-shrink-0 text-amber-800"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.2}
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
                  />
                </svg>
              ) : null}
              <span>Tandai {ENROLLMENT_LABEL[status] ?? status}</span>
              {!isEarlyCompletion ? <span aria-hidden="true">→</span> : null}
            </button>
          ))}
        </div>
      </div>
      <div>
        <LiveCallout
          role="alert"
          tone="error"
          message={error}
          className="mt-3"
        />
        <LiveCallout
          role="status"
          tone="success"
          message={success}
          className="mt-3"
        />
        {isPending ? (
          <p className="mt-3 text-sm text-neutral-600">Memproses…</p>
        ) : null}
      </div>
    </div>
  );
}
