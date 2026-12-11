"use client";

import { useLocale } from "@/i18n/LocaleProvider";
import type { Locale } from "@/i18n/dictionaries";

export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { locale, setLocale, t } = useLocale();

  function select(next: Locale) {
    if (next === locale) return;
    setLocale(next);
  }

  return (
    <div className="lang-switch" role="group" aria-label={t.lang.label}>
      {(["ro", "en"] as Locale[]).map((code) => (
        <button
          key={code}
          type="button"
          className={`lang-switch__btn${locale === code ? " is-active" : ""}`}
          aria-pressed={locale === code}
          onClick={() => select(code)}
        >
          {compact ? t.lang[code] : t.lang[code]}
        </button>
      ))}
    </div>
  );
}
