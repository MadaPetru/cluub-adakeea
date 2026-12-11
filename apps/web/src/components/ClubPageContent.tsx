"use client";

import Link from "next/link";
import { EnablePushButton } from "@/components/EnablePushButton";
import { LoyaltyQrCard } from "@/components/LoyaltyQrCard";
import { useLocale } from "@/i18n/LocaleProvider";

export function ClubPageContent() {
  const { t } = useLocale();

  return (
    <div className="section__inner" style={{ maxWidth: "28rem", textAlign: "center" }}>
      <p className="eyebrow">{t.loyalty.eyebrow}</p>
      <h1 className="display section__title">{t.loyalty.title}</h1>
      <p className="section__lead" style={{ marginInline: "auto" }}>
        {t.loyalty.lead}
      </p>
      <div style={{ marginTop: "1.5rem" }}>
        <LoyaltyQrCard />
      </div>
      <EnablePushButton />
      <p style={{ marginTop: "2rem" }}>
        <Link href="/menu" style={{ fontWeight: 650, color: "var(--brand)" }}>
          {t.loyalty.toMenu}
        </Link>
      </p>
    </div>
  );
}
