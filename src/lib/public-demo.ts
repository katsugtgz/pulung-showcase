/**
 * Public demo: a separate deployment where anyone can open the student and
 * staff pages without an account. Turned on with `PULUNG_PUBLIC_DEMO=1`.
 *
 * It only counts when there is no Clerk key, so setting the flag on a site
 * that has real sign-in can never open its protected pages.
 */
export function isPublicDemo(): boolean {
  return (
    process.env.PULUNG_PUBLIC_DEMO === "1" &&
    !process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
  );
}

/** Where the live site sends visitors who have no account. */
export const PUBLIC_DEMO_URL = "https://pulung-demo.vercel.app/sign-in";
