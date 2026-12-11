import { SiteHeader } from "@/components/SiteHeader";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function MenuPage() {
  const menu = await prisma.dailyMenu.findFirst({
    where: { published: true },
    orderBy: [{ menuDate: "desc" }, { createdAt: "desc" }],
    include: { items: { orderBy: { sortOrder: "asc" } } },
  });

  return (
    <div className="page">
      <SiteHeader />
      <main className="section">
        <div className="section__inner" style={{ maxWidth: "42rem" }}>
          <p className="eyebrow">Adakeea Grill</p>
          <h1 className="display section__title">Meniul zilei</h1>
          {menu ? (
            <article className="panel fade-up" style={{ marginTop: "2rem", borderRadius: "var(--radius-lg)", padding: "clamp(1.25rem, 4vw, 2rem)" }}>
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "end", justifyContent: "space-between", gap: "0.75rem" }}>
                <h2 className="display" style={{ margin: 0, fontSize: "1.75rem" }}>
                  {menu.title}
                </h2>
                <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--ink-soft)" }}>
                  {new Date(menu.menuDate).toLocaleDateString("ro-RO", {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                  })}
                </p>
              </div>
              {menu.body ? (
                <p style={{ margin: "0.75rem 0 0", color: "var(--ink-soft)", lineHeight: 1.55 }}>{menu.body}</p>
              ) : null}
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
                        <p style={{ margin: "0.35rem 0 0", fontSize: "0.9rem", color: "var(--ink-soft)" }}>
                          {item.description}
                        </p>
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
              Meniul zilei va apărea aici când este publicat din panoul Admin.
            </article>
          )}
        </div>
      </main>
    </div>
  );
}
