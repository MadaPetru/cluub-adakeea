"use client";

import Image from "next/image";
import Link from "next/link";
import { useFeatures } from "@/components/FeaturesProvider";
import { useLocale } from "@/i18n/LocaleProvider";

export function HomeHero({ tagline }: { tagline?: string | null }) {
  const { t } = useLocale();
  const { loyaltyQr } = useFeatures();

  return (
    <section className="hero fade-up" aria-label="Adakeea Grill">
      <div className="hero__glow" />
      <div className="hero__content">
        <Image
          src="/brand/adakeea-logo.jpg"
          alt="Adakeea Grill logo"
          width={160}
          height={160}
          className="hero__logo fade-up"
          priority
          sizes="160px"
          quality={85}
        />
        <h1 className="display hero__title fade-up" style={{ animationDelay: "80ms" }}>
          Adakeea Grill
        </h1>
        <p className="hero__lead fade-up" style={{ animationDelay: "140ms" }}>
          {tagline ? `${tagline} — ${t.home.lead}` : t.home.lead}
        </p>
        <div className="hero__actions fade-up" style={{ animationDelay: "200ms" }}>
          <Link href="/menu" className="btn btn-accent" prefetch>
            {t.home.ctaMenu}
          </Link>
          <Link href="/events" className="btn btn-ghost" prefetch>
            {t.nav.events}
          </Link>
          {loyaltyQr ? (
            <Link href="/club" className="btn btn-ghost" prefetch>
              {t.home.ctaLoyalty}
            </Link>
          ) : null}
        </div>
      </div>
    </section>
  );
}
