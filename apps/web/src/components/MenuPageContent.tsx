"use client";

import { MenuCarousel, type CarouselMenu } from "@/components/MenuCarousel";
import { useLocale } from "@/i18n/LocaleProvider";

export function MenuPageContent({ menus }: { menus: CarouselMenu[] }) {
  const { t } = useLocale();

  return (
    <div className="section__inner" style={{ maxWidth: "46rem" }}>
      <p className="eyebrow">{t.menu.eyebrow}</p>
      <h1 className="display section__title">{t.menu.title}</h1>
      <p className="section__lead">{t.menu.carouselLead}</p>
      <div style={{ marginTop: "2rem" }}>
        <MenuCarousel menus={menus} />
      </div>
    </div>
  );
}
