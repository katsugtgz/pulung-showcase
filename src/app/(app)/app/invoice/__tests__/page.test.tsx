import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

vi.mock("@clerk/nextjs/server", () => ({
  auth: vi.fn(async () => ({ userId: null })),
}));

vi.mock("@/components/pretext-text", () => ({
  PretextText: (props: {
    text: string;
    font: string;
    lineHeight: number;
    maxLines?: number;
    className?: string;
    fallbackClassName?: string;
  }) => (
    <div
      data-testid="pretext-text"
      data-font={props.font}
      data-line-height={String(props.lineHeight)}
      data-class-name={props.className ?? ""}
      data-fallback-class-name={props.fallbackClassName ?? ""}
    >
      {props.text}
    </div>
  ),
}));

import { resetDomainStore } from "@/lib/domain";
import InvoicePage from "../page";

beforeEach(() => {
  resetDomainStore();
});

afterEach(cleanup);

describe("InvoicePage", () => {
  it("passes text-sm aligned font (14px) and lineHeight (20) props to PretextText", async () => {
    render(await InvoicePage());

    const el = screen.getByTestId("pretext-text");
    expect(el.getAttribute("data-font")).toContain("14px");
    expect(Number(el.getAttribute("data-line-height"))).toBe(20);
    expect(el.getAttribute("data-class-name")).toContain("text-sm");
    expect(el.getAttribute("data-fallback-class-name")).toContain("text-sm");
  });
});
