"use client";

import { useState } from "react";
import { FOCUS_RING } from "@/lib/ui";

export interface PaymentProofToggleProps {
  refCode: string;
  methodLabel: string;
  dateFormatted: string;
  amountFormatted: string;
  branchName?: string;
}

/**
 * Compact inline payment-proof inspector for Admin verification triage.
 * Expands a structured receipt preview directly inside the queue item so
 * admins can review reference, method, amount, and branch before confirming.
 */
export function PaymentProofToggle({
  refCode,
  methodLabel,
  dateFormatted,
  amountFormatted,
  branchName,
}: PaymentProofToggleProps) {
  const [open, setOpen] = useState(false);

  const proofMeta =
    methodLabel === "QRIS"
      ? `Bukti QRIS · Ref ${refCode}`
      : `Bukti Transfer · ${refCode.replaceAll("/", "-")}.jpg`;

  return (
    <div className="mt-2 border-t border-neutral-200/80 pt-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs font-medium text-neutral-700">
          {proofMeta}
        </span>
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className={`inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-lg border border-primary bg-white px-3 py-1.5 text-xs font-bold text-primary-dark transition hover:bg-primary hover:text-white sm:min-h-9 sm:w-auto ${FOCUS_RING.light}`}
        >
          <svg
            className="h-3.5 w-3.5 flex-shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
            />
          </svg>
          <span>{open ? "Tutup Bukti" : "Lihat Bukti"}</span>
        </button>
      </div>

      {open ? (
        <dl className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-1.5 rounded-lg border border-neutral-300 bg-white p-3 text-xs">
          <div>
            <dt className="font-semibold text-neutral-600">Referensi</dt>
            <dd className="font-mono font-bold text-neutral-900">{refCode}</dd>
          </div>
          <div>
            <dt className="font-semibold text-neutral-600">Kanal Bayar</dt>
            <dd className="font-semibold text-neutral-900">{methodLabel}</dd>
          </div>
          <div>
            <dt className="font-semibold text-neutral-600">Nominal Bukti</dt>
            <dd className="font-bold tabular-nums text-neutral-900">
              {amountFormatted}
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-neutral-600">Tujuan Cabang</dt>
            <dd className="font-semibold text-neutral-900">
              {branchName ? `Cabang ${branchName}` : "Pulung Surabaya"} ·{" "}
              {dateFormatted}
            </dd>
          </div>
        </dl>
      ) : null}
    </div>
  );
}
