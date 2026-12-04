import Link from "next/link";
import { getSocialPosts } from "@/lib/catalog-data";
import type { SocialPlatform } from "@/lib/catalog-data";
import {
  ArrowRightIcon,
  InstagramIcon,
  TiktokIcon,
} from "@/components/landing/icons";
import { PretextText } from "@/components/pretext-text";
import { SectionHeader } from "@/components/ui";
import { FOCUS_RING } from "@/lib/ui";

const PLATFORM_ICON: Record<SocialPlatform, typeof InstagramIcon> = {
  instagram: InstagramIcon,
  tiktok: TiktokIcon,
};

const PLATFORM_LABEL: Record<SocialPlatform, string> = {
  instagram: "Instagram",
  tiktok: "TikTok",
};

const PLATFORM_CHIP: Record<SocialPlatform, string> = {
  instagram: "border-primary/25 bg-primary/10 text-primary-dark",
  tiktok: "border-neutral-300 bg-neutral-100 text-neutral-900",
};

export function SocialCards() {
  const posts = getSocialPosts();

  return (
    <section
      aria-labelledby="sosial-heading"
      className="bg-neutral-50 px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
    >
      <div className="mx-auto max-w-md md:max-w-5xl lg:max-w-7xl">
        <SectionHeader
          id="sosial-heading"
          eyebrow="Media Sosial"
          title="Ikuti Kami"
          description="Aktivitas terbaru Pulung di media sosial."
        />

        <ul className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => {
            const Icon = PLATFORM_ICON[post.platform];
            const chip = PLATFORM_CHIP[post.platform];
            const label = PLATFORM_LABEL[post.platform];
            return (
              <li key={post.id} className="h-full">
                <a
                  href={post.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`group flex h-full flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-primary/45 hover:shadow-md ${FOCUS_RING.light}`}
                >
                  <div className="flex items-center gap-3 border-b border-neutral-100 px-5 py-4">
                    <span
                      className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl border ${chip}`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <div className="flex min-w-0 flex-col">
                      <span className="font-display text-xs font-semibold uppercase tracking-wider text-neutral-600">
                        {label}
                      </span>
                      <PretextText
                        text={post.account}
                        font="700 14px Inter, ui-sans-serif, system-ui, sans-serif"
                        lineHeight={20}
                        maxLines={2}
                        className="text-sm font-bold text-neutral-900"
                        fallbackClassName="truncate text-sm font-bold text-neutral-900"
                      />
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <p className="line-clamp-3 text-sm leading-relaxed text-neutral-700 text-pretty">
                      {post.captionPreview}
                    </p>
                    <p className="mt-auto flex items-center gap-1.5 pt-5 text-[13px] font-bold uppercase tracking-wide text-primary-dark transition group-hover:text-primary">
                      Lihat di {label}
                      <ArrowRightIcon className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 motion-reduce:group-hover:translate-x-0" />
                    </p>
                  </div>
                </a>
              </li>
            );
          })}
        </ul>

        <p className="mt-7 text-center text-sm text-neutral-700">
          Belum tahu paket mana yang cocok?{" "}
          <Link
            href="#packages"
            className={`inline-flex min-h-11 items-center rounded-md px-1 font-semibold text-primary-dark underline underline-offset-4 hover:text-primary ${FOCUS_RING.light}`}
          >
            Lihat pilihan paket
          </Link>
        </p>
      </div>
    </section>
  );
}
