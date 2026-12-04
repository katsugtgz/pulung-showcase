"use client";

import { useState, useTransition } from "react";
import type { Siswa } from "@/lib/domain";
import type { Package, Branch } from "@/lib/catalog-data";
import { Callout } from "@/components/ui";
import { buttonClasses, inputClasses, labelClasses } from "@/lib/ui";
import { updateSiswaAction } from "./actions";

interface EditSiswaFormProps {
  siswa: Siswa;
  packages: Package[];
  branches: Branch[];
}

export function EditSiswaForm({
  siswa,
  packages,
  branches,
}: EditSiswaFormProps) {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<{ ok: boolean; error?: string } | null>(
    null,
  );

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const fullName = formData.get("fullName") as string;
    const packageId = formData.get("packageId") as string;
    const branchId = formData.get("branchId") as string;

    startTransition(async () => {
      const res = await updateSiswaAction(siswa.id, {
        fullName,
        packageId,
        branchId,
      });
      setResult(res);
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div>
        <label htmlFor="fullName" className={labelClasses()}>
          Nama Lengkap
        </label>
        <input
          id="fullName"
          name="fullName"
          type="text"
          defaultValue={siswa.fullName}
          autoComplete="name"
          required
          className={inputClasses()}
        />
      </div>

      <div>
        <label htmlFor="packageId" className={labelClasses()}>
          Paket Kursus
        </label>
        <select
          id="packageId"
          name="packageId"
          defaultValue={siswa.packageId}
          className={inputClasses()}
        >
          {packages.map((pkg) => (
            <option key={pkg.id} value={pkg.id}>
              {pkg.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="branchId" className={labelClasses()}>
          Cabang
        </label>
        <select
          id="branchId"
          name="branchId"
          defaultValue={siswa.branchId}
          className={inputClasses()}
        >
          {branches.map((branch) => (
            <option key={branch.id} value={branch.id}>
              {branch.name}
            </option>
          ))}
        </select>
      </div>

      {result && !result.ok ? (
        <Callout tone="error" role="alert">
          {result.error}
        </Callout>
      ) : null}
      {result?.ok ? (
        <Callout tone="success" role="status">
          Data siswa berhasil diperbarui.
        </Callout>
      ) : null}

      <button
        type="submit"
        disabled={isPending}
        className={buttonClasses({ variant: "primary", fullWidth: true })}
      >
        {isPending ? "Menyimpan…" : "Simpan Perubahan"}
      </button>
    </form>
  );
}
