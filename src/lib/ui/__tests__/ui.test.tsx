import "@testing-library/jest-dom/vitest";
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import {
  BRAND_COLORS,
  FOCUS_RING,
  badgeClasses,
  buttonClasses,
  cardClasses,
  formatPaymentMethod,
  getEnrollmentStatusUI,
  getPaymentStatusUI,
  getSesiStatusUI,
  inputClasses,
  resolveEffectiveEnrollmentStatus,
} from "@/lib/ui";
import {
  BrandWordmark,
  Callout,
  EmptyState,
  PageHeader,
  SkipLink,
  StatTile,
  StatusBadge,
} from "@/components/ui";
import { UserMenu } from "@/components/user-menu";

afterEach(cleanup);

describe("Brand kit tokens & lib/ui styles", () => {
  it("preserves locked Pulung brand colors and forbids legacy purple / low-contrast WA green", () => {
    expect(BRAND_COLORS.primary).toBe("#1e6fb8");
    expect(BRAND_COLORS.accent).toBe("#d22b3a");
    expect(BRAND_COLORS.whatsapp).toBe("#075E54");
    const values = Object.values(BRAND_COLORS).map((v) => v.toLowerCase());
    expect(values).not.toContain("#5e4399");
    expect(values).not.toContain("#25d366");
  });

  it("embeds focus-visible ring in every buttonClasses variant", () => {
    const variants = [
      "primary",
      "accent",
      "accent-on-primary",
      "secondary",
      "outline",
      "outline-on-primary",
      "inverted",
      "whatsapp",
      "danger",
      "danger-outline",
      "destructive-outline",
      "ghost",
    ] as const;
    for (const variant of variants) {
      const cls = buttonClasses({ variant });
      expect(cls).toMatch(/focus-visible:ring-2/);
    }
    expect(buttonClasses({ variant: "secondary" })).toContain("border-neutral-500");
    expect(buttonClasses({ variant: "destructive-outline" })).toContain("hover:border-accent");
    expect(buttonClasses({ variant: "whatsapp" })).toContain("bg-[#075E54]");
    expect(buttonClasses({ variant: "whatsapp" })).not.toContain("bg-[#25D366]");
    expect(buttonClasses({ variant: "accent-on-primary" })).toContain("border-white");
  });

  it("builds WCAG 1.4.11 compliant input, badge, and card classes", () => {
    expect(inputClasses()).toContain("min-h-11");
    expect(inputClasses()).toContain("border-neutral-500");
    expect(inputClasses()).toContain("focus-visible:ring-2");
    expect(badgeClasses("success")).toContain("text-emerald-900");
    expect(cardClasses("featured")).toContain("bg-primary-dark");
    expect(cardClasses("warning")).toContain("border-amber-300");
    expect(cardClasses("warning")).not.toContain("border-neutral-200");
    expect(cardClasses("warning-outline")).toContain("border-amber-300");
    expect(cardClasses("warning-outline")).not.toContain("border-neutral-200");
    expect(FOCUS_RING.primary).toContain("focus-visible:ring-white");
  });

  it("maps enrollment, payment, and session statuses consistently", () => {
    expect(getEnrollmentStatusUI("terkonfirmasi")).toMatchObject({
      label: "Terkonfirmasi",
      tone: "success",
    });
    expect(getEnrollmentStatusUI("menunggu_bayar")).toMatchObject({
      tone: "warning",
    });
    expect(getPaymentStatusUI("pending")).toMatchObject({
      tone: "warning",
    });
    expect(getPaymentStatusUI("terverifikasi")).toMatchObject({
      tone: "success",
    });
    expect(getSesiStatusUI("dipesan")).toMatchObject({
      tone: "primary",
    });
    expect(formatPaymentMethod("manual")).toBe("Transfer Manual");
    expect(formatPaymentMethod("qris")).toBe("QRIS");
    expect(
      resolveEffectiveEnrollmentStatus("terkonfirmasi", { bookedSesiCount: 1 }),
    ).toBe("jadwal_dipilih");
    expect(
      resolveEffectiveEnrollmentStatus("menunggu_bayar", {
        hasPendingPayment: true,
      }),
    ).toBe("menunggu_konfirmasi");
    expect(resolveEffectiveEnrollmentStatus("selesai", { bookedSesiCount: 2 })).toBe(
      "selesai",
    );
  });
});

describe("Shared UI primitives", () => {
  it("BrandWordmark renders ADR-004 pure red PULUNG on white plate without invented monogram", () => {
    render(<BrandWordmark href="/" />);
    const link = screen.getByLabelText("PULUNG — beranda");
    expect(link).toHaveAttribute("href", "/");
    expect(link.className).toContain("bg-white");
    expect(link.className).toContain("focus-visible:ring-2");
    expect(link.textContent?.trim()).toBe("PULUNG");
    const word = screen.getByText("PULUNG");
    expect(word.className).toContain("text-accent");
  });

  it("SkipLink targets #main-content and stays keyboard-accessible", () => {
    render(<SkipLink />);
    const link = screen.getByRole("link", { name: "Lewati ke konten utama" });
    expect(link).toHaveAttribute("href", "#main-content");
    expect(link.className).toContain("sr-only");
    expect(link.className).toContain("focus:not-sr-only");
  });

  it("PageHeader, StatusBadge, StatTile, Callout, and EmptyState render semantic markup", () => {
    render(
      <>
        <PageHeader eyebrow="Operasional" title="Dasbor Admin" description="Ringkasan harian." />
        <StatusBadge tone="success" dot>
          Terverifikasi
        </StatusBadge>
        <StatTile label="Total Siswa" value={12} hint="5 aktif" accent="primary" />
        <Callout tone="error" role="alert" title="Gagal">
          Terjadi bentrok jadwal.
        </Callout>
        <EmptyState description="Belum ada sesi." />
      </>,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Dasbor Admin" })).toBeInTheDocument();
    expect(screen.getByText("Terverifikasi")).toBeInTheDocument();
    expect(screen.getByText("12")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("Terjadi bentrok jadwal.");
    expect(screen.getByText("Belum ada sesi.")).toBeInTheDocument();
  });

  it("UserMenu renders an interactive WCAG-compliant Demo link on primary blue headers", () => {
    render(<UserMenu tone="on-primary" />);
    const link = screen.getByRole("link", { name: /Portal Demo/i });
    expect(link).toHaveAttribute("href", "/dashboard");
    expect(link.className).toContain("bg-primary-dark");
    expect(link.className).toContain("text-white");
  });
});
