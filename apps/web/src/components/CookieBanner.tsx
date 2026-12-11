"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useLocale } from "@/i18n/LocaleProvider";

export const COOKIE_CONSENT_KEY = "adakeea_cookie_consent";

export function CookieBanner() {
  const { t } = useLocale();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Defer until after first paint so the banner cannot become LCP.
    const show = () => {
      try {
        if (!localStorage.getItem(COOKIE_CONSENT_KEY)) setVisible(true);
      } catch {
        setVisible(true);
      }
    };
    const timer = window.setTimeout(show, 2500);
    return () => window.clearTimeout(timer);
  }, []);

  function save(value: "necessary" | "all") {
    try {
      localStorage.setItem(COOKIE_CONSENT_KEY, value);
    } catch {
      /* ignore */
    }
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div className="cookie-banner" role="dialog" aria-label={t.cookies.policy}>
      <div className="panel cookie-banner__card">
        <p className="cookie-banner__text">
          {t.cookies.text}{" "}
          <Link href="/cookies" className="cookie-banner__link">
            {t.cookies.policy}
          </Link>
          .
        </p>
        <div className="cookie-banner__actions">
          <button type="button" className="btn btn-ghost cookie-banner__btn" onClick={() => save("necessary")}>
            {t.cookies.necessary}
          </button>
          <button type="button" className="btn btn-primary cookie-banner__btn" onClick={() => save("all")}>
            {t.cookies.acceptAll}
          </button>
        </div>
      </div>
    </div>
  );
}
