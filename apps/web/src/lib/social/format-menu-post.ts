type MenuLike = {
  title: string;
  body?: string | null;
  items: { name: string; description?: string | null; price: number }[];
};

export function formatMenuSocialPost(
  menu: MenuLike,
  opts: { restaurantName: string; menuUrl: string },
) {
  const lines: string[] = [];
  lines.push(`${menu.title} — ${opts.restaurantName}`);
  lines.push("");
  for (const item of menu.items) {
    const desc = item.description ? ` (${item.description})` : "";
    lines.push(`• ${item.name}${desc} — ${item.price.toFixed(2)} RON`);
  }
  if (menu.body?.trim()) {
    lines.push("");
    lines.push(menu.body.trim());
  }
  lines.push("");
  lines.push(`Vezi meniul: ${opts.menuUrl}`);
  return lines.join("\n");
}
