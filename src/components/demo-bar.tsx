import { resetDemoAction } from "@/app/demo-actions";
import { isPublicDemo } from "@/lib/public-demo";

/** Tells demo visitors that nothing here is real, and lets them start over. */
export function DemoBar() {
  if (!isPublicDemo()) return null;
  return (
    <div className="flex items-center justify-center gap-x-3 bg-neutral-900 px-4 text-xs font-medium text-white sm:text-[13px]">
      <p className="py-1.5">
        Demo dengan data contoh.{" "}
        <span className="hidden sm:inline">
          Perubahanmu hanya terlihat di browser ini.
        </span>
      </p>
      <form action={resetDemoAction} className="flex-shrink-0">
        <button
          type="submit"
          className="min-h-11 rounded px-1 font-bold underline underline-offset-4 hover:no-underline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white"
        >
          Ulang dari awal
        </button>
      </form>
    </div>
  );
}
