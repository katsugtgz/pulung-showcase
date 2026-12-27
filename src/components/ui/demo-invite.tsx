import { PUBLIC_DEMO_URL } from "@/lib/public-demo";
import { FOCUS_RING } from "@/lib/ui";

/** Under the real sign-in and sign-up cards: a way in without an account. */
export function DemoInvite() {
  return (
    <p className="border-t border-neutral-200 px-5 py-2 text-center text-sm text-neutral-700 sm:px-7">
      Cuma mau lihat-lihat?{" "}
      <a
        href={PUBLIC_DEMO_URL}
        className={`inline-flex min-h-11 items-center rounded font-bold text-primary-dark underline underline-offset-4 hover:no-underline ${FOCUS_RING.light}`}
      >
        Buka demo tanpa akun
      </a>
    </p>
  );
}
