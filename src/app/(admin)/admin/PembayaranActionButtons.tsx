"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  useTransition,
} from "react";
import { LiveCallout } from "@/components/ui";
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
  const cancelBtnRef = useRef<HTMLButtonElement>(null);
  const rejectBtnRef = useRef<HTMLButtonElement>(null);
  const prevConfirmingRef = useRef(false);
  const confirmPromptId = useId();
  const busy = isPendingKonfirmasi || isPendingTolak;

  useEffect(() => {
    if (confirmingReject && !prevConfirmingRef.current && !busy) {
      cancelBtnRef.current?.focus();
      prevConfirmingRef.current = true;
    } else if (!confirmingReject && prevConfirmingRef.current && !busy) {
      rejectBtnRef.current?.focus();
      prevConfirmingRef.current = false;
    }
  }, [confirmingReject, busy]);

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

  return (
    <div className="mt-4 flex flex-col border-t border-neutral-200/80 pt-3.5">
      <LiveCallout
        role="alert"
        tone="error"
        message={error}
        className="mb-2"
      />

      {confirmingReject ? (
        <div
          role="group"
          aria-labelledby={confirmPromptId}
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5"
        >
          <p
            id={confirmPromptId}
            className="text-[13px] font-semibold text-red-900"
          >
            Yakin ingin menolak pembayaran ini?
          </p>
          <div className="flex items-center gap-2">
            <button
              ref={cancelBtnRef}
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
            ref={rejectBtnRef}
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
