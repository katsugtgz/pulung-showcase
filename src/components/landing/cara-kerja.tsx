/*
 * "Cara Kerja" — tiga langkah alur Pulung (issue #50 story #9):
 *   1. Pilih Paket (Manual / Matic / Kombinasi)
 *   2. Pilih Cabang (5 cabang, 2 klaster)
 *   3. Chat Admin via WhatsApp (ter-routing ke klaster yang benar)
 *
 * Clean typographic step cards on bg-white — zero cartoon clipart stickers.
 */
import { getCaraKerja, getSectionBody, getSectionHeader } from "@/lib/copy";
import { NumberBadge } from "@/components/landing/icons";
import { SectionHeader } from "@/components/ui";

const STEP_NUMBERS = [1, 2, 3] as const;

export function CaraKerja() {
  const steps = getCaraKerja();
  const header = getSectionHeader("cara-kerja");
  const body = getSectionBody("cara-kerja");

  return (
    <section
      id="cara-kerja"
      aria-labelledby="cara-kerja-heading"
      className="scroll-mt-32 border-b border-neutral-200 bg-white px-4 py-14 sm:px-6 lg:scroll-mt-24 lg:px-8 lg:py-20"
    >
      <div className="mx-auto max-w-md lg:max-w-7xl">
        <SectionHeader
          id="cara-kerja-heading"
          eyebrow="Alur Pendaftaran"
          title={header}
          description={body}
        />

        <ol className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-3 lg:gap-6">
          {steps.map((step, i) => (
            <li
              key={step.id}
              className="flex flex-col rounded-2xl border border-neutral-200 bg-neutral-50/70 p-6 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-white hover:shadow-md motion-reduce:transition-none motion-reduce:hover:translate-none"
            >
              <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-primary text-white shadow-xs">
                <NumberBadge number={STEP_NUMBERS[i]} className="h-7 w-7" />
              </span>

              <h3 className="mt-5 font-display text-2xl font-bold uppercase leading-tight tracking-[0.01em] text-neutral-900">
                {step.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-neutral-700 text-pretty">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
