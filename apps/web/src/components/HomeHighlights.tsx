"use client";

import { EventsList, type PublicEvent } from "@/components/EventsList";
import { MenuCarousel, type CarouselMenu } from "@/components/MenuCarousel";
import { useLocale } from "@/i18n/LocaleProvider";

export function HomeHighlights({
  menus,
  events,
  fallbackAddress,
}: {
  menus: CarouselMenu[];
  events: PublicEvent[];
  fallbackAddress?: string | null;
}) {
  const { t } = useLocale();

  return (
    <>
      <section className="section" aria-labelledby="home-menu-title">
        <div className="section__inner" style={{ maxWidth: "46rem" }}>
          <p className="eyebrow">{t.home.menuEyebrow}</p>
          <h2 id="home-menu-title" className="display section__title">
            {t.home.menuTitle}
          </h2>
          <p className="section__lead">{t.home.menuLead}</p>
          <div style={{ marginTop: "1.5rem" }}>
            <MenuCarousel menus={menus} compact showViewAll />
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }} aria-labelledby="home-events-title">
        <div className="section__inner" style={{ maxWidth: "46rem" }}>
          <p className="eyebrow">{t.events.eyebrow}</p>
          <h2 id="home-events-title" className="display section__title">
            {t.home.eventsTitle}
          </h2>
          <p className="section__lead">{t.home.eventsLead}</p>
          <div style={{ marginTop: "1.5rem" }}>
            <EventsList events={events} fallbackAddress={fallbackAddress} compact showViewAll />
          </div>
        </div>
      </section>
    </>
  );
}
