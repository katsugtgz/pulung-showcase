import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { PageHeader, StatusBadge } from "@/components/ui";
import { buttonClasses, cardClasses, FOCUS_RING } from "@/lib/ui";
import { getDashboardModeBadge } from "./mode-badge";

type NavCard = {
  href: string;
  tag: string;
  title: string;
  desc: string;
  cta: string;
  icon: "catalog" | "student" | "admin";
};

const CORE_MODULES: readonly NavCard[] = [
  {
    href: "/catalog",
    tag: "Pendaftaran",
    title: "Katalog Paket",
    desc: "Bandingkan paket Manual, Matic, dan Kombinasi, cek silabus pertemuan, serta coba alur pembayaran QRIS (demo).",
    cta: "Lihat paket",
    icon: "catalog",
  },
  {
    href: "/app",
    tag: "Peran: Siswa",
    title: "Portal Siswa",
    desc: "Pantau progres pendaftaran 5 tahap, atur jadwal latihan, serta unduh Kartu Siswa dan Invoice PDF.",
    cta: "Buka portal siswa",
    icon: "student",
  },
  {
    href: "/admin",
    tag: "Peran: Admin",
    title: "Panel Admin",
    desc: "Verifikasi pembayaran QRIS, kelola direktori siswa, atur slot jadwal instruktur, dan ekspor laporan .xlsx.",
    cta: "Buka panel admin",
    icon: "admin",
  },
];

function CardIcon({ kind }: { kind: NavCard["icon"] }) {
  if (kind === "catalog") {
    return (
      <svg
        className="h-5 w-5"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z"
        />
      </svg>
    );
  }
  if (kind === "student") {
    return (
      <svg
        className="h-5 w-5"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
        />
      </svg>
    );
  }
  return (
    <svg
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"
      />
    </svg>
  );
}

export default async function DashboardPage() {
  const clerkEnabled = Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
  );
  let role: string | undefined;
  if (clerkEnabled) {
    const { sessionClaims } = await auth();
    role = sessionClaims?.metadata?.role;
  }
  const modeBadge = getDashboardModeBadge(clerkEnabled, role);

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Pusat Navigasi Demo"
        title="Portal Demo Pulung"
        description="Pilih modul utama di bawah untuk menjelajahi alur pendaftaran, portal siswa, dan panel operasional admin Kursus Mengemudi Pulung."
        actionAlign="start"
        action={
          <StatusBadge tone={modeBadge.tone} dot>
            {modeBadge.label}
          </StatusBadge>
        }
      />

      <nav aria-label="Modul aplikasi">
        <ul className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {CORE_MODULES.map((card) => (
            <li key={card.href} className="h-full">
              <Link
                href={card.href}
                className={`${cardClasses("interactive", "group flex h-full flex-col p-6")} ${FOCUS_RING.light}`}
              >
                <div className="mb-4 flex items-center justify-between gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-primary/25 bg-primary/10 text-primary-dark transition group-hover:bg-primary group-hover:text-white">
                    <CardIcon kind={card.icon} />
                  </span>
                  <StatusBadge tone="neutral">{card.tag}</StatusBadge>
                </div>

                <h2 className="font-display text-2xl font-bold uppercase tracking-[0.01em] text-neutral-900 group-hover:text-primary-dark">
                  {card.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                  {card.desc}
                </p>

                <span className="mt-auto pt-5 text-sm font-bold text-primary-dark transition group-hover:text-primary">
                  {card.cta} →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* Secondary utility strip for public site & quick docs */}
      <section
        aria-label="Pintasan tambahan"
        className={cardClasses(
          "tinted",
          "flex flex-col items-start justify-between gap-4 p-5 sm:flex-row sm:items-center sm:p-6",
        )}
      >
        <div>
          <h2 className="font-display text-lg font-bold uppercase tracking-[0.02em] text-neutral-900">
            Ingin melihat tampilan halaman publik?
          </h2>
          <p className="mt-1 text-sm text-neutral-700">
            Kunjungi beranda publik lengkap dengan pemilih cabang 2 klaster dan
            tombol WhatsApp otomatis.
          </p>
        </div>
        <Link
          href="/"
          className={buttonClasses({
            variant: "outline",
            size: "md",
            className: "flex-shrink-0",
          })}
        >
          Buka Beranda Publik →
        </Link>
      </section>
    </div>
  );
}
