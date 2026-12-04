"use client";

import { useState, useTransition } from "react";
import type { Sesi } from "@/lib/domain";
import { Callout, EmptyState } from "@/components/ui";
import { buttonClasses, cardClasses } from "@/lib/ui";
import { bookSesiAction, batalkanSesiAction } from "./actions";

export interface SesiDisplay extends Sesi {
  instrukturName: string;
  branchName: string;
  dateFormatted: string;
}

interface BookableSlotListProps {
  groups: { date: string; dateFormatted: string; sesi: SesiDisplay[] }[];
}

export function BookableSlotList({ groups }: BookableSlotListProps) {
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  if (groups.length === 0) {
    return (
      <EmptyState description="Belum ada slot tersedia. Cek lagi nanti ya, atau hubungi admin lewat WhatsApp kalau kamu perlu jadwal segera." />
    );
  }

  function handleBook(sesiId: string) {
    setError(null);
    setPending(sesiId);
    startTransition(async () => {
      const r = await bookSesiAction(sesiId);
      setPending(null);
      if (!r.ok) setError(r.error);
    });
  }

  return (
    <div className="flex flex-col gap-6">
      {error ? (
        <Callout tone="error" role="alert">
          {error}
        </Callout>
      ) : null}

      {groups.map((group) => (
        <section
          key={group.date}
          aria-labelledby={`date-${group.date}-heading`}
        >
          <h3
            id={`date-${group.date}-heading`}
            className="mb-2.5 font-display text-base font-bold uppercase tracking-wide text-neutral-800"
          >
            {group.dateFormatted}
          </h3>
          <ul className="flex flex-col gap-2.5">
            {group.sesi.map((s) => (
              <li
                key={s.id}
                className={cardClasses(
                  "default",
                  "flex items-center justify-between gap-3 p-4 transition hover:border-primary/40",
                )}
              >
                <div className="min-w-0">
                  <p className="font-display text-lg font-bold leading-none tabular-nums text-neutral-900">
                    {s.startTime}–{s.endTime} WIB
                  </p>
                  <p className="mt-1 text-[13px] text-neutral-600">
                    {s.instrukturName} · {s.branchName}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleBook(s.id)}
                  disabled={pending !== null}
                  className={buttonClasses({
                    variant: "primary",
                    size: "sm",
                    className: "flex-shrink-0",
                  })}
                >
                  {pending === s.id ? "Memesan…" : "Pesan"}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

interface MyBookingListProps {
  bookings: SesiDisplay[];
}

export function MyBookingList({ bookings }: MyBookingListProps) {
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  if (bookings.length === 0) {
    return (
      <EmptyState description="Belum ada jadwal yang dipesan. Pilih slot di sebelah untuk mulai." />
    );
  }

  function handleBatalkan(sesiId: string) {
    setError(null);
    setPending(sesiId);
    startTransition(async () => {
      const r = await batalkanSesiAction(sesiId);
      setPending(null);
      if (!r.ok) setError(r.error);
    });
  }

  return (
    <div className="flex flex-col gap-3">
      {error ? (
        <Callout tone="error" role="alert">
          {error}
        </Callout>
      ) : null}

      <ul className="flex flex-col gap-2.5">
        {bookings.map((s) => (
          <li
            key={s.id}
            className={cardClasses(
              "default",
              "flex items-start justify-between gap-3 p-4 sm:p-5",
            )}
          >
            <div className="min-w-0">
              <p className="text-sm font-bold text-neutral-900">
                {s.dateFormatted}
              </p>
              <p className="mt-0.5 text-[13px] font-medium tabular-nums text-neutral-700">
                {s.startTime}–{s.endTime} WIB
              </p>
              <p className="mt-1 text-[13px] text-neutral-600">
                {s.instrukturName} · {s.branchName}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleBatalkan(s.id)}
              disabled={pending !== null}
              className={buttonClasses({
                variant: "danger-outline",
                size: "sm",
                className: "flex-shrink-0",
              })}
            >
              {pending === s.id ? "Membatalkan…" : "Batalkan"}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
