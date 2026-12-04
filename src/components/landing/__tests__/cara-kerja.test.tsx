import "@testing-library/jest-dom/vitest";
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { CaraKerja } from "../cara-kerja";
import { getCaraKerja, getSectionBody, getSectionHeader } from "@/lib/copy";

afterEach(cleanup);

/*
 * Cara Kerja (issue #50 story #4 + story #9) — three ordered steps sourced
 * from `getCaraKerja()`. Header + body from the copy module's section API.
 * The component is a Server Component (no client state) so the assertions are
 * pure render checks.
 */
describe("CaraKerja", () => {
  it("renders the PAS section header + body from the copy module", () => {
    render(<CaraKerja />);
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: getSectionHeader("cara-kerja"),
      }),
    ).toBeInTheDocument();
    expect(screen.getByText(getSectionBody("cara-kerja"))).toBeInTheDocument();
  });

  it("renders exactly three steps in an <ol> (story #4)", () => {
    render(<CaraKerja />);
    const list = screen.getByRole("list");
    expect(list.tagName).toBe("OL");
    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(getCaraKerja().length);
    expect(getCaraKerja()).toHaveLength(3);
  });

  it("renders every step title from the copy module as an <h3>", () => {
    render(<CaraKerja />);
    for (const step of getCaraKerja()) {
      expect(
        screen.getByRole("heading", { level: 3, name: step.title }),
      ).toBeInTheDocument();
    }
  });

  it("renders every step description from the copy module (no hardcoded copy)", () => {
    render(<CaraKerja />);
    for (const step of getCaraKerja()) {
      expect(screen.getByText(step.description)).toBeInTheDocument();
    }
  });

  it("renders a NumberBadge glyph (svg) inside every step", () => {
    render(<CaraKerja />);
    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(getCaraKerja().length);
    for (const item of items) {
      const svg = item.querySelector("svg");
      expect(svg).not.toBeNull();
    }
  });

  it("keeps Cara Kerja free of decorative cartoon raster stickers (design contract §8)", () => {
    const { container } = render(<CaraKerja />);
    expect(container.querySelectorAll('img[src*="stickers"]')).toHaveLength(0);
  });

  it("disables step card transitions and hover lift under prefers-reduced-motion", () => {
    render(<CaraKerja />);
    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(getCaraKerja().length);
    for (const item of items) {
      expect(item).toHaveClass(
        "motion-reduce:transition-none",
        "motion-reduce:hover:translate-none",
      );
    }
  });
});

