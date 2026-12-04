import Link from "next/link";
import { getClusters } from "@/lib/catalog-data";
import { InstagramIcon, WhatsappIcon } from "@/components/landing/icons";
import { BrandWordmark } from "@/components/ui";
import { FOCUS_RING } from "@/lib/ui";

const FOOTER_NAV: ReadonlyArray<{ href: string; label: string }> = [
  { href: "#cara-kerja", label: "Cara Kerja" },
  { href: "#packages", label: "Paket" },
  { href: "#lokasi", label: "Lokasi" },
  { href: "#faq", label: "FAQ" },
];

function splitClusterRegion(region: string): { title: string; areas?: string } {
  const match = region.match(/^([^(]+?)\s*\(([^)]+)\)$/);
  if (!match) return { title: region };
  return {
    title: match[1].trim(),
    areas: match[2]
      .split(/[\/,]/)
      .map((s) => s.trim())
      .filter(Boolean)
      .join(" · "),
  };
}

/*
 * Footer — anchored on bg-primary-dark (#185A99), remaining cleanly inside
 * design-contract §5's primary dark polarity (zero 4th dark charcoal band).
 */
export function Footer() {
  const clusters = getClusters();

  return (
    <footer className="border-t border-white/20 bg-primary-dark px-4 pb-10 pt-14 text-white sm:px-6 lg:px-8 lg:pt-16">
      <div className="mx-auto max-w-md lg:max-w-7xl">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[0.85fr_1.45fr] lg:items-start">
          {/* Brand column */}
          <div className="flex flex-col items-start text-left">
            <BrandWordmark size="md" surface="dark" />
            <p className="mt-4 font-display text-sm font-semibold uppercase tracking-[0.16em] text-white">
              Kursus Mengemudi Surabaya
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-white/90">
              Safe Drive Training · Berdiri sejak 2000
            </p>

            {/* Footer nav — visible across mobile & desktop with >=44px targets */}
            <nav
              aria-label="Navigasi kaki halaman"
              className="mt-5 flex flex-wrap gap-x-5 gap-y-1"
            >
              {FOOTER_NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex min-h-11 items-center rounded-md text-sm font-semibold text-white/95 underline-offset-4 transition hover:text-white hover:underline ${FOCUS_RING.dark}`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Cluster admin directory — crisp solid borders & 2-line hierarchy */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {clusters.map((cluster) => {
              const { title, areas } = splitClusterRegion(cluster.region);
              return (
                <div
                  key={cluster.id}
                  className="rounded-2xl border border-white/25 bg-primary/45 p-5"
                >
                  <p className="font-display text-lg font-bold uppercase leading-snug tracking-[0.02em] text-white">
                    {title}
                  </p>
                  {areas ? (
                    <p className="mt-1 text-sm text-white/90">{areas}</p>
                  ) : null}
                  <div className="mt-3.5 flex flex-col gap-1 text-sm">
                    <a
                      href={`https://wa.me/${cluster.whatsapp.replace(/\D+/g, "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex min-h-11 w-fit items-center gap-2.5 rounded-lg py-1.5 font-display text-base font-semibold tracking-wide text-white transition hover:underline ${FOCUS_RING.dark}`}
                    >
                      <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-md border border-white/30 bg-[#075E54] text-white">
                        <WhatsappIcon className="h-4 w-4" />
                      </span>
                      <span>{cluster.whatsapp}</span>
                    </a>
                    <a
                      href={`https://instagram.com/${cluster.instagram.replace("@", "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex min-h-11 w-fit items-center gap-2.5 rounded-lg py-1.5 text-white/95 transition hover:text-white hover:underline ${FOCUS_RING.dark}`}
                    >
                      <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-md border border-white/30 bg-primary-dark text-white">
                        <InstagramIcon className="h-4 w-4" />
                      </span>
                      <span>{cluster.instagram}</span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom bar: accreditation & credit */}
        <div className="mt-10 flex flex-col items-start justify-between gap-2 border-t border-white/20 pt-6 text-[13px] text-white/90 sm:flex-row sm:items-center">
          <p className="font-semibold uppercase tracking-widest text-white">
            Terdaftar KORLANTAS POLRI &amp; Dishub Surabaya
          </p>
          <p>
            Demo oleh <span className="font-semibold text-white">RW Dev</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
