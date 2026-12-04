"use client";

import { useState, useTransition, type FormEvent } from "react";
import type { Instruktur, Sesi, SesiStatus } from "@/lib/domain";
import { getBranchById } from "@/lib/catalog-data";
import { EmptyState, LiveCallout, StatusBadge } from "@/components/ui";
import {
  buttonClasses,
  cardClasses,
  getSesiStatusUI,
  inputClasses,
  labelClasses,
} from "@/lib/ui";
import {
  tambahSesiAction,
  updateSesiAction,
  removeSesiAction,
} from "./actions";
import { SESI_STATUS_LABEL } from "./labels";

interface TambahSesiFormProps {
  instrukturList: Instruktur[];
}

export function TambahSesiForm({ instrukturList }: TambahSesiFormProps) {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<
    { ok: true } | { ok: false; error: string } | null
  >(null);
  const [selectedId, setSelectedId] = useState<string>("");

  const selectedInstruktur = instrukturList.find((i) => i.id === selectedId);
  const branchName = selectedInstruktur
    ? getBranchById(selectedInstruktur.branchId).name
    : null;

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);

    startTransition(async () => {
      const r = await tambahSesiAction({
        instrukturId: fd.get("instrukturId") as string,
        branchId: fd.get("branchId") as string,
        date: fd.get("date") as string,
        startTime: fd.get("startTime") as string,
        endTime: fd.get("endTime") as string,
      });
      setResult(r);
      if (r.ok) {
        form.reset();
        setSelectedId("");
      }
    });
  }

  const error = result !== null && !result.ok ? result.error : null;
  const success = result !== null && result.ok;

  return (
    <form onSubmit={handleSubmit}>
      <div className="flex flex-col gap-4">
        <div>
          <label htmlFor="instrukturId" className={labelClasses()}>
            Instruktur
          </label>
          <select
            id="instrukturId"
            name="instrukturId"
            required
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            className={inputClasses()}
          >
            <option value="">— Pilih instruktur —</option>
            {instrukturList.map((i) => (
              <option key={i.id} value={i.id}>
                {i.fullName}
              </option>
            ))}
          </select>
          {branchName ? (
            <p className="mt-1.5 text-xs font-medium text-neutral-600">
              Cabang: {branchName}
            </p>
          ) : null}
        </div>

        <input
          type="hidden"
          name="branchId"
          value={selectedInstruktur?.branchId ?? ""}
        />

        <div>
          <label htmlFor="date" className={labelClasses()}>
            Tanggal
          </label>
          <input
            id="date"
            name="date"
            type="date"
            required
            className={inputClasses()}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="startTime" className={labelClasses()}>
              Mulai
            </label>
            <input
              id="startTime"
              name="startTime"
              type="time"
              required
              className={inputClasses()}
            />
          </div>
          <div>
            <label htmlFor="endTime" className={labelClasses()}>
              Selesai
            </label>
            <input
              id="endTime"
              name="endTime"
              type="time"
              required
              className={inputClasses()}
            />
          </div>
        </div>
      </div>

      <div>
        <LiveCallout
          role="alert"
          tone="error"
          message={error}
          className="mt-4"
        />
        <LiveCallout
          role="status"
          tone="success"
          message={success ? "Sesi berhasil ditambahkan." : null}
          className="mt-4"
        />
      </div>

      <button
        type="submit"
        disabled={isPending || !selectedId}
        className={buttonClasses({
          variant: "primary",
          fullWidth: true,
          className: "mt-4",
        })}
      >
        {isPending ? "Menyimpan…" : "Tambah Sesi"}
      </button>
    </form>
  );
}

export interface SesiFormatted extends Sesi {
  branchName: string;
  dateFormatted: string;
}

interface SesiCardProps {
  sesi: SesiFormatted;
}

function SesiCard({ sesi }: SesiCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const isDipesan = sesi.status === "dipesan";

  function handleRemove() {
    setError(null);
    startTransition(async () => {
      const r = await removeSesiAction(sesi.id);
      if (!r.ok) setError(r.error);
    });
  }

  function handleEditSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const patch = {
      date: fd.get("date") as string,
      startTime: fd.get("startTime") as string,
      endTime: fd.get("endTime") as string,
      status: fd.get("status") as SesiStatus,
    };
    startTransition(async () => {
      const r = await updateSesiAction(sesi.id, patch);
      if (r.ok) {
        setIsEditing(false);
        setError(null);
      } else {
        setError(r.error);
      }
    });
  }

  return (
    <li className={cardClasses("default", "p-4")}>
      {isEditing ? (
        <form onSubmit={handleEditSubmit} className="flex flex-col gap-3.5">
          <p className="font-display text-sm font-bold uppercase tracking-wide text-neutral-900">
            Ubah Sesi
          </p>

          <div>
            <label htmlFor={`date-${sesi.id}`} className={labelClasses()}>
              Tanggal
            </label>
            <input
              id={`date-${sesi.id}`}
              name="date"
              type="date"
              defaultValue={sesi.date}
              required
              className={inputClasses()}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor={`startTime-${sesi.id}`} className={labelClasses()}>
                Mulai
              </label>
              <input
                id={`startTime-${sesi.id}`}
                name="startTime"
                type="time"
                defaultValue={sesi.startTime}
                required
                className={inputClasses()}
              />
            </div>
            <div>
              <label htmlFor={`endTime-${sesi.id}`} className={labelClasses()}>
                Selesai
              </label>
              <input
                id={`endTime-${sesi.id}`}
                name="endTime"
                type="time"
                defaultValue={sesi.endTime}
                required
                className={inputClasses()}
              />
            </div>
          </div>

          <div>
            <label htmlFor={`status-${sesi.id}`} className={labelClasses()}>
              Status
            </label>
            <select
              id={`status-${sesi.id}`}
              name="status"
              defaultValue={sesi.status}
              className={inputClasses()}
            >
              {(Object.keys(SESI_STATUS_LABEL) as SesiStatus[]).map((val) => (
                <option key={val} value={val}>
                  {SESI_STATUS_LABEL[val]}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={isPending}
              className={buttonClasses({ variant: "primary", size: "sm" })}
            >
              {isPending ? "Menyimpan…" : "Simpan"}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsEditing(false);
                setError(null);
              }}
              className={buttonClasses({ variant: "outline", size: "sm" })}
            >
              Batal
            </button>
          </div>
        </form>
      ) : (
        <div>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-neutral-900">
                {sesi.dateFormatted}
              </p>
              <p className="mt-0.5 text-xs tabular-nums text-neutral-600">
                {sesi.startTime} – {sesi.endTime} WIB · {sesi.branchName}
              </p>
            </div>
            {(() => {
              const statusUi = getSesiStatusUI(sesi.status);
              return (
                <StatusBadge tone={statusUi.tone} dot className="flex-shrink-0">
                  {statusUi.label}
                </StatusBadge>
              );
            })()}
          </div>

          <div className="mt-3.5 flex gap-2">
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className={buttonClasses({ variant: "outline", size: "sm" })}
            >
              Ubah
            </button>
            {isDipesan ? (
              <button
                type="button"
                disabled
                title="Sesi sudah dipesan siswa — pindahkan dulu jadwalnya"
                aria-label="Hapus sesi (tidak tersedia — sesi sudah dipesan)"
                className={buttonClasses({
                  variant: "danger-outline",
                  size: "sm",
                })}
              >
                Hapus
              </button>
            ) : (
              <button
                type="button"
                onClick={handleRemove}
                disabled={isPending}
                className={buttonClasses({
                  variant: "danger-outline",
                  size: "sm",
                })}
              >
                {isPending ? "Menghapus…" : "Hapus"}
              </button>
            )}
          </div>
        </div>
      )}
      <LiveCallout role="alert" tone="error" message={error} className="mt-3" />
    </li>
  );
}

interface SesiListProps {
  sesi: SesiFormatted[];
}

export function SesiList({ sesi }: SesiListProps) {
  if (sesi.length === 0) {
    return <EmptyState description="Belum ada sesi untuk instruktur ini." />;
  }

  return (
    <ul className="flex flex-col gap-2.5">
      {sesi.map((s) => (
        <SesiCard key={s.id} sesi={s} />
      ))}
    </ul>
  );
}
