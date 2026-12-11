/** Append today's (menu) date to the title if not already present. */
export function titleWithMenuDate(title: string, menuDate: Date, locale = "ro-RO"): string {
  const base = title.trim() || "Meniul zilei";
  const label = menuDate.toLocaleDateString(locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  if (base.toLowerCase().includes(label.toLowerCase())) return base;
  // also skip if ISO-like date already in title
  const iso = menuDate.toISOString().slice(0, 10);
  if (base.includes(iso)) return base;
  return `${base} — ${label}`;
}
