"use client";

import Link from "next/link";
import { useLocale } from "@/i18n/LocaleProvider";

export type PublicEvent = {
  id: string;
  title: string;
  description: string;
  location: string;
  startsAt: string | Date;
  endsAt: string | Date | null;
};

export function EventsList({
  events,
  fallbackAddress,
  compact = false,
  showViewAll = false,
}: {
  events: PublicEvent[];
  fallbackAddress?: string | null;
  compact?: boolean;
  showViewAll?: boolean;
}) {
  const { t, locale } = useLocale();
  const dateLocale = locale === "en" ? "en-GB" : "ro-RO";

  if (!events.length) {
    return <p style={{ color: "var(--ink-soft)", marginTop: "1rem" }}>{t.events.empty}</p>;
  }

  return (
    <div className={`events-list${compact ? " events-list--compact" : ""}`}>
      <ul className="events-list__items">
        {events.map((event) => {
          const starts = new Date(event.startsAt);
          const location = event.location.trim() || fallbackAddress || "";
          return (
            <li key={event.id} className="panel events-list__card">
              <p className="events-list__when">
                {starts.toLocaleString(dateLocale, {
                  weekday: "short",
                  day: "numeric",
                  month: "short",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
              <h3 className="display events-list__title">{event.title}</h3>
              {location ? <p className="events-list__loc">{location}</p> : null}
              {event.description && !compact ? (
                <p className="events-list__desc">{event.description}</p>
              ) : event.description && compact ? (
                <p className="events-list__desc">{event.description.slice(0, 120)}{event.description.length > 120 ? "…" : ""}</p>
              ) : null}
            </li>
          );
        })}
      </ul>
      {showViewAll ? (
        <p style={{ marginTop: "1.25rem", textAlign: "center" }}>
          <Link href="/events" style={{ fontWeight: 650, color: "var(--brand)" }}>
            {t.events.viewAll} →
          </Link>
        </p>
      ) : null}
    </div>
  );
}
