"use client";

import dynamic from "next/dynamic";
import { useLocale } from "@/i18n/LocaleProvider";

const LoyaltyQrCard = dynamic(
  () => import("@/components/LoyaltyQrCard").then((m) => m.LoyaltyQrCard),
  {
    ssr: false,
    loading: () => (
      <div
        className="panel"
        style={{
          marginTop: "1.5rem",
          minHeight: "11rem",
          borderRadius: "var(--radius-lg)",
          display: "grid",
          placeItems: "center",
          color: "var(--ink-soft)",
        }}
      >
        …
      </div>
    ),
  },
);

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
        <div style={{ marginTop: "1.5rem" }}>
          <LoyaltyQrCard compact showOpenFull />
        </div>
      </div>
    </section>
  );
}
