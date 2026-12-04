"use client";

import { useState } from "react";
import { getFaq, getSectionBody, getSectionHeader } from "@/lib/copy";
import { ChevronDownIcon, WhatsappIcon } from "@/components/landing/icons";
import { SectionHeader } from "@/components/ui";
import { buttonClasses, cardClasses, FOCUS_RING } from "@/lib/ui";

/*
 * FAQ (#faq) — WAI-ARIA compliant single-open accordion (each trigger wrapped in
 * <h3>, button text stays strictly entry.question for screen-reader clarity and
 * faq.test.tsx exact label checks). Left-aligned 2-column desktop rhythm.
 */
export function Faq() {
  const [openId, setOpenId] = useState<string | null>(null);
  const faq = getFaq();

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="scroll-mt-32 border-t border-neutral-200 bg-white px-4 py-14 sm:px-6 lg:scroll-mt-24 lg:px-8 lg:py-20"
    >
      <div className="mx-auto grid max-w-md items-start gap-8 lg:max-w-7xl lg:grid-cols-[0.72fr_1.28fr] lg:gap-12">
        <div className="flex flex-col gap-6 lg:sticky lg:top-24">
          <SectionHeader
            id="faq-heading"
            eyebrow="Tanya Jawab"
            title={getSectionHeader("faq")}
            description={getSectionBody("faq")}
          />

          <div className={cardClasses("tinted", "hidden p-5 lg:block")}>
            <p className="font-display text-base font-bold uppercase tracking-[0.02em] text-neutral-900">
              Butuh info lebih lanjut?
            </p>
            <p className="mt-1 text-[13px] leading-relaxed text-neutral-700">
              Admin klaster siap membantu pilih paket, cek ketersediaan jadwal,
              dan info area jemput.
            </p>
            <a
              href="#lokasi"
              className={buttonClasses({
                variant: "whatsapp",
                size: "sm",
                className: "mt-3.5",
              })}
            >
              <WhatsappIcon className="h-4 w-4 flex-shrink-0" />
              <span>Tanya Admin via WhatsApp</span>
            </a>
          </div>
        </div>

        <ul
          aria-label="Daftar pertanyaan"
          className="divide-y divide-neutral-200 overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xs"
        >
          {faq.map((entry) => {
            const open = openId === entry.id;
            return (
              <li
                key={entry.id}
                className={open ? "bg-primary/[0.04]" : "bg-white"}
              >
                <h3>
                  <button
                    type="button"
                    id={`faq-q-${entry.id}`}
                    aria-expanded={open}
                    aria-controls={`faq-a-${entry.id}`}
                    onClick={() =>
                      setOpenId((cur) => (cur === entry.id ? null : entry.id))
                    }
                    className={`group flex min-h-14 w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-neutral-900 transition hover:bg-neutral-50 hover:text-primary-dark sm:px-6 sm:text-base ${FOCUS_RING.light}`}
                  >
                    <span>{entry.question}</span>
                    <span
                      aria-hidden="true"
                      className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg border transition ${
                        open
                          ? "border-primary bg-primary text-white"
                          : "border-neutral-500 bg-white text-primary-dark group-hover:border-primary"
                      }`}
                    >
                      <ChevronDownIcon
                        className={
                          open
                            ? "h-4 w-4 rotate-180 transition-transform duration-200"
                            : "h-4 w-4 transition-transform duration-200"
                        }
                      />
                    </span>
                  </button>
                </h3>
                <div
                  id={`faq-a-${entry.id}`}
                  role="region"
                  aria-labelledby={`faq-q-${entry.id}`}
                  hidden={!open}
                  className="px-5 pb-5 pr-12 text-sm leading-relaxed text-neutral-700 text-pretty sm:px-6 sm:pb-6"
                >
                  {entry.answer}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
