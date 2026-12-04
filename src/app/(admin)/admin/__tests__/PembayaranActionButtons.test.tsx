/**
 * Tests for PembayaranActionButtons: focus management across reject confirmation
 * and persistent alert live region across idle/error states.
 */

import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

vi.mock("../pembayaran-actions", () => ({
  konfirmasiPembayaranAction: vi.fn(),
  tolakPembayaranAction: vi.fn(),
}));

import PembayaranActionButtons from "../PembayaranActionButtons";
import {
  konfirmasiPembayaranAction,
  tolakPembayaranAction,
} from "../pembayaran-actions";

beforeEach(() => {
  vi.mocked(konfirmasiPembayaranAction).mockReset();
  vi.mocked(tolakPembayaranAction).mockReset();
});

afterEach(cleanup);

describe("PembayaranActionButtons", () => {
  it("tidak mencuri fokus saat mount awal dan menyiapkan live region alert kosong", () => {
    render(
      <>
        <button type="button">Kontrol Luar</button>
        <PembayaranActionButtons pembayaranId="pembayaran-003" />
      </>,
    );

    const outside = screen.getByRole("button", { name: "Kontrol Luar" });
    outside.focus();
    expect(outside).toHaveFocus();

    const alertNode = screen.getByRole("alert");
    expect(alertNode).toBeEmptyDOMElement();
    expect(
      screen.getByRole("button", { name: /^Tolak$/i }),
    ).not.toHaveFocus();
  });

  it("memindahkan fokus ke Batal saat Tolak diklik dan mengembalikan fokus ke Tolak saat Batal diklik", async () => {
    const user = userEvent.setup();
    render(<PembayaranActionButtons pembayaranId="pembayaran-003" />);

    await user.click(screen.getByRole("button", { name: /^Tolak$/i }));

    const group = screen.getByRole("group", {
      name: /Yakin ingin menolak pembayaran ini\?/i,
    });
    expect(group).toBeInTheDocument();

    const cancelBtn = screen.getByRole("button", { name: /^Batal$/i });
    expect(cancelBtn).toHaveFocus();

    await user.click(cancelBtn);

    expect(screen.getByRole("button", { name: /^Tolak$/i })).toHaveFocus();
  });

  it("menampilkan pesan error di live region persisten dan mengembalikan fokus ke Tolak saat penolakan gagal", async () => {
    vi.mocked(tolakPembayaranAction).mockResolvedValue({
      ok: false,
      error: "Pembayaran tidak dapat ditolak.",
    });

    const user = userEvent.setup();
    render(<PembayaranActionButtons pembayaranId="pembayaran-003" />);

    const alertNode = screen.getByRole("alert");
    expect(alertNode).toBeEmptyDOMElement();

    await user.click(screen.getByRole("button", { name: /^Tolak$/i }));
    await user.click(screen.getByRole("button", { name: /Ya, Tolak/i }));

    await waitFor(() => {
      expect(alertNode).toHaveTextContent("Pembayaran tidak dapat ditolak.");
      expect(screen.getByRole("button", { name: /^Tolak$/i })).toHaveFocus();
    });

    expect(screen.getByRole("alert")).toBe(alertNode);
  });
});
