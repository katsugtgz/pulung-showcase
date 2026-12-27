import "@testing-library/jest-dom/vitest";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

vi.mock("@/lib/catalog-data", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/catalog-data")>();
  return {
    ...actual,
    getClusters: () => [
      {
        id: "cluster-a",
        region: "Surabaya Selatan & Timur (MERR / Rungkut / Juanda)",
        whatsapp: "0851-0087-0957",
        instagram: "@pulung_drivingcourse",
      },
    ],
  };
});

import CaraPakaiPage from "../page";

afterEach(cleanup);

describe("CaraPakaiPage", () => {
  it("normalizes domestic cluster WhatsApp numbers via toInternationalDigits for wa.me links", async () => {
    render(await CaraPakaiPage());

    const waLink = screen.getByRole("link", {
      name: /Surabaya Selatan & Timur/i,
    });
    expect(waLink).toHaveAttribute("href", "https://wa.me/6285100870957");
  });
});
