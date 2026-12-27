import { SignUp } from "@clerk/nextjs";
import { getBranches, getPackages } from "@/lib/catalog-data";
import { formatIDR } from "@/lib/format";
import { authCardAppearance } from "@/components/auth-provider";
import { AuthShell } from "@/components/ui/auth-shell";
import { DemoInvite } from "@/components/ui/demo-invite";
import { DemoSignUpWorkspace } from "./demo-signup-form";

const clerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

export default function SignUpPage() {
  if (clerkEnabled) {
    return (
      <AuthShell
        mode="sign-up"
        alternatePrompt="Sudah punya akun?"
        alternateHref="/sign-in"
        alternateLabel="Masuk di sini"
      >
        <SignUp appearance={authCardAppearance} />
        <DemoInvite />
      </AuthShell>
    );
  }

  const packages = getPackages();
  const branches = getBranches();

  const packageOptions = packages.map((pkg) => {
    const shortName = pkg.name.split(" (")[0];
    const priceFormatted = formatIDR(pkg.priceIdr);
    const theoryHours = Math.max(0, pkg.durationHours - pkg.sessionCount);
    return {
      id: pkg.id,
      label: `${shortName} · ${priceFormatted}`,
      priceFormatted,
      summary: `${shortName} · ${pkg.sessionCount} sesi praktik + ${theoryHours} jam teori (${pkg.durationHours} jam total)`,
    };
  });

  const branchOptions = branches.map((b) => ({
    id: b.id,
    label: `Cabang ${b.name}`,
    corridorLabel:
      b.clusterId === "cluster_a_merr_selatan"
        ? "Koridor A · MERR"
        : "Koridor B · Manyar",
  }));

  return (
    <DemoSignUpWorkspace packages={packageOptions} branches={branchOptions} />
  );
}
