export const EMAIL_TEMPLATE_KEYS = {
  MENU_CREATED: "MENU_CREATED",
  EVENT_CREATED: "EVENT_CREATED",
} as const;

export type EmailTemplateKey = (typeof EMAIL_TEMPLATE_KEYS)[keyof typeof EMAIL_TEMPLATE_KEYS];

export type EmailPlaceholderMeta = {
  key: string;
  label: string;
};

export const EMAIL_TEMPLATE_META: Record<
  EmailTemplateKey,
  { name: string; shortName: string; placeholders: EmailPlaceholderMeta[]; description: string }
> = {
  MENU_CREATED: {
    name: "Schiță email — meniu nou",
    shortName: "Meniu nou",
    description:
      "Email separat, trimis automat când publici un meniu. Fiecare placeholder se completează din meniul creat.",
    placeholders: [
      { key: "{{menu}}", label: "Bloc HTML cu meniul creat (titlu, dată, feluri, prețuri)" },
      { key: "{{menu_title}}", label: "Titlul meniului creat" },
      { key: "{{menu_date}}", label: "Data meniului (format românesc)" },
      { key: "{{menu_price}}", label: "Prețul meniului complet, dacă e setat" },
      { key: "{{menu_url}}", label: "Link către pagina /menu" },
      { key: "{{restaurant_name}}", label: "Numele restaurantului din setări" },
      { key: "{{site_url}}", label: "Adresa site-ului" },
      { key: "{{guest_name}}", label: "Prenumele destinatarului (gol dacă lipsește)" },
    ],
  },
  EVENT_CREATED: {
    name: "Schiță email — eveniment nou",
    shortName: "Eveniment nou",
    description:
      "Email separat, trimis automat când creezi un eveniment. Fiecare placeholder se completează din evenimentul creat.",
    placeholders: [
      { key: "{{event}}", label: "Bloc HTML cu evenimentul creat (titlu, dată, locație, descriere)" },
      { key: "{{event_title}}", label: "Titlul evenimentului creat" },
      { key: "{{event_when}}", label: "Data și ora începerii" },
      { key: "{{event_location}}", label: "Locația evenimentului (sau adresa restaurantului)" },
      { key: "{{event_description}}", label: "Descrierea evenimentului" },
      { key: "{{event_url}}", label: "Link către pagina /events" },
      { key: "{{restaurant_name}}", label: "Numele restaurantului din setări" },
      { key: "{{site_url}}", label: "Adresa site-ului" },
      { key: "{{guest_name}}", label: "Prenumele destinatarului (gol dacă lipsește)" },
    ],
  },
};

export const DEFAULT_EMAIL_TEMPLATES: Record<
  EmailTemplateKey,
  { name: string; subject: string; htmlBody: string }
> = {
  MENU_CREATED: {
    name: EMAIL_TEMPLATE_META.MENU_CREATED.name,
    subject: "Meniul zilei la {{restaurant_name}}: {{menu_title}}",
    htmlBody: `<div style="font-family:Georgia,serif;color:#12241c;line-height:1.5;max-width:560px;margin:0 auto;">
  <p style="margin:0 0 8px;font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:#3a4f45;">{{restaurant_name}}</p>
  <h1 style="margin:0 0 12px;font-size:28px;line-height:1.15;">Meniul zilei</h1>
  <p style="margin:0 0 20px;color:#3a4f45;">Salut{{guest_name}}, am publicat meniul pentru {{menu_date}}.</p>
  {{menu}}
  <p style="margin:28px 0 0;">
    <a href="{{menu_url}}" style="display:inline-block;background:#143528;color:#fff;text-decoration:none;padding:12px 18px;border-radius:999px;font-weight:700;">Vezi meniul</a>
  </p>
  <p style="margin:24px 0 0;font-size:12px;color:#6a7c70;">{{site_url}}</p>
</div>`,
  },
  EVENT_CREATED: {
    name: EMAIL_TEMPLATE_META.EVENT_CREATED.name,
    subject: "Eveniment nou: {{event_title}} — {{restaurant_name}}",
    htmlBody: `<div style="font-family:Georgia,serif;color:#12241c;line-height:1.5;max-width:560px;margin:0 auto;">
  <p style="margin:0 0 8px;font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:#3a4f45;">{{restaurant_name}}</p>
  <h1 style="margin:0 0 12px;font-size:28px;line-height:1.15;">Eveniment nou</h1>
  <p style="margin:0 0 20px;color:#3a4f45;">Salut{{guest_name}}, te așteptăm la următorul eveniment.</p>
  {{event}}
  <p style="margin:28px 0 0;">
    <a href="{{event_url}}" style="display:inline-block;background:#143528;color:#fff;text-decoration:none;padding:12px 18px;border-radius:999px;font-weight:700;">Vezi evenimentele</a>
  </p>
  <p style="margin:24px 0 0;font-size:12px;color:#6a7c70;">{{site_url}}</p>
</div>`,
  },
};
