/**
 * Tests for OnboardingChecklist (slim collapsible banner variant).
 */

import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { OnboardingChecklist } from "../onboarding-checklist";

const STORAGE_KEY = "pulung_admin_onboarding_dismissed";

const storageMock: Record<string, string> = {};
const localStorageMock = {
  getItem: vi.fn((key: string) => storageMock[key] ?? null),
  setItem: vi.fn((key: string, value: string) => {
    storageMock[key] = value;
  }),
  removeItem: vi.fn((key: string) => {
    delete storageMock[key];
  }),
  clear: vi.fn(() => {
    for (const key in storageMock) delete storageMock[key];
  }),
  length: 0,
  key: vi.fn(() => null),
};

Object.defineProperty(globalThis, "localStorage", {
  value: localStorageMock,
  writable: true,
});

beforeEach(() => {
  for (const key in storageMock) delete storageMock[key];
  vi.clearAllMocks();
  localStorageMock.getItem.mockImplementation(
    (key: string) => storageMock[key] ?? null,
  );
  localStorageMock.setItem.mockImplementation((key: string, value: string) => {
    storageMock[key] = value;
  });
  localStorageMock.clear.mockImplementation(() => {
    for (const key in storageMock) delete storageMock[key];
  });
});

afterEach(cleanup);

describe("OnboardingChecklist", () => {
  it("menampilkan banner ringkas default collapsed agar KPI dan antrean tampil di atas lipatan", () => {
    render(<OnboardingChecklist />);
    expect(screen.getByText(/Panduan Awal Admin/i)).toBeInTheDocument();
    const toggle = screen.getByRole("button", { name: /Lihat panduan/i });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryAllByRole("link")).toHaveLength(0);
  });

  it("menampilkan semua 5 modul tautan setelah panduan dibuka", async () => {
    const user = userEvent.setup();
    render(<OnboardingChecklist />);

    await user.click(screen.getByRole("button", { name: /Lihat panduan/i }));

    expect(screen.getAllByRole("link")).toHaveLength(5);
    expect(
      screen.getByRole("link", { name: /Kelola Data Siswa/i }),
    ).toHaveAttribute("href", "/admin/siswa");
    expect(
      screen.getByRole("link", { name: /Atur Jadwal Instruktur/i }),
    ).toHaveAttribute("href", "/admin/jadwal-instruktur");
    expect(
      screen.getByRole("link", { name: /Kelola Jadwal Siswa/i }),
    ).toHaveAttribute("href", "/admin/jadwal-siswa");
    expect(
      screen.getByRole("link", { name: /Ekspor Data Excel/i }),
    ).toHaveAttribute("href", "/admin/ekspor");
    expect(
      screen.getByRole("link", { name: /Konfirmasi Pembayaran/i }),
    ).toHaveAttribute("href", "#pending-heading");
  });

  it("menyembunyikan banner dan menyimpan status dismiss ke localStorage saat Tutup diklik", async () => {
    const user = userEvent.setup();
    render(<OnboardingChecklist />);

    await user.click(
      screen.getByRole("button", { name: /Tutup panduan awal admin/i }),
    );

    expect(screen.queryByText(/Panduan Awal Admin/i)).not.toBeInTheDocument();
    expect(localStorageMock.setItem).toHaveBeenCalledWith(STORAGE_KEY, "true");
  });

  it("tidak ditampilkan jika localStorage sudah di-set dismissed", () => {
    storageMock[STORAGE_KEY] = "true";
    render(<OnboardingChecklist />);
    expect(screen.queryByText(/Panduan Awal Admin/i)).not.toBeInTheDocument();
  });
});
