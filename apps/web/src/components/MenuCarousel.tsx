"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useLocale } from "@/i18n/LocaleProvider";

type MenuItem = {
  id: string;
  name: string;
  description: string | null;
  price: number | null;
};

type MenuCourse = {
  id: string;
  title: string;
  items: MenuItem[];
};

export type CarouselMenu = {
  id?: string;
  title: string;
  body: string | null;
  menuPrice?: number | null;
  menuDate: string | Date;
  courses?: MenuCourse[];
  items?: MenuItem[];
};

function coursesForMenu(menu: CarouselMenu): { title: string; items: MenuItem[] }[] {
  if (menu.courses?.length) {
    return menu.courses.map((c) => ({ title: c.title, items: c.items }));
  }
  if (menu.items?.length) {
    return [{ title: "", items: menu.items }];
  }
  return [];
}

export function MenuCarousel({
  menus,
  compact = false,
  showViewAll = false,
}: {
  menus: CarouselMenu[];
  compact?: boolean;
  showViewAll?: boolean;
}) {
  const { t, locale } = useLocale();
  const dateLocale = locale === "en" ? "en-GB" : "ro-RO";
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const onScroll = () => {
      const slide = el.querySelector<HTMLElement>(".menu-carousel__slide");
      const w = slide?.offsetWidth || el.clientWidth;
      const next = Math.round(el.scrollLeft / Math.max(w, 1));
      setIndex(Math.min(menus.length - 1, Math.max(0, next)));
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, [menus.length]);

  function go(to: number) {
    const el = trackRef.current;
    if (!el) return;
    const slide = el.querySelector<HTMLElement>(".menu-carousel__slide");
    const w = slide?.offsetWidth || el.clientWidth;
    el.scrollTo({ left: to * w, behavior: "smooth" });
    setIndex(to);
  }

  if (!menus.length) {
    return (
      <article className="panel" style={{ borderRadius: "var(--radius-lg)", padding: "2rem", color: "var(--ink-soft)" }}>
        {t.menu.empty}
      </article>
    );
  }

  const prevLabel = locale === "en" ? "Previous menu" : "Meniul anterior";
  const nextLabel = locale === "en" ? "Next menu" : "Meniul următor";

  return (
    <div className={`menu-carousel${compact ? " menu-carousel--compact" : ""}`}>
      <div className="menu-carousel__stage">
        <button
          type="button"
          className="menu-carousel__arrow menu-carousel__arrow--prev"
          disabled={index <= 0}
          aria-label={prevLabel}
          onClick={() => go(index - 1)}
        >
          <span aria-hidden="true">‹</span>
        </button>

        <div className="menu-carousel__viewport">
          <div className="menu-carousel__track" ref={trackRef}>
            {menus.map((menu, i) => {
              const courses = coursesForMenu(menu);
              return (
                <article key={menu.id || String(i)} className="panel menu-carousel__slide fade-up">
                  <div className="menu-carousel__slide-head">
                    <h2 className="display menu-carousel__slide-title">{menu.title}</h2>
                    <p className="menu-carousel__slide-date">
                      {new Date(menu.menuDate).toLocaleDateString(dateLocale, {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                      })}
                    </p>
                  </div>
                  {menu.menuPrice != null ? (
                    <p className="menu-carousel__price">
                      {menu.menuPrice.toFixed(2)} RON
                      <span>{locale === "en" ? "full menu" : "meniu complet"}</span>
                    </p>
                  ) : null}
                  {menu.body ? <p className="menu-carousel__body">{menu.body}</p> : null}

                  {courses.map((course, ci) => (
                    <div key={`${menu.id}-c-${ci}`} className="menu-carousel__course">
                      {course.title ? <h3 className="display menu-carousel__course-title">{course.title}</h3> : null}
                      <ul className="menu-carousel__items">
                        {(compact ? course.items.slice(0, 4) : course.items).map((item) => (
                          <li key={item.id}>
                            <div>
                              <p className="menu-carousel__item-name">{item.name}</p>
                              {item.description && !compact ? (
                                <p className="menu-carousel__item-desc">{item.description}</p>
                              ) : null}
                            </div>
                            {item.price != null ? (
                              <p className="menu-carousel__item-price">{item.price.toFixed(2)} RON</p>
                            ) : null}
                          </li>
                        ))}
                        {compact && course.items.length > 4 ? (
                          <li className="menu-carousel__more">+{course.items.length - 4}</li>
                        ) : null}
                      </ul>
                    </div>
                  ))}
                </article>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          className="menu-carousel__arrow menu-carousel__arrow--next"
          disabled={index >= menus.length - 1}
          aria-label={nextLabel}
          onClick={() => go(index + 1)}
        >
          <span aria-hidden="true">›</span>
        </button>
      </div>

      {menus.length > 1 ? (
        <div className="menu-carousel__dots" role="tablist" aria-label={t.menu.title}>
          {menus.map((menu, i) => {
            const label =
              locale === "en"
                ? `Show menu ${i + 1} of ${menus.length}: ${menu.title}`
                : `Arată meniul ${i + 1} din ${menus.length}: ${menu.title}`;
            return (
              <button
                key={menu.id || i}
                type="button"
                role="tab"
                aria-label={label}
                aria-selected={i === index}
                className={`menu-carousel__dot${i === index ? " is-active" : ""}`}
                onClick={() => go(i)}
              />
            );
          })}
        </div>
      ) : null}

      {showViewAll ? (
        <p style={{ marginTop: "1rem", textAlign: "center" }}>
          <Link href="/menu" style={{ fontWeight: 650, color: "var(--brand)" }}>
            {t.home.ctaMenu} →
          </Link>
        </p>
      ) : null}
    </div>
  );
}
