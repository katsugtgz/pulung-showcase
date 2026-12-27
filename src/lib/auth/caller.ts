import { auth } from "@clerk/nextjs/server";
import { isPublicDemo } from "@/lib/public-demo";

/**
 * No accounts here: `next dev` without Clerk keys, or the public demo. The
 * pages already render as pass-through there, so the buttons on them must
 * work on the sample data too.
 *
 * Any other production build without the Clerk key never reaches this code:
 * proxy.ts throws at module load.
 */
function isOpenPreview(): boolean {
  return (
    isPublicDemo() ||
    (process.env.NODE_ENV === "development" &&
      !process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY)
  );
}

/** True when the caller may use admin actions. */
export async function requireAdmin(): Promise<boolean> {
  if (isOpenPreview()) return true;
  const { sessionClaims } = await auth();
  return sessionClaims?.metadata?.role === "admin";
}

/** Id recorded on admin decisions. */
export async function getAdminId(): Promise<string> {
  if (isOpenPreview()) return "admin";
  const { sessionClaims } = await auth();
  return sessionClaims?.sub ?? "admin";
}

/** Signed-in user id, or null when nobody is signed in. */
export async function getCallerUserId(): Promise<string | null> {
  if (isOpenPreview()) return "local-preview";
  const { userId } = await auth();
  return userId;
}
