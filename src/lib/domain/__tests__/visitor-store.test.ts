import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const jar = vi.hoisted(() => new Map<string, string>());
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) =>
      jar.has(name) ? { name, value: jar.get(name) } : undefined,
    set: (name: string, value: string) => jar.set(name, value),
  }),
}));

import { getSiswaById, resetDomainStore, updateSiswa } from "../index";
import { seedStore } from "../store";
import {
  VISITOR_COOKIE,
  decodeStore,
  encodeStore,
  visitorAction,
  withVisitorStore,
} from "../visitor-store";

const rename = visitorAction(async (fullName: string) => {
  updateSiswa("siswa-001", { fullName });
  return { ok: true } as const;
});
const readName = withVisitorStore(
  async () => getSiswaById("siswa-001").fullName,
);

describe("visitor store", () => {
  beforeEach(() => {
    jar.clear();
    resetDomainStore();
    vi.stubEnv("NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY", "");
    vi.stubEnv("PULUNG_PUBLIC_DEMO", "1");
  });
  afterEach(() => vi.unstubAllEnvs());

  it("keeps each visitor's edits to themselves", async () => {
    expect(await rename("Nama Baru")).toEqual({ ok: true });
    expect(await readName()).toBe("Nama Baru");

    jar.clear(); // someone else's browser
    expect(await readName()).toBe("Rizki Pratama");
  });

  it("never touches the shared store, even without a wrapper", async () => {
    updateSiswa("siswa-001", { fullName: "Bocor" });
    expect(getSiswaById("siswa-001").fullName).toBe("Rizki Pratama");
    vi.stubEnv("PULUNG_PUBLIC_DEMO", "");
    expect(getSiswaById("siswa-001").fullName).toBe("Rizki Pratama");
  });

  it("refuses an edit that would not fit in the cookie", async () => {
    await rename("Nama Baru");
    const before = jar.get(VISITOR_COOKIE);
    const huge = Array.from({ length: 9000 }, (_, i) =>
      ((i * 7919) % 36).toString(36),
    ).join("");
    const noise = huge + crypto.getRandomValues(new Uint8Array(6000)).join("");
    expect((await rename(noise)).ok).toBe(false);
    expect(jar.get(VISITOR_COOKIE)).toBe(before);
  });

  it("starts well under the cookie limit and round-trips", () => {
    const value = encodeStore(seedStore());
    expect(value.length).toBeLessThan(1500);
    expect(decodeStore(value)).toEqual(seedStore());
  });

  it.each(["", "not-a-cookie", Buffer.from("null").toString("base64url")])(
    "falls back to the seed data for a bad cookie %j",
    (value) => expect(decodeStore(value)).toEqual(seedStore()),
  );

  it("uses the shared store when the demo is off", async () => {
    vi.stubEnv("PULUNG_PUBLIC_DEMO", "");
    await rename("Nama Baru");
    expect(jar.size).toBe(0);
    expect(getSiswaById("siswa-001").fullName).toBe("Nama Baru");
  });
});
