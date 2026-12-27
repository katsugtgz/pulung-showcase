/**
 * Per-visitor data for the public demo (see lib/public-demo.ts).
 *
 * The normal store is one object per server process. On a public demo that
 * would show one visitor's edits to everyone else, and lose them whenever
 * another server instance answers. So in the demo the whole store travels in
 * the visitor's own cookie: read at the start of a request, written back
 * after a server action.
 *
 * Outside the demo every function here does nothing.
 */

import { AsyncLocalStorage } from "node:async_hooks";
import { deflateRawSync, inflateRawSync } from "node:zlib";
import { cache } from "react";
import { cookies } from "next/headers";
import { isPublicDemo } from "@/lib/public-demo";
import { seedStore, setStoreSource, type DomainStore } from "./store";

/** Raise the version when the seed data or the store shape changes. */
export const VISITOR_COOKIE = "pulung_demo_v1";

/** Browsers drop cookies above 4096 bytes, name and attributes included. */
const MAX_COOKIE_VALUE = 3800;
const MAX_STORE_BYTES = 256 * 1024;

export function encodeStore(store: DomainStore): string {
  // Instructors never change, so they stay out of the cookie.
  const { siswa, sesi, pembayaran } = store;
  return deflateRawSync(JSON.stringify({ siswa, sesi, pembayaran })).toString(
    "base64url",
  );
}

/** Falls back to the seed data when the cookie is missing or unreadable. */
export function decodeStore(value: string | undefined): DomainStore {
  const store = seedStore();
  if (!value) return store;
  try {
    const saved = JSON.parse(
      inflateRawSync(Buffer.from(value, "base64url"), {
        maxOutputLength: MAX_STORE_BYTES,
      }).toString("utf8"),
    ) as Partial<DomainStore>;
    if (
      Array.isArray(saved.siswa) &&
      Array.isArray(saved.sesi) &&
      Array.isArray(saved.pembayaran)
    ) {
      store.siswa = saved.siswa;
      store.sesi = saved.sesi;
      store.pembayaran = saved.pembayaran;
    }
  } catch {
    // Unreadable cookie: start again from the seed data.
  }
  return store;
}

const inAction = new AsyncLocalStorage<DomainStore>();
const inRender = cache((): { store?: DomainStore } => ({}));

setStoreSource(() => {
  if (!isPublicDemo()) return undefined;
  // A fresh copy as the last resort: never the shared store, so a forgotten
  // wrapper loses an edit instead of showing it to other visitors.
  return inAction.getStore() ?? inRender().store ?? seedStore();
});

/** Call first in every page or layout that reads the domain store. */
export async function openVisitorStore(): Promise<void> {
  if (!isPublicDemo()) return;
  const value = (await cookies()).get(VISITOR_COOKIE)?.value;
  inRender().store ??= decodeStore(value);
}

/** Wrap a route handler that reads the domain store. */
export function withVisitorStore<A extends unknown[], R>(
  handler: (...args: A) => Promise<R>,
): (...args: A) => Promise<R> {
  return async (...args) => {
    if (!isPublicDemo()) return handler(...args);
    const value = (await cookies()).get(VISITOR_COOKIE)?.value;
    return inAction.run(decodeStore(value), () => handler(...args));
  };
}

type ActionResult = { ok: true } | { ok: false; error: string };

/** Wrap a server action that changes the domain store. */
export function visitorAction<A extends unknown[], R extends ActionResult>(
  action: (...args: A) => Promise<R>,
): (...args: A) => Promise<R | { ok: false; error: string }> {
  return async (...args) => {
    if (!isPublicDemo()) return action(...args);
    const jar = await cookies();
    const store = decodeStore(jar.get(VISITOR_COOKIE)?.value);
    const result = await inAction.run(store, () => action(...args));
    if (!result.ok) return result;

    const value = encodeStore(store);
    if (value.length > MAX_COOKIE_VALUE) {
      return {
        ok: false,
        error: "Data demo sudah penuh. Tekan “Ulang dari awal” di atas halaman.",
      };
    }
    jar.set(VISITOR_COOKIE, value, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
    });
    return result;
  };
}
