/**
 * Tests for SiswaDirectory accessible links (#49), EditSiswaForm autocomplete (#35),
 * and persistent LiveCallout regions on siswa forms (#3).
 */

import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

vi.mock("../actions", () => ({
  updateSiswaAction: vi.fn(),
  advanceEnrollmentStatusAction: vi.fn(),
}));

import {
  SiswaDirectory,
  type SiswaDirectoryRow,
} from "../siswa-directory";
import { EditSiswaForm } from "../edit-form";
import { AdvanceStatusForm } from "../advance-status-form";
import {
  advanceEnrollmentStatusAction,
  updateSiswaAction,
} from "../actions";
import { getBranches, getPackages } from "@/lib/catalog-data";
import type { Siswa } from "@/lib/domain";

const sampleRows: SiswaDirectoryRow[] = [
  {
    id: "siswa-001",
    fullName: "Rizki Pratama",
    packageName: "Paket Manual",
    branchName: "Gunung Anyar",
    enrollmentStatus: "jadwal_dipilih",
    createdAtFormatted: "5 Jul 2026",
  },
  {
    id: "siswa-002",
    fullName: "Dewi Lestari",
    packageName: "Paket Matic",
    branchName: "Manyar",
    enrollmentStatus: "menunggu_konfirmasi",
    createdAtFormatted: "4 Jul 2026",
  },
  {
    id: "siswa-004",
    fullName: "Siti Rahmawati",
    packageName: "Paket Manual",
    branchName: "Pucang",
    enrollmentStatus: "selesai",
    createdAtFormatted: "20 Jun 2026",
  },
];

const sampleSiswa: Siswa = {
  id: "siswa-001",
  fullName: "Rizki Pratama",
  packageId: "paket-manual",
  branchId: "gunung-anyar",
  enrollmentStatus: "terkonfirmasi",
  createdAt: "2026-07-05",
};

beforeEach(() => {
  vi.mocked(updateSiswaAction).mockReset();
  vi.mocked(advanceEnrollmentStatusAction).mockReset();
});

afterEach(cleanup);

describe("SiswaDirectory", () => {
  it("merender tepat 1 tautan per baris tabel desktop dengan nama aksesibel unik Detail <fullName>", () => {
    render(<SiswaDirectory rows={sampleRows} />);

    const table = screen.getByRole("table");
    const bodyRows = Array.from(table.querySelectorAll("tbody tr"));
    expect(bodyRows).toHaveLength(sampleRows.length);

    const accessibleNames = new Set<string>();
    bodyRows.forEach((row, idx) => {
      const links = within(row as HTMLElement).getAllByRole("link");
      expect(links).toHaveLength(1);
      const expectedName = `Detail ${sampleRows[idx].fullName}`;
      expect(links[0]).toHaveAccessibleName(expectedName);
      expect(links[0]).toHaveAttribute(
        "href",
        `/admin/siswa/${sampleRows[idx].id}`,
      );
      accessibleNames.add(expectedName);
    });
    expect(accessibleNames.size).toBe(sampleRows.length);
  });
});

describe("EditSiswaForm", () => {
  it("mengatur autocomplete='off' pada input nama siswa dan memasang live region persisten sebelum submit", async () => {
    vi.mocked(updateSiswaAction).mockResolvedValue({ ok: true });
    const user = userEvent.setup();

    render(
      <EditSiswaForm
        siswa={sampleSiswa}
        packages={getPackages()}
        branches={getBranches()}
      />,
    );

    const nameInput = screen.getByLabelText(/Nama Lengkap/i);
    expect(nameInput).toHaveAttribute("autocomplete", "off");

    const statusNode = screen.getByRole("status");
    const alertNode = screen.getByRole("alert");
    expect(statusNode).toBeEmptyDOMElement();
    expect(alertNode).toBeEmptyDOMElement();

    await user.click(screen.getByRole("button", { name: /Simpan Perubahan/i }));

    await waitFor(() => {
      expect(statusNode).toHaveTextContent("Data siswa berhasil diperbarui.");
    });
    expect(screen.getByRole("status")).toBe(statusNode);
  });
});

describe("AdvanceStatusForm live regions", () => {
  it("memasang live region role='status' dan role='alert' kosong sebelum submit dan menggunakannya ulang saat aksi selesai", async () => {
    vi.mocked(advanceEnrollmentStatusAction).mockResolvedValue({ ok: true });
    const user = userEvent.setup();

    render(
      <AdvanceStatusForm
        siswaId="siswa-003"
        currentStatus="menunggu_konfirmasi"
        nextStatuses={["terkonfirmasi"]}
      />,
    );

    const statusNode = screen.getByRole("status");
    const alertNode = screen.getByRole("alert");
    expect(statusNode).toBeEmptyDOMElement();
    expect(alertNode).toBeEmptyDOMElement();

    await user.click(screen.getByRole("button", { name: /Terkonfirmasi/i }));

    await waitFor(() => {
      expect(statusNode).toHaveTextContent(
        "Status pendaftaran berhasil diperbarui.",
      );
    });
    expect(screen.getByRole("status")).toBe(statusNode);
  });
});
