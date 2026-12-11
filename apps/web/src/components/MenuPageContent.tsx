"use client";

import { useLocale } from "@/i18n/LocaleProvider";

type MenuItem = {
  id: string;
  name: string;
  description: string | null;
  price: number | null;
  courseId?: string | null;
};

type MenuCourse = {
  id: string;
  title: string;
  sortOrder: number;
  items: MenuItem[];
};

type Menu = {
  id?: string;
  title: string;
  body: string | null;
  menuPrice?: number | null;
  menuDate: string | Date;
  courses?: MenuCourse[];
  items: MenuItem[];
};

function coursesForMenu(menu: Menu): { title: string; items: MenuItem[] }[] {
  if (menu.courses?.length) {
    return menu.courses.map((c) => ({ title: c.title, items: c.items }));
  }
  if (menu.items?.length) {
    return [{ title: "", items: menu.items }];
  }
  return [];
}

export function MenuPageContent({ menus }: { menus: Menu[] }) {
  const { t, locale } = useLocale();
  const dateLocale = locale === "en" ? "en-GB" : "ro-RO";

  return (
    <div className="section__inner" style={{ maxWidth: "42rem" }}>
      <p className="eyebrow">{t.menu.eyebrow}</p>
      <h1 className="display section__title">{t.menu.title}</h1>

      {menus.length ? (
        <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem", marginTop: "2rem" }}>
          {menus.map((menu, index) => {
            const courses = coursesForMenu(menu);
            return (
              <article
                key={menu.id || String(index)}
                className="panel fade-up"
                style={{ borderRadius: "var(--radius-lg)", padding: "clamp(1.25rem, 4vw, 2rem)" }}
              >
                <div style={{ display: "flex", flexWrap: "wrap", alignItems: "end", justifyContent: "space-between", gap: "0.75rem" }}>
                  <h2 className="display" style={{ margin: 0, fontSize: index === 0 ? "1.75rem" : "1.4rem" }}>
                    {menu.title}
                  </h2>
                  <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--ink-soft)" }}>
                    {new Date(menu.menuDate).toLocaleDateString(dateLocale, {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                    })}
                  </p>
                </div>
                {menu.menuPrice != null ? (
                  <p style={{ margin: "0.85rem 0 0", fontSize: "1.2rem", fontWeight: 700, color: "var(--brand)" }}>
                    {menu.menuPrice.toFixed(2)} RON
                    <span style={{ marginLeft: "0.4rem", fontSize: "0.85rem", fontWeight: 600, color: "var(--ink-soft)" }}>
                      {locale === "en" ? "full menu" : "meniu complet"}
                    </span>
                  </p>
                ) : null}
                {menu.body ? <p style={{ margin: "0.75rem 0 0", color: "var(--ink-soft)", lineHeight: 1.55 }}>{menu.body}</p> : null}

                {courses.map((course, ci) => (
                  <div key={`${menu.id}-c-${ci}`} style={{ marginTop: ci === 0 ? "1.5rem" : "1.75rem" }}>
                    {course.title ? (
                      <h3
                        className="display"
                        style={{
                          margin: "0 0 0.35rem",
                          fontSize: "1.15rem",
                          color: "var(--brand)",
                          letterSpacing: "0.02em",
                        }}
                      >
                        {course.title}
                      </h3>
                    ) : null}
                    <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
                      {course.items.map((item) => (
                        <li
                          key={item.id}
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            gap: "1rem",
                            padding: "0.85rem 0",
                            borderTop: "1px solid var(--line)",
                          }}
                        >
                          <div>
                            <p style={{ margin: 0, fontWeight: 650 }}>{item.name}</p>
                            {item.description ? (
                              <p style={{ margin: "0.35rem 0 0", fontSize: "0.9rem", color: "var(--ink-soft)" }}>
                                {item.description}
                              </p>
                            ) : null}
                          </div>
                          {item.price != null ? (
                            <p style={{ margin: 0, flexShrink: 0, fontWeight: 700, color: "var(--brand)", fontSize: "1.05rem" }}>
                              {item.price.toFixed(2)} RON
                            </p>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </article>
            );
          })}
        </div>
      ) : (
        <article className="panel" style={{ marginTop: "2rem", borderRadius: "var(--radius-lg)", padding: "2rem", color: "var(--ink-soft)" }}>
          {t.menu.empty}
        </article>
      )}
    </div>
  );
}
