import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { getPembayaranBySiswa, getSiswaById } from "@/lib/domain";
import type { Siswa } from "@/lib/domain";
import { openVisitorStore } from "@/lib/domain/visitor-store";
import { getPackageById } from "@/lib/catalog-data";
import { formatDate, formatIDR } from "@/lib/format";
import { invoiceNumber } from "@/lib/pdf/invoice";
import { PretextText } from "@/components/pretext-text";
import { getMySiswaId } from "@/lib/auth/siswa-id";
import { EmptyState, PageHeader, StatusBadge } from "@/components/ui";
import {
  buttonClasses,
  formatPaymentMethod,
  getPaymentStatusUI,
} from "@/lib/ui";

const clerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

export const metadata: Metadata = {
  title: "Invoice — Kursus Mengemudi Pulung",
};

export default async function InvoicePage() {
  await openVisitorStore();
  let userId: string | null = null;
  if (clerkEnabled) {
    const clerkAuth = await auth();
    userId = clerkAuth.userId;
  }
  const siswaId = getMySiswaId(userId);
  let siswa: Siswa;
  try {
    siswa = getSiswaById(siswaId);
  } catch {
    notFound();
  }
  const payments = getPembayaranBySiswa(siswaId);

  return (
    <div className="flex flex-col gap-7">
      <PageHeader
        eyebrow="Riwayat Transaksi"
        title="Invoice Pembayaran"
        description={`Riwayat pembayaran dan bukti transaksi resmi atas nama ${siswa.fullName}.`}
      />

      {payments.length === 0 ? (
        <EmptyState
          title="Belum ada data pembayaran"
          description="Pilih paket di halaman katalog dan selesaikan pembayaran QRIS untuk mulai kursus."
          action={
            <Link
              href="/catalog"
              className={buttonClasses({ variant: "primary", size: "sm" })}
            >
              Lihat Katalog Paket
            </Link>
          }
        />
      ) : (
        <ul className="t-enter grid grid-cols-1 gap-5 md:grid-cols-2">
          {payments.map((p) => {
            const pkg = getPackageById(p.packageId);
            const isVerified = p.status === "terverifikasi";
            const invNum = isVerified ? invoiceNumber(p) : null;
            const statusUi = getPaymentStatusUI(p.status);

            return (
              <li
                key={p.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm"
              >
                <div className="flex items-center justify-between gap-2 bg-primary px-5 py-3 text-white transit-grid-primary">
                  <span className="rounded-md bg-white px-2 py-0.5 font-display text-sm font-bold uppercase tracking-[0.14em] text-accent shadow-xs">
                    PULUNG
                  </span>
                  <span className="rounded-md border border-white/30 bg-primary-dark px-2 py-0.5 font-mono text-xs font-semibold text-white">
                    {invNum ?? p.id}
                  </span>
                </div>
                <div className="h-1 bg-accent" aria-hidden="true" />

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wider text-neutral-600">
                        Program Kursus
                      </p>
                      <PretextText
                        text={pkg.name}
                        font="700 14px Inter, ui-sans-serif, system-ui, sans-serif"
                        lineHeight={20}
                        maxLines={2}
                        className="mt-0.5 text-sm font-bold text-neutral-900"
                        fallbackClassName="mt-0.5 truncate text-sm font-bold text-neutral-900"
                      />
                      <p className="mt-1 text-[13px] text-neutral-600">
                        {formatPaymentMethod(p.method)} ·{" "}
                        {formatDate(p.createdAt)}
                      </p>
                    </div>
                    <div className="flex-shrink-0 text-right">
                      <p className="text-xs font-semibold uppercase tracking-wider text-neutral-600">
                        Total
                      </p>
                      <span className="mt-0.5 block font-display text-2xl font-bold leading-none tabular-nums text-neutral-900">
                        {formatIDR(p.amountIdr)}
                      </span>
                    </div>
                  </div>

                  {isVerified && p.verifiedAt ? (
                    <p className="mt-3 text-[13px] text-neutral-600">
                      Diverifikasi: {formatDate(p.verifiedAt)}
                    </p>
                  ) : p.status === "pending" ? (
                    <p className="mt-3 text-[13px] leading-relaxed text-neutral-600">
                      Admin sedang memverifikasi pembayaranmu — invoice akan
                      tersedia begitu dikonfirmasi.
                    </p>
                  ) : p.status === "ditolak" ? (
                    <p className="mt-3 text-[13px] leading-relaxed text-neutral-600">
                      Pembayaran ini ditolak. Coba bayar ulang lewat halaman
                      katalog paket.
                    </p>
                  ) : null}
                </div>

                <div className="t-ticket-divider flex items-center justify-between gap-3 bg-neutral-50/85 px-5 py-3.5">
                  <StatusBadge tone={statusUi.tone} dot>
                    {statusUi.label}
                  </StatusBadge>

                  {isVerified ? (
                    <Link
                      href={`/app/invoice/${p.id}/unduh`}
                      prefetch={false}
                      className={buttonClasses({
                        variant: "primary",
                        size: "sm",
                      })}
                    >
                      Unduh PDF
                    </Link>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
