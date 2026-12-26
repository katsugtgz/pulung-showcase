import { auth } from "@clerk/nextjs/server";

/**
 * Local preview: `next dev` without Clerk keys. The pages already render as
 * pass-through there, so the buttons on them must work on the seed data too.
 *
 * Limited to `development` on purpose. A production build without the Clerk
 * key never reaches this code: proxy.ts throws at module load.
 */
function isLocalPreview(): boolean {
  return (
    process.env.NODE_ENV === "development" &&
    !process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
  );
}

/** True when the caller may use admin actions. */
export async function requireAdmin(): Promise<boolean> {
  if (isLocalPreview()) return true;
  const { sessionClaims } = await auth();
  return sessionClaims?.metadata?.role === "admin";
}

/** Id recorded on admin decisions. */
export async function getAdminId(): Promise<string> {
  if (isLocalPreview()) return "admin";
  const { sessionClaims } = await auth();
  return sessionClaims?.sub ?? "admin";
}

/** Signed-in user id, or null when nobody is signed in. */
export async function getCallerUserId(): Promise<string | null> {
  if (isLocalPreview()) return "local-preview";
  const { userId } = await auth();
  return userId;
}
