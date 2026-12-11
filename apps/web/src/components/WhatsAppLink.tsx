"use client";

import { useLocale } from "@/i18n/LocaleProvider";

export function WhatsAppLink({ phone, label }: { phone: string; label?: string }) {
  const { t } = useLocale();
  const digits = phone.replace(/\D/g, "");
  if (!digits) return null;

  return (
    <a className="whatsapp-link" href={`https://wa.me/${digits}`} target="_blank" rel="noreferrer">
      <span className="whatsapp-link__icon" aria-hidden="true">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12.04 2C6.58 2 2.15 6.36 2.15 11.72c0 2.03.6 3.92 1.64 5.5L2 22l4.95-1.63a10.1 10.1 0 0 0 5.09 1.37h.01c5.46 0 9.89-4.36 9.89-9.72S17.5 2 12.04 2Zm5.77 13.76c-.24.68-1.4 1.24-1.93 1.32-.5.07-1.13.1-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.78-4.16-4.93-4.35-.14-.19-1.18-1.57-1.18-3 0-1.42.74-2.12 1-2.41.26-.29.57-.36.76-.36h.55c.17 0 .4-.07.63.48.24.56.8 1.94.87 2.08.07.14.12.3.02.49-.1.19-.14.3-.28.47-.14.16-.3.36-.42.48-.14.14-.28.29-.12.56.16.28.7 1.15 1.5 1.86 1.03.92 1.9 1.2 2.17 1.34.27.14.43.12.59-.07.16-.19.68-.79.86-1.06.18-.27.36-.22.61-.13.25.09 1.58.75 1.85.88.27.14.45.2.52.31.07.11.07.64-.17 1.32Z" />
        </svg>
      </span>
      <span>{label || t.contact.whatsappCta}</span>
    </a>
  );
}
