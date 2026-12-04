import {
  CaraKerja,
  CredibilityStrip,
  ExperienceBand,
  Faq,
  FinalCta,
  Footer,
  Header,
  Hero,
  LocationPicker,
  Packages,
  Reveal,
  SocialCards,
  StickyCta,
  Testimonials,
} from "@/components/landing";
import { SkipLink } from "@/components/ui";

/*
 * Landing publik Kursus Mengemudi Pulung. Mobile-first, seluruh string
 * Bahasa Indonesia, palet biru (#1E6FB8) + merah (#D22B3A) — mereplika
 * banner jalan 25 tahun Pulung. Bisnis data hanya dari catalog-data,
 * WhatsApp dari wa-router, mata uang dari format.
 *
 * Landmark structure: SkipLink + Header (banner) + Footer (contentinfo) +
 * StickyCta sit OUTSIDE <main>; only content sections live inside <main>.
 */
export default function HomePage() {
  return (
    <div className="landing-page">
      <SkipLink href="#main-content" />
      <Header />
      <main id="main-content" tabIndex={-1} className="min-h-dvh bg-neutral-50 outline-none">
        <Hero />
        <Reveal>
          <CredibilityStrip />
        </Reveal>
        <Reveal>
          <CaraKerja />
        </Reveal>
        <Reveal>
          <Packages />
        </Reveal>
        <Reveal>
          <ExperienceBand />
        </Reveal>
        <Reveal>
          <LocationPicker />
        </Reveal>
        <Reveal>
          <Testimonials />
        </Reveal>
        <Reveal>
          <SocialCards />
        </Reveal>
        <Reveal>
          <Faq />
        </Reveal>
        <Reveal>
          <FinalCta />
        </Reveal>
      </main>
      <Reveal>
        <Footer />
      </Reveal>
      <StickyCta />
    </div>
  );
}
