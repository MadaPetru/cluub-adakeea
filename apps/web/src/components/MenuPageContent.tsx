"use client";

import { useLocale } from "@/i18n/LocaleProvider";

type MenuItem = {
  id: string;
  name: string;
  description: string | null;
  price: number;
};

type Menu = {
  title: string;
  body: string | null;
  menuDate: string | Date;
  items: MenuItem[];
} | null;

export function MenuPageContent({ menu }: { menu: Menu }) {
  const { t, locale } = useLocale();
  const dateLocale = locale === "en" ? "en-GB" : "ro-RO";

  return (
    <div className="section__inner" style={{ maxWidth: "42rem" }}>
      <p className="eyebrow">{t.menu.eyebrow}</p>
      <h1 className="display section__title">{t.menu.title}</h1>
      {menu ? (
        <article className="panel fade-up" style={{ marginTop: "2rem", borderRadius: "var(--radius-lg)", padding: "clamp(1.25rem, 4vw, 2rem)" }}>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "end", justifyContent: "space-between", gap: "0.75rem" }}>
            <h2 className="display" style={{ margin: 0, fontSize: "1.75rem" }}>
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
          {menu.body ? <p style={{ margin: "0.75rem 0 0", color: "var(--ink-soft)", lineHeight: 1.55 }}>{menu.body}</p> : null}
          <ul style={{ listStyle: "none", margin: "1.5rem 0 0", padding: 0 }}>
            {menu.items.map((item) => (
              <li
                key={item.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: "1rem",
                  padding: "1rem 0",
                  borderTop: "1px solid var(--line)",
                }}
              >
                <div>
                  <p style={{ margin: 0, fontWeight: 650 }}>{item.name}</p>
                  {item.description ? (
                    <p style={{ margin: "0.35rem 0 0", fontSize: "0.9rem", color: "var(--ink-soft)" }}>{item.description}</p>
                  ) : null}
                </div>
                <p style={{ margin: 0, flexShrink: 0, fontWeight: 700, color: "var(--brand)", fontSize: "1.05rem" }}>
                  {item.price.toFixed(2)} RON
                </p>
              </li>
            ))}
          </ul>
        </article>
      ) : (
        <article className="panel" style={{ marginTop: "2rem", borderRadius: "var(--radius-lg)", padding: "2rem", color: "var(--ink-soft)" }}>
          {t.menu.empty}
        </article>
      )}
    </div>
  );
}
