# Pulung architecture

The [README](../README.md) covers what the site does. This page covers how it is built.

## Features in detail

- Role-based access control with Clerk (admin and student roles enforced at the edge, layout, and server-action level)
- Student dashboard: lesson scheduling with conflict detection, downloadable student ID card, and payment history
- Course catalog with per-package syllabus pages and an enrollment flow
- Mock QRIS payment flow with admin-side payment confirmation
- PDF invoice and student-card generation, downloadable from the app
- Admin dashboard: student management, instructor and student schedule management with clash prevention, and Excel export
- Branch-aware WhatsApp routing that pre-fills contact messages per location and transmission choice
- Mobile-first landing page with localized Indonesian copy, FAQ, testimonials, and branch selector

## Stack

- **Framework:** Next.js 16 (App Router, React Server Components), React 19
- **Language:** TypeScript (strict mode)
- **Auth:** Clerk (custom role metadata)
- **Styling:** Tailwind CSS 4 (CSS-first `@theme`)
- **Documents:** pdf-lib (invoices, student cards), ExcelJS (admin exports)
- **Testing:** Vitest + Testing Library
- **Tooling:** pnpm, Node.js 24 LTS

## Data

Students, instructors, lessons and payments are sample data held in memory (`src/lib/`). They reset when the server restarts. QRIS payments are simulated, and no money moves.

## Signing in

Sign-in uses Clerk. The role (`admin` or `siswa`) lives in the user's public metadata and is checked in `src/proxy.ts`, in each layout and in each server action.

| Where | Without Clerk keys | With Clerk keys |
|---|---|---|
| `pnpm dev` | Every page opens on the sample data | Role required |
| Production build | Refuses to start | Role required |

## Environment variables

Copy `.env.example` to `.env.local`.

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk publishable key |
| `CLERK_SECRET_KEY` | Clerk secret key |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | Sign-in route (default `/sign-in`) |
| `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | Sign-up route (default `/sign-up`) |
| `NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL` | Post-sign-in redirect (default `/dashboard`) |
| `NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL` | Post-sign-up redirect (default `/dashboard`) |

## Folders

| Path | Contents |
|---|---|
| `src/app/` | App Router routes in four groups: public, protected, student (`/app`), admin (`/admin`) |
| `src/lib/` | Feature modules (catalog data, scheduling, PDF, Excel export, WhatsApp routing) |
| `src/components/` | Landing sections and shared UI |
| `docs/` | Product requirements, guides, and business data |
| `DECISIONS.md` | Architecture decision records |
