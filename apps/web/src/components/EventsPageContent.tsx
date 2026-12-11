"use client";

import { EventsList, type PublicEvent } from "@/components/EventsList";
import { useLocale } from "@/i18n/LocaleProvider";

export function EventsPageContent({
  events,
  fallbackAddress,
}: {
  events: PublicEvent[];
  fallbackAddress?: string | null;
}) {
  const { t } = useLocale();

  return (
    <div className="section__inner" style={{ maxWidth: "42rem" }}>
      <p className="eyebrow">{t.events.eyebrow}</p>
      <h1 className="display section__title">{t.events.title}</h1>
      <p className="section__lead">{t.events.lead}</p>
      <div style={{ marginTop: "2rem" }}>
        <EventsList events={events} fallbackAddress={fallbackAddress} />
      </div>
    </div>
  );
}
