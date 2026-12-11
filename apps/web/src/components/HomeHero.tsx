import { HomeHeroActions } from "@/components/HomeHeroActions";
import { getDictionary } from "@/i18n/dictionaries";

export function HomeHero({
  tagline,
  loyaltyQr,
}: {
  tagline?: string | null;
  loyaltyQr: boolean;
}) {
  const t = getDictionary("ro");
  const lead = tagline ? `${tagline} — ${t.home.lead}` : t.home.lead;

  return (
    <section className="hero" aria-label="Adakeea Grill">
      <div className="hero__glow" aria-hidden="true" />
      <div className="hero__content">
        {/* Static PNG avoids /_next/image optimizer delay on LCP */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/brand/icon-192.png"
          alt=""
          width={96}
          height={96}
          className="hero__logo"
          decoding="async"
          aria-hidden="true"
        />
        <h1 className="display hero__title">Adakeea Grill</h1>
        <p className="hero__lead">{lead}</p>
        <HomeHeroActions loyaltyQr={loyaltyQr} />
      </div>
    </section>
  );
}
