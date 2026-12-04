"use client";

import { useState, useTransition } from "react";
import { Callout } from "@/components/ui";
import { buttonClasses } from "@/lib/ui";
import {
  konfirmasiPembayaranAction,
  tolakPembayaranAction,
} from "./pembayaran-actions";

interface PembayaranActionButtonsProps {
  pembayaranId: string;
}

export default function PembayaranActionButtons({
  pembayaranId,
}: PembayaranActionButtonsProps) {
  const [isPendingKonfirmasi, startKonfirmasi] = useTransition();
  const [isPendingTolak, startTolak] = useTransition();
  const [confirmingReject, setConfirmingReject] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleKonfirmasi() {
    setError(null);
    setConfirmingReject(false);
    startKonfirmasi(async () => {
      const result = await konfirmasiPembayaranAction(pembayaranId);
      if (!result.ok) {
        setError(result.error);
      }
    });
  }

  function handleTolak() {
    setError(null);
    startTolak(async () => {
      const result = await tolakPembayaranAction(pembayaranId);
      setConfirmingReject(false);
      if (!result.ok) {
        setError(result.error);
      }
    });
  }

  const busy = isPendingKonfirmasi || isPendingTolak;

  return (
    <div className="mt-4 flex flex-col gap-2.5 border-t border-neutral-200/80 pt-3.5">
      {error ? (
        <Callout tone="error" role="alert">
          {error}
        </Callout>
      ) : null}

      {confirmingReject ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5">
          <p className="text-[13px] font-semibold text-red-900">
            Yakin ingin menolak pembayaran ini?
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmingReject(false)}
              disabled={busy}
              className={buttonClasses({ variant: "outline", size: "sm" })}
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleTolak}
              disabled={busy}
              className={buttonClasses({ variant: "danger", size: "sm" })}
            >
              {isPendingTolak ? "Memproses..." : "Ya, Tolak"}
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => setConfirmingReject(true)}
            disabled={busy}
            className={buttonClasses({
              variant: "destructive-outline",
              size: "sm",
            })}
          >
            Tolak
          </button>
          <button
            type="button"
            onClick={handleKonfirmasi}
            disabled={busy}
            className={buttonClasses({
              variant: "primary",
              size: "sm",
            })}
          >
            {isPendingKonfirmasi ? "Memproses..." : "Konfirmasi Bayar"}
          </button>
        </div>
      )}
    </div>
  );
}
