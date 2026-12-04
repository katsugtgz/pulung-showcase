import "@testing-library/jest-dom/vitest";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

vi.mock("next/navigation", () => ({
  usePathname: () => "/dashboard",
}));
import {
  BRAND_COLORS,
  FOCUS_RING,
  badgeClasses,
  buttonClasses,
  cardClasses,
  formatPaymentMethod,
  getEnrollmentBucket,
  getEnrollmentStatusUI,
  getPaymentStatusUI,
  getSesiStatusUI,
  inputClasses,
  resolveEffectiveEnrollmentStatus,
} from "@/lib/ui";
import fs from "node:fs";
import path from "node:path";
import {
  BrandWordmark,
  Callout,
  EmptyState,
  LiveCallout,
  PageHeader,
  SkipLink,
  StatTile,
  StatusBadge,
} from "@/components/ui";
import { PortalHeader } from "@/components/ui/portal-header";
import { ProtectedShell } from "@/components/protected-shell";
import { AdminShell } from "@/components/admin-shell";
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
      expect(cls).toContain("motion-reduce:transition-none");
      expect(cls).toContain("motion-reduce:active:scale-100");
      for (const token of cls.split(/\s+/)) {
        if (/^(hover|active):/.test(token)) {
          throw new Error(
            `Variant "${variant}" has unguarded hover/active class "${token}" — must use not-disabled:`,
          );
        }
      }
    }
    expect(buttonClasses({ variant: "secondary" })).toContain("border-neutral-500");
    expect(buttonClasses({ variant: "destructive-outline" })).toContain("not-disabled:hover:border-accent");
    expect(buttonClasses({ variant: "whatsapp" })).toContain("bg-[#075E54]");
    expect(buttonClasses({ variant: "whatsapp" })).not.toContain("bg-[#25D366]");
    expect(buttonClasses({ variant: "accent-on-primary" })).toContain("border-white");
    expect(FOCUS_RING.whatsapp).toContain(BRAND_COLORS.whatsapp);
  });

  it("emits expected touch-target, border, focus-ring, and surface utility classes for inputs, badges, and cards", () => {
    expect(inputClasses()).toContain("min-h-11");
    expect(inputClasses()).toContain("border-neutral-500");
    expect(inputClasses()).toContain("focus-visible:ring-2");
    expect(badgeClasses("success")).toContain("text-emerald-900");
    expect(cardClasses("featured")).toContain("bg-primary-dark");
    expect(cardClasses("warning")).toContain("border-amber-300");
    expect(cardClasses("warning")).not.toContain("border-neutral-200");
    expect(cardClasses("warning-outline")).toContain("border-amber-300");
    expect(cardClasses("warning-outline")).not.toContain("border-neutral-200");
    expect(cardClasses("interactive")).toContain("motion-reduce:transition-none");
    expect(cardClasses("interactive")).toContain("motion-reduce:hover:translate-y-0");
    expect(FOCUS_RING.primary).toContain("focus-visible:ring-white");
  });

  it("aligns BRAND_COLORS with globals.css @theme tokens and meets WCAG contrast ratios", () => {
    const css = fs.readFileSync(
      path.join(process.cwd(), "src/app/globals.css"),
      "utf8",
    );
    expect(css).toContain(`--color-primary: ${BRAND_COLORS.primary};`);
    expect(css).toContain(`--color-primary-dark: ${BRAND_COLORS.primaryDark};`);
    expect(css).toContain(`--color-accent: ${BRAND_COLORS.accent};`);
    expect(css).toContain(`--color-accent-dark: ${BRAND_COLORS.accentDark};`);
    expect(css).toContain(`--color-neutral-50: ${BRAND_COLORS.surfaceBase};`);
    expect(css).toContain(`--color-neutral-500: ${BRAND_COLORS.inkTertiary};`);
    expect(css).toContain(`--color-neutral-600: ${BRAND_COLORS.inkSecondary};`);
    expect(css).toContain(`--color-neutral-900: ${BRAND_COLORS.inkPrimary};`);

    function linearize(c: number): number {
      const s = c / 255;
      return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    }
    function lum(hex: string): number {
      const n = parseInt(hex.slice(1), 16);
      const r = linearize((n >> 16) & 255);
      const g = linearize((n >> 8) & 255);
      const b = linearize(n & 255);
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    }
    function contrast(a: string, b: string): number {
      const l1 = lum(a);
      const l2 = lum(b);
      return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    }

    expect(contrast(BRAND_COLORS.inkTertiary, BRAND_COLORS.surfaceCard)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(BRAND_COLORS.accent, BRAND_COLORS.surfaceCard)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(BRAND_COLORS.primaryDark, BRAND_COLORS.surfaceCard)).toBeGreaterThanOrEqual(7.0);
    expect(contrast(BRAND_COLORS.whatsapp, BRAND_COLORS.surfaceCard)).toBeGreaterThanOrEqual(7.0);
  });

  it("maps enrollment, payment, and session statuses consistently and guards prototype keys", () => {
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
    expect(getEnrollmentBucket("menunggu_bayar")).toBe("waiting");
    expect(getEnrollmentBucket("menunggu_konfirmasi")).toBe("waiting");
    expect(getEnrollmentBucket("terkonfirmasi")).toBe("active");
    expect(getEnrollmentBucket("jadwal_dipilih")).toBe("active");
    expect(getEnrollmentBucket("selesai")).toBe("done");
    for (const bad of ["unknown", "toString", "constructor", "valueOf", "__proto__"]) {
      expect(getEnrollmentStatusUI(bad)).toEqual({
        label: bad,
        longLabel: bad,
        tone: "neutral",
      });
      expect(getPaymentStatusUI(bad)).toEqual({
        label: bad,
        longLabel: bad,
        tone: "neutral",
      });
      expect(getSesiStatusUI(bad)).toEqual({
        label: bad,
        longLabel: bad,
        tone: "neutral",
      });
      expect(formatPaymentMethod(bad)).toBe(bad.toUpperCase());
    }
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
    const link = screen.getByRole("link", { name: "Buka Pusat Portal Demo" });
    expect(link).toHaveAttribute("href", "/dashboard");
    expect(link).toHaveAttribute("title", "Buka Pusat Portal Demo");
    expect(link.getAttribute("aria-label")).not.toMatch(/ganti tampilan akun/i);
    expect(link.className).toContain("bg-primary-dark");
    expect(link.className).toContain("text-white");
  });

  it("LiveCallout keeps a persistent live region node across empty and populated states", () => {
    const { rerender } = render(
      <LiveCallout role="status" tone="success" message={null} />,
    );
    const liveNode = screen.getByRole("status");
    expect(liveNode).toHaveAttribute("aria-live", "polite");
    expect(liveNode).toHaveAttribute("aria-atomic", "true");
    expect(liveNode).toBeEmptyDOMElement();

    rerender(
      <LiveCallout role="status" tone="success" message="Status diperbarui." />,
    );
    const updatedNode = screen.getByRole("status");
    expect(updatedNode).toBe(liveNode);
    expect(updatedNode).toHaveTextContent("Status diperbarui.");
    expect(screen.getAllByRole("status")).toHaveLength(1);
  });

  it("PortalHeader uses WCAG AAA text-white on inactive mobile pills", () => {
    render(
      <PortalHeader
        contextLabel="Portal"
        navLabel="Navigasi portal"
        items={[
          { href: "/dashboard", label: "Portal Demo", mobileLabel: "Portal", exact: true },
          { href: "/catalog", label: "Katalog Paket", mobileLabel: "Katalog" },
        ]}
      />,
    );
    const mobileNav = screen.getByRole("navigation", {
      name: "Navigasi portal (mobile)",
    });
    const inactiveLink = mobileNav.querySelector('a[href="/catalog"]')!;
    expect(inactiveLink.className).toContain("text-white");
    expect(inactiveLink.className).not.toContain("text-white/95");
  });

  it("ProtectedShell and AdminShell delegate to shared PortalShell layout", () => {
    const { unmount } = render(
      <ProtectedShell>
        <p>Konten portal</p>
      </ProtectedShell>,
    );
    expect(screen.getByRole("link", { name: "Lewati ke konten utama" })).toBeInTheDocument();
    expect(screen.getByRole("main")).toHaveAttribute("id", "main-content");
    expect(screen.getByRole("main")).toHaveAttribute("tabindex", "-1");
    expect(screen.getAllByRole("link", { name: /Katalog/i }).length).toBeGreaterThan(0);
    unmount();

    render(
      <AdminShell>
        <p>Konten admin</p>
      </AdminShell>,
    );
    expect(screen.getByRole("main")).toHaveAttribute("id", "main-content");
    expect(screen.getAllByRole("link", { name: /Ekspor/i }).length).toBeGreaterThan(0);
  });

  it("keeps @/components/ui and public landing / free of Clerk imports (ADR-002)", () => {
    const root = process.cwd();
    const visited = new Set<string>();
    const queue = [
      path.join(root, "src/components/ui/index.ts"),
      path.join(root, "src/app/(public)/page.tsx"),
    ];
    const forbidden = [
      "@clerk/nextjs",
      "@clerk/localizations",
      "auth-provider",
      "user-menu",
      "portal-header",
      "portal-shell",
      "auth-shell",
    ];

    function resolveImport(fromFile: string, spec: string): string | null {
      for (const bad of forbidden) {
        if (spec === bad || spec.includes(bad)) {
          throw new Error(`ADR-002 violation: ${fromFile} imports forbidden "${spec}"`);
        }
      }
      let base: string | null = null;
      if (spec.startsWith("@/")) {
        base = path.join(root, "src", spec.slice(2));
      } else if (spec.startsWith(".")) {
        base = path.resolve(path.dirname(fromFile), spec);
      } else {
        return null;
      }
      const candidates = [
        base,
        `${base}.ts`,
        `${base}.tsx`,
        path.join(base, "index.ts"),
        path.join(base, "index.tsx"),
      ];
      return candidates.find((c) => fs.existsSync(c) && fs.statSync(c).isFile()) ?? null;
    }

    while (queue.length > 0) {
      const file = queue.pop()!;
      if (visited.has(file)) continue;
      visited.add(file);
      const src = fs.readFileSync(file, "utf8");
      const re = /(?:import|export)\s+(?:[^"']*?\s+from\s+)?["']([^"']+)["']/g;
      let match: RegExpExecArray | null;
      while ((match = re.exec(src)) !== null) {
        const resolved = resolveImport(file, match[1]);
        if (resolved && !visited.has(resolved)) {
          queue.push(resolved);
        }
      }
    }

    expect(visited.size).toBeGreaterThan(5);
  });
});
