import { ClerkProvider } from "@clerk/nextjs";
import { idID } from "@clerk/localizations";
import type { ReactNode } from "react";
import { BRAND_COLORS, SURFACE_RADIUS } from "@/lib/ui";

/*
 * AuthProvider — wraps ONLY routes that use Clerk client components:
 * auth pages (<SignIn/>, <SignUp/>) and authenticated portals (<UserButton/>).
 * Public landing stays Clerk-free per DECISIONS.md (ADR-002).
 */
const clerkPubKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

const appearance = {
  variables: {
    colorPrimary: BRAND_COLORS.primary,
    colorTextOnPrimary: "#ffffff",
    colorBackground: BRAND_COLORS.surfaceCard,
    colorInputBackground: BRAND_COLORS.surfaceCard,
    colorInputText: BRAND_COLORS.inkPrimary,
    colorNeutral: BRAND_COLORS.inkSecondary,
    fontFamily: "var(--font-inter), ui-sans-serif, system-ui, sans-serif",
    borderRadius: SURFACE_RADIUS.cssControl,
  },
  elements: {
    headerTitle: "font-display uppercase tracking-wide",
    formButtonPrimary:
      "bg-primary hover:bg-primary-dark text-white font-semibold rounded-xl min-h-11",
    formFieldInput:
      "border-neutral-500 rounded-lg min-h-11 focus:border-primary",
  },
};

/*
 * For <SignIn/> and <SignUp/> only. AuthShell already draws the frame and the
 * "no account yet?" link, so the Clerk card fills that frame instead of
 * floating inside it. Not global: <UserButton/> shares some of these elements.
 */
export const authCardAppearance = {
  elements: {
    rootBox: { width: "100%" },
    cardBox: {
      width: "100%",
      maxWidth: "none",
      border: 0,
      borderRadius: 0,
      boxShadow: "none",
    },
    card: { width: "100%", border: 0, boxShadow: "none" },
    footer: { width: "100%", background: "none" },
    footerAction: { display: "none" },
  },
};

const customLocalization = {
  ...idID,
  signIn: {
    ...idID.signIn,
    start: {
      ...idID.signIn?.start,
      title: "Masuk ke PULUNG",
    },
  },
  signUp: {
    ...idID.signUp,
    start: {
      ...idID.signUp?.start,
      title: "Buat akun PULUNG",
    },
  },
  formFieldInputPlaceholder__emailAddress: "Masukkan alamat email kamu",
  formFieldInputPlaceholder__firstName: "Nama depan",
  formFieldInputPlaceholder__lastName: "Nama belakang",
  formFieldInputPlaceholder__password: "Masukkan kata sandi",
  formFieldInputPlaceholder__signUpPassword: "Buat kata sandi",
};

export function AuthProvider({ children }: { children: ReactNode }) {
  if (!clerkPubKey) return <>{children}</>;
  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      localization={customLocalization}
      appearance={appearance}
    >
      {children}
    </ClerkProvider>
  );
}
