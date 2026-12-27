import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { authMock } = vi.hoisted(() => ({ authMock: vi.fn() }));
vi.mock("@clerk/nextjs/server", () => ({ auth: authMock }));

import { getAdminId, getCallerUserId, requireAdmin } from "../caller";

describe("caller guards", () => {
  beforeEach(() => {
    authMock.mockReset();
    authMock.mockResolvedValue({ userId: null, sessionClaims: null });
  });
  afterEach(() => vi.unstubAllEnvs());

  it("lets the seeded demo work in `next dev` without a Clerk key", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY", "");
    expect(await requireAdmin()).toBe(true);
    expect(await getAdminId()).toBe("admin");
    expect(await getCallerUserId()).toBe("local-preview");
    expect(authMock).not.toHaveBeenCalled();
  });

  it("lets anyone use the public demo, but never a site with real sign-in", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("PULUNG_PUBLIC_DEMO", "1");
    vi.stubEnv("NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY", "");
    expect(await requireAdmin()).toBe(true);
    expect(await getCallerUserId()).toBe("local-preview");

    vi.stubEnv("NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY", "pk_test_x");
    expect(await requireAdmin()).toBe(false);
    expect(await getCallerUserId()).toBeNull();
  });

  it.each([
    ["production without a key", "production", ""],
    ["development with a key", "development", "pk_test_x"],
  ])("still refuses anonymous callers in %s", async (_name, env, key) => {
    vi.stubEnv("NODE_ENV", env);
    vi.stubEnv("NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY", key);
    expect(await requireAdmin()).toBe(false);
    expect(await getCallerUserId()).toBeNull();
  });

  it("accepts only the admin role", async () => {
    authMock.mockResolvedValue({
      userId: "u1",
      sessionClaims: { sub: "u1", metadata: { role: "siswa" } },
    });
    expect(await requireAdmin()).toBe(false);
    authMock.mockResolvedValue({
      userId: "u1",
      sessionClaims: { sub: "u1", metadata: { role: "admin" } },
    });
    expect(await requireAdmin()).toBe(true);
    expect(await getAdminId()).toBe("u1");
  });
});
