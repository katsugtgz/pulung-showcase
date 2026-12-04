"use client";

import { useEffect, useState } from "react";
import { getStickyCta } from "@/lib/copy";
import { WhatsappIcon } from "@/components/landing/icons";

/*
 * StickyCta — mobile-only floating bottom CTA bar (story #20).
 *
 * Uses WhatsApp dark green (#075E54, 7.67:1 AAA on white) so every WhatsApp
 * CTA shares one unmistakable color meaning. Starts hidden when
 * IntersectionObserver is available (revealing only after scrolling past #hero)
 * and falls back to visible when IntersectionObserver is undefined (failsafe).
 */
export function StickyCta() {
  const cta = getStickyCta();
  // Start hidden on both SSR and initial client paint (zero hydration mismatch,
  // zero flash over Hero). Falls back to visible in useEffect if IO is absent.
  const [hidden, setHidden] = useState(true);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") {
      setHidden(false);
      return;
    }
    const hero = document.getElementById("hero");
    const lokasi = document.getElementById("lokasi");
    const finalCta = document.getElementById("final-cta");
    const footer = document.querySelector("footer");
    const targets: Element[] = [];
    if (hero) targets.push(hero);
    if (lokasi) targets.push(lokasi);
    if (finalCta) targets.push(finalCta);
    if (footer) targets.push(footer);
    if (targets.length === 0) {
      setHidden(false);
      return;
    }

    const intersecting = new Set<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            intersecting.add(entry.target);
          } else {
            intersecting.delete(entry.target);
          }
        }
        setHidden(intersecting.size > 0);
        setReady(true);
      },
      { threshold: 0 },
    );
    for (const t of targets) io.observe(t);
    return () => io.disconnect();
  }, []);

  return (
    <a
      href={cta.href}
      aria-label={cta.label}
      aria-hidden={ready && hidden ? true : undefined}
      tabIndex={ready && hidden ? -1 : undefined}
      className={[
        "t-sticky-cta",
        "lg:hidden",
        "fixed bottom-0 left-0 right-0 z-20",
        "flex min-h-13 items-center justify-center gap-2.5",
        "border-t border-white/25 bg-[#075E54] px-4 pt-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))]",
        "font-display text-sm font-bold uppercase tracking-[0.08em] text-white",
        ready ? "motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out" : "",
        hidden
          ? "translate-y-full pointer-events-none"
          : "translate-y-0 shadow-[0_-4px_16px_rgba(15,23,42,0.2)]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <WhatsappIcon className="h-4 w-4 flex-shrink-0" />
      <span>{cta.label}</span>
    </a>
  );
}
