import "@testing-library/jest-dom/vitest";
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import {
  CorridorPulseCard,
  PortalHeroBand,
  RadialGauge,
  SegmentedMeter,
  SurabayaTransitMap,
  TransitRouteStepper,
} from "@/components/portal";

afterEach(cleanup);

describe("Portal visual primitives", () => {
  it("renders SurabayaTransitMap with both Surabaya corridors and 5 branch stations", () => {
    render(<SurabayaTransitMap context="network" activeBranchId="gunung-anyar" />);

    expect(screen.getByText(/Koridor A · MERR/i)).toBeInTheDocument();
    expect(screen.getByText(/Koridor B · Manyar/i)).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /Peta skematis jaringan 5 cabang/i })).toBeInTheDocument();
    expect(screen.getByText("JUANDA")).toBeInTheDocument();
    expect(screen.getByText("GUNUNG ANYAR ★")).toBeInTheDocument();
    expect(screen.getByText("PANDUGO")).toBeInTheDocument();
    expect(screen.getByText("MANYAR ★")).toBeInTheDocument();
    expect(screen.getByText("PUCANG")).toBeInTheDocument();
  });

  it("renders TransitRouteStepper with aria-current on the active step", () => {
    render(
      <TransitRouteStepper
        ariaLabel="Tahapan pendaftaran"
        currentIndex={2}
        steps={[
          { key: "bayar", label: "Bayar", fullLabel: "Menunggu Pembayaran" },
          { key: "cek", label: "Cek Admin", fullLabel: "Cek Pembayaran" },
          { key: "aktif", label: "Aktif", fullLabel: "Pendaftaran Aktif" },
        ]}
      />,
    );

    const list = screen.getByRole("list", { name: "Tahapan pendaftaran" });
    const items = list.querySelectorAll("li");
    expect(items).toHaveLength(3);
    expect(items[2]).toHaveAttribute("aria-current", "step");
  });

  it("renders SegmentedMeter, RadialGauge, CorridorPulseCard, and PortalHeroBand with accessible telemetry", () => {
    render(
      <>
        <PortalHeroBand eyebrow="Portal" title="Dasbor Utama" description="Ringkasan" />
        <SegmentedMeter
          ariaLabel="2 aktif dan 1 selesai"
          segments={[
            { id: "a", label: "Aktif", value: 2, tone: "primary" },
            { id: "s", label: "Selesai", value: 1, tone: "slate" },
          ]}
        />
        <RadialGauge value={2} max={8} label="Progres" sublabel="2 / 8 sesi" />
        <CorridorPulseCard
          corridors={[
            {
              id: "cluster-a",
              code: "A",
              name: "Koridor MERR / Selatan",
              branches: ["Juanda", "Gunung Anyar", "Pandugo"],
              siswaCount: 3,
              instrukturCount: 2,
              whatsapp: "0851-0087-0957",
            },
          ]}
        />
      </>,
    );

    expect(screen.getByRole("heading", { level: 1, name: "Dasbor Utama" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "2 aktif dan 1 selesai" })).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "Progres" })).toHaveAttribute(
      "aria-valuetext",
      "2 dari 8 (25%)",
    );
    expect(screen.getByText("Koridor MERR / Selatan")).toBeInTheDocument();
  });
});
