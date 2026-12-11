type EventLike = {
  title: string;
  description?: string | null;
  location?: string | null;
  startsAt: Date | string;
  endsAt?: Date | string | null;
};

export function formatEventSocialPost(
  event: EventLike,
  opts: { restaurantName: string; eventUrl: string; fallbackLocation?: string },
) {
  const starts = new Date(event.startsAt);
  const when = starts.toLocaleString("ro-RO", {
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  });
  const location = (event.location || "").trim() || opts.fallbackLocation || opts.restaurantName;

  const lines = [
    `🎉 ${event.title}`,
    opts.restaurantName,
    "",
    `📅 ${when}`,
    `📍 ${location}`,
  ];
  if (event.description?.trim()) {
    lines.push("");
    lines.push(event.description.trim());
  }
  lines.push("");
  lines.push(`Detalii: ${opts.eventUrl}`);
  return lines.join("\n");
}
