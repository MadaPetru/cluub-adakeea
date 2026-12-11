"use client";

import Link from "next/link";
import { LoyaltyQrCard } from "@/components/LoyaltyQrCard";
import { SiteHeader } from "@/components/SiteHeader";
import { useLocale } from "@/i18n/LocaleProvider";

export default function ClubPage() {
  const { t } = useLocale();

  return (
    <div className="page">
      <SiteHeader />
      <main className="section">
        <div className="section__inner" style={{ maxWidth: "28rem", textAlign: "center" }}>
          <p className="eyebrow">{t.loyalty.eyebrow}</p>
          <h1 className="display section__title">{t.loyalty.title}</h1>
          <p className="section__lead" style={{ marginInline: "auto" }}>
            {t.loyalty.lead}
          </p>
          <LoyaltyQrCard />
          <p style={{ marginTop: "2rem" }}>
            <Link href="/menu" style={{ fontWeight: 650, color: "var(--brand)" }}>
              {t.loyalty.toMenu}
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
