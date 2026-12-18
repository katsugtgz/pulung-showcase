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
    card: "shadow-md border border-neutral-200 rounded-2xl",
    headerTitle: "font-display uppercase tracking-wide",
    formButtonPrimary:
      "bg-primary hover:bg-primary-dark text-white font-semibold rounded-xl min-h-11",
    formFieldInput:
      "border-neutral-500 rounded-lg min-h-11 focus:border-primary",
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
