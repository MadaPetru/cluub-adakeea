type MenuItemLike = { name: string; description?: string | null; price?: number | null };
type MenuCourseLike = { title: string; items: MenuItemLike[] };

type MenuLike = {
  title: string;
  body?: string | null;
  menuPrice?: number | null;
  courses?: MenuCourseLike[];
  items?: MenuItemLike[];
};

export function formatMenuSocialPost(
  menu: MenuLike,
  opts: { restaurantName: string; menuUrl: string },
) {
  const lines: string[] = [];
  lines.push(`${menu.title} — ${opts.restaurantName}`);
  if (menu.menuPrice != null) {
    lines.push(`Preț meniu: ${menu.menuPrice.toFixed(2)} RON`);
  }
  lines.push("");

  const courses =
    menu.courses && menu.courses.length
      ? menu.courses
      : menu.items?.length
        ? [{ title: "Meniu", items: menu.items }]
        : [];

  for (const course of courses) {
    lines.push(course.title);
    for (const item of course.items) {
      const desc = item.description ? ` (${item.description})` : "";
      const price =
        item.price != null && !Number.isNaN(item.price) ? ` — ${item.price.toFixed(2)} RON` : "";
      lines.push(`• ${item.name}${desc}${price}`);
    }
    lines.push("");
  }

  if (menu.body?.trim()) {
    lines.push(menu.body.trim());
    lines.push("");
  }
  lines.push(`Vezi meniul: ${opts.menuUrl}`);
  return lines.join("\n");
}
