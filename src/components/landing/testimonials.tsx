import Image from "next/image";
import {
  getSectionBody,
  getSectionEyebrow,
  getSectionHeader,
  getTestimonials,
} from "@/lib/copy";
import type { TestimonialEntry } from "@/lib/copy";
import { getMapsRating } from "@/lib/maps-reviews";
import { PretextText } from "@/components/pretext-text";
import { StarIcon } from "@/components/landing/icons";
import { SectionHeader } from "@/components/ui";

function initialsOf(name: string): string {
  return name.trim().charAt(0).toUpperCase() || "?";
}

const AVATAR_TONES = [
  "bg-primary text-white",
  "bg-primary-dark text-white",
  "bg-neutral-800 text-white",
] as const;

function TestimonialCard({
  entry,
  index,
}: {
  entry: TestimonialEntry;
  index: number;
}) {
  const avatarTone = AVATAR_TONES[index % AVATAR_TONES.length];
  const needsCapitalize = entry.name === entry.name.toLowerCase();

  return (
    <figure className="flex h-full flex-col rounded-2xl border border-neutral-200 bg-neutral-50/75 p-6 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-primary/35 hover:bg-white hover:shadow-md">
      <div
        className="flex items-center gap-0.5 text-amber-600"
        role="img"
        aria-label="5 dari 5 bintang"
      >
        {Array.from({ length: 5 }).map((_, i) => (
          <StarIcon key={i} className="h-4 w-4" />
        ))}
      </div>

      {/* Verbatim curated concise 5-star review — generous bottom gap prevents divider collision */}
      <blockquote className="mb-5 mt-3.5 text-sm leading-relaxed text-neutral-800 text-pretty">
        &ldquo;{entry.quote}&rdquo;
      </blockquote>

      <figcaption className="mt-auto flex items-center gap-3 border-t border-neutral-200/80 pt-4">
        <span
          aria-hidden="true"
          className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg font-display text-lg font-bold ${avatarTone}`}
        >
          {initialsOf(entry.name)}
        </span>
        <div className="min-w-0 flex-1">
          <PretextText
            text={entry.name}
            font="600 14px Inter, ui-sans-serif, system-ui, sans-serif"
            lineHeight={20}
            maxLines={2}
            className={`text-sm font-semibold text-neutral-900 ${needsCapitalize ? "capitalize" : ""}`}
            fallbackClassName={`truncate text-sm font-semibold text-neutral-900 ${needsCapitalize ? "capitalize" : ""}`}
          />
          {entry.context ? (
            <PretextText
              text={entry.context}
              font="400 13px Inter, ui-sans-serif, system-ui, sans-serif"
              lineHeight={18}
              maxLines={2}
              className="text-[13px] text-neutral-600"
              fallbackClassName="truncate text-[13px] text-neutral-600"
            />
          ) : null}
        </div>
        <span
          role="img"
          aria-label="Sumber: Google"
          className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg border border-neutral-200 bg-white"
        >
          <Image src="/images/google-g.svg" alt="" width={16} height={17} />
        </span>
      </figcaption>
    </figure>
  );
}

export function Testimonials() {
  const testimonials = getTestimonials();
  const { rating, reviewCount } = getMapsRating();
  const ratingLabel = rating.toLocaleString("id-ID", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });

  return (
    <section
      aria-labelledby="testimoni-heading"
      className="border-y border-neutral-200 bg-white px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
    >
      <div className="mx-auto max-w-md md:max-w-5xl lg:max-w-7xl">
        {/* Header + cohesive Google Rating summary badge aligned cleanly to heading */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <SectionHeader
            id="testimoni-heading"
            eyebrow={getSectionEyebrow("testimonials")}
            title={getSectionHeader("testimonials")}
          />

          <div className="inline-flex w-fit items-center gap-4 rounded-2xl border border-neutral-200 bg-neutral-50 px-5 py-3.5 shadow-xs">
            <span className="font-display text-5xl font-bold leading-none tracking-[0.01em] tabular-nums text-neutral-900">
              {ratingLabel}
            </span>
            <div className="h-10 w-px bg-neutral-300" aria-hidden="true" />
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-1.5">
                <div
                  className="flex items-center gap-0.5 text-amber-600"
                  aria-hidden="true"
                >
                  {Array.from({ length: 5 }).map((_, i) => (
                    <StarIcon key={i} className="h-4 w-4" />
                  ))}
                </div>
                <span
                  role="img"
                  aria-label="Sumber: Google"
                  className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-neutral-200 bg-white"
                >
                  <Image
                    src="/images/google-g.svg"
                    alt=""
                    width={13}
                    height={14}
                  />
                </span>
              </div>
              <p className="text-[13px] font-semibold text-neutral-700">
                dari {reviewCount} ulasan Google
              </p>
            </div>
          </div>
        </div>

        {testimonials.length > 0 ? (
          <ul className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {testimonials.map((t, index) => (
              <li key={t.id} className="h-full">
                <TestimonialCard entry={t} index={index} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-6 rounded-2xl border border-dashed border-neutral-400 bg-neutral-50 px-5 py-8 text-center text-sm italic leading-relaxed text-neutral-600">
            {getSectionBody("testimonials")}
          </p>
        )}
      </div>
    </section>
  );
}
