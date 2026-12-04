import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

const mockGetMySiswaId = vi.fn();

vi.mock("@clerk/nextjs/server", () => ({
  auth: vi.fn(async () => ({ userId: null })),
}));

vi.mock("@/lib/auth/siswa-id", () => ({
  getMySiswaId: (userId: string | null) => mockGetMySiswaId(userId),
}));

import { addSesi, resetDomainStore } from "@/lib/domain";
import SiswaDashboardPage from "../page";

beforeEach(() => {
  resetDomainStore();
  mockGetMySiswaId.mockReset();
});

afterEach(cleanup);

describe("SiswaDashboardPage", () => {
  it("counts completed (selesai) sessions in tracked progress for siswa-004", async () => {
    mockGetMySiswaId.mockReturnValue("siswa-004");

    render(await SiswaDashboardPage());

    expect(screen.getByText("1 dari 8 sesi")).toBeInTheDocument();
  });

  it("sums both selesai and dipesan sessions in tracked progress", async () => {
    mockGetMySiswaId.mockReturnValue("siswa-004");
    addSesi({
      instrukturId: "instruktur-001",
      branchId: "gunung-anyar",
      date: "2026-08-01",
      startTime: "09:00",
      endTime: "10:00",
      status: "dipesan",
      siswaId: "siswa-004",
    });

    render(await SiswaDashboardPage());

    expect(screen.getAllByText("2 dari 8 sesi")).toHaveLength(2);
  });
});
