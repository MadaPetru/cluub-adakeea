"use client";

import { LoyaltyQrCard } from "@/components/LoyaltyQrCard";
import { useLocale } from "@/i18n/LocaleProvider";

export function HomeQrSection() {
  const { t } = useLocale();

  return (
    <section className="section" aria-labelledby="home-qr-title">
      <div className="section__inner" style={{ maxWidth: "28rem" }}>
        <p className="eyebrow">{t.home.qrEyebrow}</p>
        <h2 id="home-qr-title" className="display section__title">
          {t.home.qrTitle}
        </h2>
        <p className="section__lead">{t.home.qrLead}</p>
        <LoyaltyQrCard compact showOpenFull />
      </div>
    </section>
  );
}
