import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { AuthProvider } from "@/components/auth-provider";
import { AdminShell } from "@/components/admin-shell";
import { openVisitorStore } from "@/lib/domain/visitor-store";

/*
 * Pelindung rute untuk grup (admin): /admin/*. Memeriksa role 'admin' dari
 * sessionClaims.metadata.role (custom RBAC via publicMetadata, BUKAN Clerk
 * Organizations). Jika tidak ada kunci Clerk, layout jadi pass-through agar
 * aplikasi tetap bisa build & jalan tanpa kunci asli.
 */
const clerkEnabled = Boolean(
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
);

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (clerkEnabled) {
    const { sessionClaims } = await auth();
    if (sessionClaims?.metadata?.role !== "admin") {
      redirect("/");
    }
  }
  await openVisitorStore();
  return (
    <AuthProvider>
      <AdminShell>{children}</AdminShell>
    </AuthProvider>
  );
}
