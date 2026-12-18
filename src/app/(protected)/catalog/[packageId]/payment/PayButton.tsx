"use client";

import { useTransition } from "react";
import { buttonClasses } from "@/lib/ui";
import { bayarQrisAction } from "./actions";

interface PayButtonProps {
  packageId: string;
  label?: string;
}

export default function PayButton({
  packageId,
  label = "Konfirmasi Pembayaran QRIS (Demo)",
}: PayButtonProps) {
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    startTransition(async () => {
      await bayarQrisAction(packageId);
    });
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isPending}
      className={buttonClasses({
        variant: "primary",
        size: "lg",
        fullWidth: true,
      })}
    >
      {isPending ? "Memproses..." : label}
    </button>
  );
}
