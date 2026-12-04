"use client";

import { useState, useTransition } from "react";
import type { EnrollmentStatus } from "@/lib/domain";
import { Callout } from "@/components/ui";
import { buttonClasses } from "@/lib/ui";
import { advanceEnrollmentStatusAction } from "./actions";
import { ENROLLMENT_LABEL } from "./enrollment-labels";

interface AdvanceStatusFormProps {
  siswaId: string;
  currentStatus: EnrollmentStatus;
  nextStatuses: EnrollmentStatus[];
}

export function AdvanceStatusForm({
  siswaId,
  nextStatuses,
}: AdvanceStatusFormProps) {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<{ ok: boolean; error?: string } | null>(
    null,
  );

  if (nextStatuses.length === 0) {
    return (
      <p className="text-sm text-neutral-600">
        Status saat ini adalah status akhir. Tidak ada perubahan yang tersedia.
      </p>
    );
  }

  function handleAdvance(to: EnrollmentStatus) {
    startTransition(async () => {
      const res = await advanceEnrollmentStatusAction(siswaId, to);
      setResult(res);
    });
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-neutral-600">
        Pilih status berikutnya untuk siswa ini:
      </p>
      <div className="flex flex-wrap gap-2.5">
        {nextStatuses.map((status) => (
          <button
            key={status}
            type="button"
            disabled={isPending}
            onClick={() => handleAdvance(status)}
            className={buttonClasses({ variant: "outline", size: "md" })}
          >
            {ENROLLMENT_LABEL[status] ?? status}
          </button>
        ))}
      </div>
      {result && !result.ok ? (
        <Callout tone="error" role="alert">
          {result.error}
        </Callout>
      ) : null}
      {result?.ok ? (
        <Callout tone="success" role="status">
          Status pendaftaran berhasil diperbarui.
        </Callout>
      ) : null}
      {isPending ? <p className="text-sm text-neutral-600">Memproses…</p> : null}
    </div>
  );
}
