/**
 * Tests for AdminDashboardPage KPI accuracy and reconciliation.
 */

import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import { resetDomainStore } from "@/lib/domain";

vi.mock("../PembayaranActionButtons", () => ({
  default: ({ pembayaranId }: { pembayaranId: string }) => (
    <div data-testid={`pembayaran-actions-${pembayaranId}`} />
  ),
}));

import AdminDashboardPage from "../page";

beforeEach(() => {
  resetDomainStore();
});

afterEach(cleanup);

describe("AdminDashboardPage", () => {
  it("menampilkan KPI Instruktur dengan jumlah cabang aktif instruktur yang sebenarnya (3, bukan 5)", async () => {
    render(await AdminDashboardPage());

    const instrukturLabel = screen.getByText("Instruktur");
    const instrukturTile = instrukturLabel.closest("div")?.parentElement;
    expect(instrukturTile).not.toBeNull();

    expect(within(instrukturTile!).getByText("3")).toBeInTheDocument();
    expect(
      within(instrukturTile!).getByText("aktif di 3 cabang"),
    ).toBeInTheDocument();
    expect(screen.queryByText(/aktif di 5 cabang/i)).not.toBeInTheDocument();
  });

  it("menghitung bucket status siswa efektif secara konsisten dengan direktori siswa", async () => {
    render(await AdminDashboardPage());

    const siswaLabel = screen.getByText("Total Siswa");
    const siswaTile = siswaLabel.closest("div")?.parentElement;
    expect(siswaTile).not.toBeNull();

    expect(within(siswaTile!).getByText("2 aktif")).toBeInTheDocument();
    expect(within(siswaTile!).getByText("2 menunggu")).toBeInTheDocument();
    expect(within(siswaTile!).getByText("1 selesai")).toBeInTheDocument();
  });
});
