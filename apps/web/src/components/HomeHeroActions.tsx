"use client";

import Link from "next/link";
import { useLocale } from "@/i18n/LocaleProvider";

export function HomeHeroActions({ loyaltyQr }: { loyaltyQr: boolean }) {
  const { t } = useLocale();

  return (
    <div className="hero__actions">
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
  );
}
