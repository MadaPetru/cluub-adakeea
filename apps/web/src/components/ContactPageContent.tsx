"use client";

import { ContactForm } from "@/components/ContactForm";
import { LocationActions } from "@/components/LocationActions";
import { WhatsAppLink } from "@/components/WhatsAppLink";
import { useLocale } from "@/i18n/LocaleProvider";

type Restaurant = {
  address: string;
  hours: string;
  phone: string;
  whatsapp: string;
  email: string;
  mapLat: number;
  mapLng: number;
  mapEmbedUrl: string;
} | null;

export function ContactPageContent({ restaurant }: { restaurant: Restaurant }) {
  const { t } = useLocale();
  const address = restaurant?.address || "DN76 4, Hidișelu de Jos, Bihor";

  return (
    <div className="section__inner">
      <p className="eyebrow">{t.contact.eyebrow}</p>
      <h1 className="display section__title">{t.contact.title}</h1>
      <p className="section__lead">{t.contact.lead}</p>

      <div
        style={{
          display: "grid",
          gap: "1.5rem",
          marginTop: "2rem",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 20rem), 1fr))",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
          <div className="panel" style={{ borderRadius: "var(--radius-lg)", padding: "1.5rem", lineHeight: 1.6, color: "var(--ink-soft)" }}>
            <p style={{ margin: "0 0 0.35rem" }}>
              <strong style={{ color: "var(--ink)" }}>{t.contact.address}</strong>
              <br />
              {address}
            </p>
            <LocationActions address={address} mapLat={restaurant?.mapLat} mapLng={restaurant?.mapLng} />

            <p style={{ margin: "1.35rem 0 1rem" }}>
              <strong style={{ color: "var(--ink)" }}>{t.contact.hours}</strong>
              <br />
              {restaurant?.hours}
            </p>
            <p style={{ margin: "0 0 1rem" }}>
              <strong style={{ color: "var(--ink)" }}>{t.contact.phone}</strong>
              <br />
              <a href={`tel:${restaurant?.phone}`} style={{ textDecoration: "underline" }}>
                {restaurant?.phone}
              </a>
            </p>
            <div style={{ margin: "0 0 1rem" }}>
              <strong style={{ color: "var(--ink)", display: "block", marginBottom: "0.35rem" }}>{t.contact.whatsapp}</strong>
              {restaurant?.whatsapp ? <WhatsAppLink phone={restaurant.whatsapp} /> : null}
            </div>
            <p style={{ margin: 0 }}>
              <strong style={{ color: "var(--ink)" }}>{t.contact.email}</strong>
              <br />
              <a href={`mailto:${restaurant?.email}`} style={{ textDecoration: "underline" }}>
                {restaurant?.email}
              </a>
            </p>
          </div>
          <ContactForm />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          <div className="panel" style={{ overflow: "hidden", borderRadius: "var(--radius-lg)" }}>
            <iframe
              title="Adakeea Grill map"
              src={restaurant?.mapEmbedUrl || "about:blank"}
              style={{ width: "100%", height: "min(50vh, 26rem)", border: 0, display: "block" }}
              loading="lazy"
            />
          </div>
          <a
            className="btn btn-accent"
            href={
              restaurant?.mapLat != null && restaurant?.mapLng != null
                ? `https://www.google.com/maps/search/?api=1&query=${restaurant.mapLat},${restaurant.mapLng}`
                : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`
            }
            target="_blank"
            rel="noreferrer"
          >
            {t.contact.openGoogle}
          </a>
          {restaurant?.mapLat != null && restaurant?.mapLng != null ? (
            <a
              className="btn btn-ghost"
              href={`https://www.openstreetmap.org/?mlat=${restaurant.mapLat}&mlon=${restaurant.mapLng}#map=17/${restaurant.mapLat}/${restaurant.mapLng}`}
              target="_blank"
              rel="noreferrer"
            >
              {t.contact.openOsm}
            </a>
          ) : null}
        </div>
      </div>
    </div>
  );
}
