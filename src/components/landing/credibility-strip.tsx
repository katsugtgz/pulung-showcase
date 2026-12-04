/*
 * Strip kredibilitas — sinyal kepercayaan ringkas di bawah hero:
 * - Terdaftar KORLANTAS POLRI & Dishub Surabaya
 * - Sejak 2000 (lebih dari 25 tahun)
 * - Motto "Safe Drive Training"
 *
 * White card strip resting on bg-neutral-50 (design-contract §5).
 */
import { getCredibility } from "@/lib/copy";
import { credibilityIconByKey } from "@/components/landing";

export function CredibilityStrip() {
  const items = getCredibility();

  return (
    <section
      aria-label="Kredibilitas"
      className="border-b border-neutral-200 bg-neutral-50 px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
    >
      <ul className="mx-auto grid max-w-md grid-cols-1 divide-y divide-neutral-200 rounded-2xl border border-neutral-200 bg-white shadow-xs sm:max-w-6xl sm:grid-cols-3 sm:divide-x sm:divide-y-0 lg:max-w-7xl">
        {items.map((item) => {
          const Icon = credibilityIconByKey(item.icon);
          return (
            <li
              key={item.id}
              className="flex items-center gap-4 px-5 py-4 lg:px-7 lg:py-5"
            >
              <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary-dark">
                <Icon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="font-display text-lg font-bold uppercase leading-tight tracking-[0.02em] text-neutral-900">
                  {item.label}
                </p>
                {item.supportingLine ? (
                  <p className="mt-0.5 text-[13px] leading-snug text-neutral-600 lg:text-sm">
                    {item.supportingLine}
                  </p>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
