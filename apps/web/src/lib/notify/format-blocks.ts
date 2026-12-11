import { absoluteUrl } from "@/lib/seo";
import { SITE_NAME } from "@/lib/site";

type MenuLike = {
  title: string;
  body?: string | null;
  menuPrice?: number | null;
  menuDate: Date | string;
  courses?: Array<{
    title: string;
    items: Array<{ name: string; description?: string | null; price?: number | null }>;
  }>;
  items?: Array<{ name: string; description?: string | null; price?: number | null }>;
};

type EventLike = {
  title: string;
  description?: string | null;
  location?: string | null;
  startsAt: Date | string;
  endsAt?: Date | string | null;
};

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function coursesOf(menu: MenuLike) {
  if (menu.courses?.length) return menu.courses;
  if (menu.items?.length) return [{ title: "", items: menu.items }];
  return [];
}

export function formatMenuHtml(menu: MenuLike) {
  const date = new Date(menu.menuDate).toLocaleDateString("ro-RO", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const parts: string[] = [];
  parts.push(`<div style="border:1px solid #d5ddd3;border-radius:18px;padding:18px;background:#f7faf5;">`);
  parts.push(`<p style="margin:0;font-size:20px;font-weight:700;">${escapeHtml(menu.title)}</p>`);
  parts.push(`<p style="margin:6px 0 0;color:#3a4f45;text-transform:capitalize;">${escapeHtml(date)}</p>`);
  if (menu.menuPrice != null) {
    parts.push(
      `<p style="margin:12px 0 0;display:inline-block;background:#e5f5c4;padding:6px 12px;border-radius:999px;font-weight:700;">${menu.menuPrice.toFixed(2)} RON · meniu complet</p>`,
    );
  }
  if (menu.body?.trim()) {
    parts.push(`<p style="margin:14px 0 0;color:#3a4f45;">${escapeHtml(menu.body.trim())}</p>`);
  }
  for (const course of coursesOf(menu)) {
    if (course.title) {
      parts.push(`<p style="margin:18px 0 8px;font-size:16px;font-weight:700;color:#143528;">${escapeHtml(course.title)}</p>`);
    }
    parts.push(`<ul style="margin:0;padding:0;list-style:none;">`);
    for (const item of course.items) {
      const price = item.price != null ? `${item.price.toFixed(2)} RON` : "";
      parts.push(
        `<li style="display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-top:1px solid #e3ebe0;">
          <div>
            <div style="font-weight:650;">${escapeHtml(item.name)}</div>
            ${item.description ? `<div style="font-size:13px;color:#3a4f45;margin-top:2px;">${escapeHtml(item.description)}</div>` : ""}
          </div>
          ${price ? `<div style="font-weight:700;white-space:nowrap;">${price}</div>` : ""}
        </li>`,
      );
    }
    parts.push(`</ul>`);
  }
  parts.push(`</div>`);
  return parts.join("");
}

export function formatMenuText(menu: MenuLike) {
  const date = new Date(menu.menuDate).toLocaleDateString("ro-RO", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const lines = [menu.title, date];
  if (menu.menuPrice != null) lines.push(`${menu.menuPrice.toFixed(2)} RON meniu complet`);
  if (menu.body?.trim()) lines.push(menu.body.trim());
  for (const course of coursesOf(menu)) {
    if (course.title) lines.push("", course.title);
    for (const item of course.items) {
      const price = item.price != null ? ` — ${item.price.toFixed(2)} RON` : "";
      lines.push(`• ${item.name}${price}`);
    }
  }
  return lines.join("\n");
}

export function formatEventHtml(event: EventLike, fallbackLocation?: string | null) {
  const when = new Date(event.startsAt).toLocaleString("ro-RO", {
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  });
  const location = (event.location || "").trim() || fallbackLocation || SITE_NAME;
  const parts = [
    `<div style="border:1px solid #d5ddd3;border-radius:18px;padding:18px;background:#f7faf5;">`,
    `<p style="margin:0;font-size:20px;font-weight:700;">${escapeHtml(event.title)}</p>`,
    `<p style="margin:10px 0 0;color:#f57c00;font-weight:700;text-transform:capitalize;">${escapeHtml(when)}</p>`,
    `<p style="margin:8px 0 0;color:#3a4f45;">📍 ${escapeHtml(location)}</p>`,
  ];
  if (event.description?.trim()) {
    parts.push(`<p style="margin:14px 0 0;color:#3a4f45;">${escapeHtml(event.description.trim())}</p>`);
  }
  parts.push(`</div>`);
  return parts.join("");
}

export function formatEventText(event: EventLike, fallbackLocation?: string | null) {
  const when = new Date(event.startsAt).toLocaleString("ro-RO", {
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  });
  const location = (event.location || "").trim() || fallbackLocation || SITE_NAME;
  const lines = [event.title, when, `Locație: ${location}`];
  if (event.description?.trim()) lines.push("", event.description.trim());
  return lines.join("\n");
}

export function applyPlaceholders(template: string, vars: Record<string, string>) {
  return template.replace(/\{\{\s*([a-z0-9_]+)\s*\}\}/gi, (_, key: string) => {
    const value = vars[key.toLowerCase()];
    return value ?? "";
  });
}

export function menuTemplateVars(
  menu: MenuLike,
  opts: { restaurantName: string; guestName?: string | null },
) {
  const date = new Date(menu.menuDate).toLocaleDateString("ro-RO", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const guest = opts.guestName?.trim() ? ` ${opts.guestName.trim()}` : "";
  return {
    menu: formatMenuHtml(menu),
    menu_title: menu.title,
    menu_date: date,
    menu_price: menu.menuPrice != null ? `${menu.menuPrice.toFixed(2)} RON` : "",
    menu_url: absoluteUrl("/menu"),
    restaurant_name: opts.restaurantName,
    site_url: absoluteUrl("/"),
    guest_name: guest,
  };
}

export function eventTemplateVars(
  event: EventLike,
  opts: { restaurantName: string; fallbackLocation?: string | null; guestName?: string | null },
) {
  const when = new Date(event.startsAt).toLocaleString("ro-RO", {
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  });
  const guest = opts.guestName?.trim() ? ` ${opts.guestName.trim()}` : "";
  return {
    event: formatEventHtml(event, opts.fallbackLocation),
    event_title: event.title,
    event_when: when,
    event_location: (event.location || "").trim() || opts.fallbackLocation || opts.restaurantName,
    event_description: event.description?.trim() || "",
    event_url: absoluteUrl("/events"),
    restaurant_name: opts.restaurantName,
    site_url: absoluteUrl("/"),
    guest_name: guest,
  };
}
