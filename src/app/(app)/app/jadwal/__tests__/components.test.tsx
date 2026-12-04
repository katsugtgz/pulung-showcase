import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

vi.mock("../actions", () => ({
  bookSesiAction: vi.fn(),
  batalkanSesiAction: vi.fn(),
}));

import { bookSesiAction, batalkanSesiAction } from "../actions";
import { BookableSlotList, MyBookingList, type SesiDisplay } from "../components";

const sampleSlot: SesiDisplay = {
  id: "sesi-002",
  instrukturId: "instruktur-001",
  branchId: "gunung-anyar",
  date: "2026-07-20",
  startTime: "10:30",
  endTime: "11:30",
  status: "tersedia",
  instrukturName: "Pak Slamet Riyadi",
  branchName: "Gunung Anyar",
  dateFormatted: "Senin, 20 Juli 2026",
};

const sampleBooking: SesiDisplay = {
  id: "sesi-001",
  instrukturId: "instruktur-001",
  branchId: "gunung-anyar",
  date: "2026-07-20",
  startTime: "09:00",
  endTime: "10:00",
  status: "dipesan",
  siswaId: "siswa-001",
  instrukturName: "Pak Slamet Riyadi",
  branchName: "Gunung Anyar",
  dateFormatted: "Senin, 20 Juli 2026",
};

beforeEach(() => {
  vi.mocked(bookSesiAction).mockReset();
  vi.mocked(batalkanSesiAction).mockReset();
});

afterEach(cleanup);

describe("BookableSlotList", () => {
  it("renders non-interactive slot list items without hover:border- classes", () => {
    render(
      <BookableSlotList
        groups={[
          {
            date: sampleSlot.date,
            dateFormatted: sampleSlot.dateFormatted,
            sesi: [sampleSlot],
          },
        ]}
      />,
    );

    const slotItem = screen.getByRole("listitem");
    expect(slotItem.className).not.toContain("hover:border-");
  });

  it("keeps the error role=alert live region mounted before any booking action and updates it on failure", async () => {
    vi.mocked(bookSesiAction).mockResolvedValue({
      ok: false,
      error: "Jadwal bentrok.",
    });

    const user = userEvent.setup();
    render(
      <BookableSlotList
        groups={[
          {
            date: sampleSlot.date,
            dateFormatted: sampleSlot.dateFormatted,
            sesi: [sampleSlot],
          },
        ]}
      />,
    );

    const alertRegion = screen.getByRole("alert");
    expect(alertRegion).toBeInTheDocument();
    expect(alertRegion).toBeEmptyDOMElement();

    await user.click(screen.getByRole("button", { name: "Pesan" }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toBe(alertRegion);
      expect(alertRegion).toHaveTextContent("Jadwal bentrok.");
    });
  });
});

describe("MyBookingList", () => {
  it("points empty state copy to 'Slot Tersedia' rather than spatial 'di sebelah'", () => {
    render(<MyBookingList bookings={[]} />);

    expect(screen.getByText(/Slot Tersedia/)).toBeInTheDocument();
    expect(screen.queryByText(/di sebelah/i)).not.toBeInTheDocument();
  });

  it("keeps the error role=alert live region mounted before any cancel action and updates it on failure", async () => {
    vi.mocked(batalkanSesiAction).mockResolvedValue({
      ok: false,
      error: "Gagal membatalkan sesi.",
    });

    const user = userEvent.setup();
    render(<MyBookingList bookings={[sampleBooking]} />);

    const alertRegion = screen.getByRole("alert");
    expect(alertRegion).toBeInTheDocument();
    expect(alertRegion).toBeEmptyDOMElement();

    await user.click(screen.getByRole("button", { name: "Batalkan" }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toBe(alertRegion);
      expect(alertRegion).toHaveTextContent("Gagal membatalkan sesi.");
    });
  });
});
