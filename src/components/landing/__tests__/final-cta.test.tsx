import "@testing-library/jest-dom/vitest";
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { FinalCta } from "../final-cta";
import { getCta, getSectionBody, getSectionHeader } from "@/lib/copy";

afterEach(cleanup);

/*
 * FinalCta — closing conversion band after FAQ (Primary Band #2 per
 * design-contract §5). Pairs ONE red conversion CTA (#lokasi) with a non-red
 * secondary outline CTA (#packages) per design-contract §13.
 */
describe("FinalCta", () => {
  it("pairs one primary red CTA (#lokasi) with one secondary non-red CTA (#packages)", () => {
    render(<FinalCta />);
    const cta = getCta();
    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(2);
    const primary = screen.getByRole("link", { name: new RegExp(cta.primary) });
    const secondary = screen.getByRole("link", { name: new RegExp(cta.secondary) });
    expect(primary).toHaveAttribute("href", "#lokasi");
    expect(secondary).toHaveAttribute("href", "#packages");
  });

  it("routes the primary CTA to #lokasi (cluster-routed LocationPicker handoff, not wa.me)", () => {
    render(<FinalCta />);
    const cta = getCta();
    const link = screen.getByRole("link", { name: new RegExp(cta.primary) });
    expect(link).toHaveAttribute("href", "#lokasi");
    expect(link.getAttribute("href")).not.toMatch(/^https:\/\/wa\.me\//);
  });

  it("uses the accent-red surface only on the primary CTA with white separating border", () => {
    render(<FinalCta />);
    const cta = getCta();
    const primary = screen.getByRole("link", { name: new RegExp(cta.primary) });
    const secondary = screen.getByRole("link", { name: new RegExp(cta.secondary) });
    expect(primary.className).toMatch(/bg-accent/);
    expect(primary.className).toMatch(/text-white/);
    expect(primary.className).toMatch(/border-white/);
    expect(secondary.className).not.toMatch(/bg-accent/);
  });

  it("reserves >=48px touch target (py-3.5 or larger on text-base)", () => {
    render(<FinalCta />);
    const cta = getCta();
    const link = screen.getByRole("link", { name: new RegExp(cta.primary) });
    const paddingMatch = link.className.match(/\bpy-(\d(?:\.\d)?)\b/);
    expect(paddingMatch).not.toBeNull();
    const paddingValue = Number.parseFloat(paddingMatch![1]);
    expect(paddingValue).toBeGreaterThanOrEqual(3.5);
  });

  it("does not invent owner-unverified marketing claims", () => {
    const { container } = render(<FinalCta />);
    const text = (container.textContent ?? "").toLowerCase();
    const forbidden = [
      "dijamin lulus",
      "terbaik",
      "nomor 1",
      "populer",
      "termurah",
    ];
    for (const word of forbidden) {
      expect(text).not.toContain(word);
    }
  });

  it("uses the bg-primary dark polarity surface (design-contract §5 second band)", () => {
    const { container } = render(<FinalCta />);
    const section = container.querySelector("section");
    expect(section).not.toBeNull();
    expect(section!.className).toMatch(/bg-primary\b/);
  });

  it("renders the H2 from getSectionHeader('final-cta') — no hardcoded headline", () => {
    render(<FinalCta />);
    const expected = getSectionHeader("final-cta");
    const h2 = screen.getByRole("heading", { level: 2 });
    expect(h2).toHaveTextContent(expected);
  });

  it("renders the body from getSectionBody('final-cta') — never the testimonials placeholder", () => {
    render(<FinalCta />);
    const expected = getSectionBody("final-cta");
    const testimonialsPlaceholder = getSectionBody("testimonials");
    expect(expected).not.toBe(testimonialsPlaceholder);
    expect(screen.getByText(expected)).toBeInTheDocument();
    expect(
      screen.queryByText(testimonialsPlaceholder),
    ).not.toBeInTheDocument();
  });

  it("stays free of cartoon raster stickers (design contract §8)", () => {
    const { container } = render(<FinalCta />);
    expect(container.querySelectorAll('img[src*="stickers"]')).toHaveLength(0);
  });
});
