import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { StickyCta } from "../sticky-cta";
import { getStickyCta } from "@/lib/copy";

/*
 * jsdom does not ship IntersectionObserver. StickyCta falls back to
 * "always visible" when it is unavailable (the spec requires the CTA to never
 * disappear if the observer cannot be set up).
 */
beforeEach(() => {
  vi.stubGlobal("IntersectionObserver", undefined);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

/*
 * StickyCta (issue #50 story #20) — mobile-only floating CTA. Routes to
 * #lokasi (per getStickyCta()) so the prospect hands off to the cluster-routed
 * WhatsApp picker rather than a generic number.
 */
describe("StickyCta", () => {
  it("renders an anchor linking to #lokasi (business-bug guard)", () => {
    render(<StickyCta />);
    const cta = getStickyCta();
    const link = screen.getByRole("link", { name: cta.label });
    expect(link).toHaveAttribute("href", "#lokasi");
    // Defense against regressing to a hardcoded wa.me link — sticky CTA hands
    // off to the LocationPicker for cluster routing.
    expect(link.getAttribute("href")).not.toMatch(/^https:\/\/wa\.me\//);
  });

  it("is mobile-only: the rendered link carries the lg:hidden class", () => {
    render(<StickyCta />);
    const cta = getStickyCta();
    const link = screen.getByRole("link", { name: cta.label });
    expect(link.className).toContain("lg:hidden");
  });

  it("uses the WhatsApp glyph (svg) inline with the label", () => {
    render(<StickyCta />);
    const cta = getStickyCta();
    const link = screen.getByRole("link", { name: cta.label });
    const svg = link.querySelector("svg");
    expect(svg).not.toBeNull();
  });

  it("stays visible when IntersectionObserver is unavailable (failsafe)", () => {
    render(<StickyCta />);
    const cta = getStickyCta();
    const link = screen.getByRole("link", { name: cta.label });
    // The component never applies the hide transform when the observer cannot
    // be set up — i.e. translate-y-full must NOT be set in this env.
    expect(link.className).not.toContain("translate-y-full");
    expect(link.className).toContain("translate-y-0");
  });

  it("uses the WhatsApp-first label from @/lib/copy (no hardcoded string)", () => {
    render(<StickyCta />);
    const cta = getStickyCta();
    expect(screen.getByRole("link", { name: cta.label })).toBeInTheDocument();
  });

  it("includes the t-sticky-cta hook class and omits aria-hidden/tabindex in SSR markup", () => {
    const html = renderToStaticMarkup(<StickyCta />);
    const container = document.createElement("div");
    container.innerHTML = html;
    const link = container.querySelector("a");
    expect(link).not.toBeNull();
    expect(link).toHaveClass("t-sticky-cta");
    expect(link).not.toHaveAttribute("aria-hidden");
    expect(link).not.toHaveAttribute("tabindex");
  });

  it("toggles aria-hidden, tabIndex, and shadow cleanly across IntersectionObserver states", () => {
    let observerCallback: IntersectionObserverCallback | undefined;
    class MockIntersectionObserver implements IntersectionObserver {
      readonly root = null;
      readonly rootMargin = "0px";
      readonly thresholds = [0];
      constructor(cb: IntersectionObserverCallback) {
        observerCallback = cb;
      }
      observe() {}
      unobserve() {}
      disconnect() {}
      takeRecords(): IntersectionObserverEntry[] {
        return [];
      }
    }
    vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);

    const { container } = render(
      <>
        <div id="hero" />
        <StickyCta />
      </>,
    );
    const hero = container.querySelector("#hero")!;
    const link = container.querySelector("a.t-sticky-cta")!;
    expect(observerCallback).toBeDefined();

    // Intersecting #hero -> hidden: aria-hidden="true", tabindex="-1", no shadow
    act(() => {
      observerCallback!(
        [{ target: hero, isIntersecting: true } as IntersectionObserverEntry],
        {} as IntersectionObserver,
      );
    });
    expect(link).toHaveAttribute("aria-hidden", "true");
    expect(link).toHaveAttribute("tabindex", "-1");
    expect(link.className).toContain("translate-y-full");
    expect(link.className).not.toContain("shadow-[0_-4px_16px_rgba(15,23,42,0.2)]");

    // Scrolled past #hero -> visible: no aria-hidden/tabindex, shadow applied
    act(() => {
      observerCallback!(
        [{ target: hero, isIntersecting: false } as IntersectionObserverEntry],
        {} as IntersectionObserver,
      );
    });
    expect(link).not.toHaveAttribute("aria-hidden");
    expect(link).not.toHaveAttribute("tabindex");
    expect(link.className).toContain("translate-y-0");
    expect(link.className).toContain("shadow-[0_-4px_16px_rgba(15,23,42,0.2)]");
  });
});
