import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

const mockAuth = vi.fn();

vi.mock("@clerk/nextjs/server", () => ({
  auth: () => mockAuth(),
}));

import DashboardPage from "../page";
import { getDashboardModeBadge } from "../mode-badge";

const originalClerkKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

beforeEach(() => {
  mockAuth.mockReset();
  delete process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
});

afterEach(() => {
  cleanup();
  if (originalClerkKey === undefined) {
    delete process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
  } else {
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY = originalClerkKey;
  }
});

describe("getDashboardModeBadge", () => {
  it("distinguishes demo preview, assigned role, and missing role states", () => {
    expect(getDashboardModeBadge(false, undefined)).toEqual({
      tone: "neutral",
      label: "Mode: Pratinjau Demo",
    });
    expect(getDashboardModeBadge(true, "admin")).toEqual({
      tone: "primary",
      label: "Peran: admin",
    });
    expect(getDashboardModeBadge(true, undefined)).toEqual({
      tone: "warning",
      label: "Peran: Belum diatur",
    });
  });
});

describe("DashboardPage", () => {
  it("renders 'Mode: Pratinjau Demo' when Clerk is disabled", async () => {
    delete process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

    render(await DashboardPage());

    expect(screen.getByText("Mode: Pratinjau Demo")).toBeInTheDocument();
    expect(mockAuth).not.toHaveBeenCalled();
  });

  it("renders 'Peran: <role>' when Clerk is enabled and session has a role", async () => {
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY = "pk_test_demo";
    mockAuth.mockResolvedValue({
      userId: "user_123",
      sessionClaims: { metadata: { role: "siswa" } },
    });

    render(await DashboardPage());

    expect(screen.getByText("Peran: siswa")).toBeInTheDocument();
    expect(screen.queryByText(/Pratinjau Demo/i)).not.toBeInTheDocument();
  });

  it("renders 'Peran: Belum diatur' (and NOT 'Pratinjau Demo') when Clerk is enabled without a role", async () => {
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY = "pk_test_demo";
    mockAuth.mockResolvedValue({
      userId: "user_456",
      sessionClaims: { metadata: {} },
    });

    render(await DashboardPage());

    expect(screen.getByText("Peran: Belum diatur")).toBeInTheDocument();
    expect(screen.queryByText(/Pratinjau Demo/i)).not.toBeInTheDocument();
  });
});
