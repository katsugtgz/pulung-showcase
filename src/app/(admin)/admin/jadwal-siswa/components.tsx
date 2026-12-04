"use client";

import { useState, useTransition } from "react";
import { Callout, EmptyState, StatusBadge } from "@/components/ui";
import {
  buttonClasses,
  cardClasses,
  inputClasses,
  labelClasses,
  SESI_STATUS_UI,
} from "@/lib/ui";
import { pindahkanSesiAction, batalkanSesiAdminAction } from "./actions";

export interface BookedSesiDisplay {
  id: string;
  siswaName: string;
  instrukturName: string;
  branchName: string;
  date: string;
  dateFormatted: string;
  startTime: string;
  endTime: string;
}

export interface BookableSesiOption {
  id: string;
  instrukturName: string;
  branchName: string;
  dateFormatted: string;
  startTime: string;
  endTime: string;
}

interface BookedSesiCardProps {
  sesi: BookedSesiDisplay;
  bookableOptions: BookableSesiOption[];
}

function BookedSesiCard({ sesi, bookableOptions }: BookedSesiCardProps) {
  const [isReassigning, setIsReassigning] = useState(false);
  const [selectedTarget, setSelectedTarget] = useState("");
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleBatalkan() {
    setError(null);
    startTransition(async () => {
      const r = await batalkanSesiAdminAction(sesi.id);
      if (!r.ok) setError(r.error);
    });
  }

  function handlePindahkan(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!selectedTarget) return;
    setError(null);
    startTransition(async () => {
      const r = await pindahkanSesiAction(sesi.id, selectedTarget);
      if (r.ok) {
        setIsReassigning(false);
        setSelectedTarget("");
      } else {
        setError(r.error);
      }
    });
  }

  return (
    <li className={cardClasses("default", "p-5")}>
      <div className="mb-3.5 flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-neutral-900">{sesi.siswaName}</p>
          <p className="mt-0.5 text-xs font-medium tabular-nums text-neutral-700">
            {sesi.dateFormatted} · {sesi.startTime}–{sesi.endTime} WIB
          </p>
          <p className="mt-0.5 text-xs text-neutral-600">
            {sesi.instrukturName} · {sesi.branchName}
          </p>
        </div>
        <StatusBadge
          tone={SESI_STATUS_UI.dipesan.tone}
          dot
          className="flex-shrink-0"
        >
          {SESI_STATUS_UI.dipesan.label}
        </StatusBadge>
      </div>

      {error ? (
        <div className="mb-3.5">
          <Callout tone="error" role="alert">
            {error}
          </Callout>
        </div>
      ) : null}

      {isReassigning ? (
        <form onSubmit={handlePindahkan} className="flex flex-col gap-3.5">
          <div>
            <label htmlFor={`target-${sesi.id}`} className={labelClasses()}>
              Pilih slot tujuan
            </label>
            <select
              id={`target-${sesi.id}`}
              value={selectedTarget}
              onChange={(e) => setSelectedTarget(e.target.value)}
              required
              className={inputClasses()}
            >
              <option value="">— Pilih slot —</option>
              {bookableOptions.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.dateFormatted} · {opt.startTime}–{opt.endTime} ·{" "}
                  {opt.instrukturName}
                </option>
              ))}
            </select>
            {bookableOptions.length === 0 ? (
              <p className="mt-1.5 text-xs text-neutral-600">
                Tidak ada slot tersedia saat ini.
              </p>
            ) : null}
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={isPending || !selectedTarget}
              className={buttonClasses({ variant: "primary", size: "sm" })}
            >
              {isPending ? "Memindahkan…" : "Pindahkan"}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsReassigning(false);
                setSelectedTarget("");
                setError(null);
              }}
              className={buttonClasses({ variant: "outline", size: "sm" })}
            >
              Batal
            </button>
          </div>
        </form>
      ) : (
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setIsReassigning(true)}
            className={buttonClasses({ variant: "outline", size: "sm" })}
          >
            Pindahkan
          </button>
          <button
            type="button"
            onClick={handleBatalkan}
            disabled={isPending}
            className={buttonClasses({
              variant: "danger-outline",
              size: "sm",
            })}
          >
            {isPending ? "Membatalkan…" : "Batalkan"}
          </button>
        </div>
      )}
    </li>
  );
}

interface BookedSesiListProps {
  sesiList: BookedSesiDisplay[];
  bookableOptions: BookableSesiOption[];
}

export function BookedSesiList({
  sesiList,
  bookableOptions,
}: BookedSesiListProps) {
  if (sesiList.length === 0) {
    return (
      <EmptyState description="Belum ada sesi yang sedang dipesan siswa." />
    );
  }

  return (
    <ul className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
      {sesiList.map((s) => (
        <BookedSesiCard
          key={s.id}
          sesi={s}
          bookableOptions={bookableOptions}
        />
      ))}
    </ul>
  );
}
