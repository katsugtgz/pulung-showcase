"use client";

import { useState, useTransition } from "react";
import type { Siswa } from "@/lib/domain";
import type { Package, Branch } from "@/lib/catalog-data";
import { LiveCallout } from "@/components/ui";
import { buttonClasses, FOCUS_RING, inputClasses, labelClasses } from "@/lib/ui";
import { updateSiswaAction } from "./actions";

interface EditSiswaFormProps {
  siswa: Siswa;
  packages: Package[];
  branches: Branch[];
  verifiedNotice?: string;
}

export function EditSiswaForm({
  siswa,
  packages,
  branches,
  verifiedNotice,
}: EditSiswaFormProps) {
  const [isPending, startTransition] = useTransition();
  const [isDirty, setIsDirty] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; error?: string } | null>(
    null,
  );

  function syncDirty(form: HTMLFormElement | null) {
    if (!form) return;
    const fd = new FormData(form);
    setIsDirty(
      fd.get("fullName") !== siswa.fullName ||
        fd.get("packageId") !== siswa.packageId ||
        fd.get("branchId") !== siswa.branchId,
    );
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const fullName = formData.get("fullName") as string;
    const packageId = formData.get("packageId") as string;
    const branchId = formData.get("branchId") as string;

    setResult(null);
    startTransition(async () => {
      const res = await updateSiswaAction(siswa.id, {
        fullName,
        packageId,
        branchId,
      });
      setResult(res);
      if (res.ok) setIsDirty(false);
    });
  }

  const error =
    result && !result.ok
      ? (result.error ?? "Gagal memperbarui data siswa.")
      : null;
  const success = result?.ok ? "Data siswa berhasil diperbarui." : null;

  return (
    <form
      onSubmit={handleSubmit}
      onChange={(e) => syncDirty(e.currentTarget)}
      className="flex flex-col"
    >
      <div className="flex flex-col gap-4">
        <div>
          <label htmlFor="fullName" className={labelClasses()}>
            Nama Lengkap
          </label>
          <input
            id="fullName"
            name="fullName"
            type="text"
            defaultValue={siswa.fullName}
            autoComplete="off"
            required
            className={inputClasses()}
          />
        </div>

        <div>
          <label htmlFor="packageId" className={labelClasses()}>
            Paket Kursus
          </label>
          <div className="relative">
            <select
              id="packageId"
              name="packageId"
              defaultValue={siswa.packageId}
              className={inputClasses("appearance-none pr-10")}
            >
              {packages.map((pkg) => (
                <option key={pkg.id} value={pkg.id}>
                  {pkg.name}
                </option>
              ))}
            </select>
            <svg
              className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-600"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.2}
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>

        <div>
          <label htmlFor="branchId" className={labelClasses()}>
            Cabang
          </label>
          <div className="relative">
            <select
              id="branchId"
              name="branchId"
              defaultValue={siswa.branchId}
              className={inputClasses("appearance-none pr-10")}
            >
              {branches.map((branch) => (
                <option key={branch.id} value={branch.id}>
                  {branch.name}
                </option>
              ))}
            </select>
            <svg
              className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-600"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.2}
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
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
          message={success}
          className="mt-4"
        />
      </div>

      {verifiedNotice ? (
        <p className="mt-4 rounded-xl border border-amber-300 bg-amber-50/80 px-3.5 py-2.5 text-xs leading-relaxed text-amber-950">
          {verifiedNotice}
        </p>
      ) : null}

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-neutral-200 pt-4">
        <span className="text-xs font-medium text-neutral-600">
          {isDirty ? "Ada perubahan belum disimpan" : "Belum ada perubahan"}
        </span>
        <button
          type="submit"
          disabled={isPending}
          className={
            isDirty
              ? buttonClasses({
                  variant: "primary",
                  size: "md",
                  className: "w-full sm:w-auto",
                })
              : `inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-neutral-300 bg-neutral-100 px-5 py-2.5 text-sm font-semibold text-neutral-600 transition hover:border-primary hover:bg-primary/5 hover:text-primary-dark sm:min-h-10 sm:w-auto ${FOCUS_RING.light}`
          }
        >
          {isPending ? "Menyimpan…" : "Simpan Perubahan"}
        </button>
      </div>
    </form>
  );
}
