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
    <div className="flex flex-1 flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 pb-16 pt-6">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--ink-soft)]">
          Adakeea Grill
        </p>
        <h1 className="display mt-2 text-5xl text-[var(--brand)]">Meniul zilei</h1>
        {menu ? (
          <article className="panel fade-up mt-8 rounded-[1.75rem] p-6 sm:p-8">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 className="display text-3xl">{menu.title}</h2>
              <p className="text-sm text-[var(--ink-soft)]">
                {new Date(menu.menuDate).toLocaleDateString("ro-RO", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                })}
              </p>
            </div>
            {menu.body ? (
              <p className="mt-3 text-sm text-[var(--ink-soft)]">{menu.body}</p>
            ) : null}
            <ul className="mt-6 divide-y divide-[var(--line)]">
              {menu.items.map((item) => (
                <li key={item.id} className="flex items-start justify-between gap-4 py-4">
                  <div>
                    <p className="font-semibold text-[var(--ink)]">{item.name}</p>
                    {item.description ? (
                      <p className="mt-1 text-sm text-[var(--ink-soft)]">{item.description}</p>
                    ) : null}
                  </div>
                  <p className="shrink-0 text-lg font-bold text-[var(--brand)]">
                    {item.price.toFixed(2)} <span className="text-sm font-semibold">RON</span>
                  </p>
                </li>
              ))}
            </ul>
          </article>
        ) : (
          <article className="panel mt-8 rounded-[1.75rem] p-8 text-[var(--ink-soft)]">
            Meniul zilei va apărea aici când este publicat din panoul Admin.
          </article>
        )}
      </main>
    </div>
  );
}
