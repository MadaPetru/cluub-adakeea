"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useLocale } from "@/i18n/LocaleProvider";

const KEY = "adakeea_cookie_consent";

export function CookieBanner() {
  const { t } = useLocale();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem(KEY)) setVisible(true);
    } catch {
      setVisible(true);
    }
  }, []);

  function save(value: "necessary" | "all") {
    try {
      localStorage.setItem(KEY, value);
    } catch {
      /* ignore */
    }
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div className="cookie-banner">
      <div className="panel cookie-banner__card">
        <p style={{ margin: 0, flex: 1, fontSize: "0.9rem", color: "var(--ink-soft)", lineHeight: 1.5 }}>
          {t.cookies.text}{" "}
          <Link href="/cookies" style={{ fontWeight: 650, color: "var(--brand)", textDecoration: "underline" }}>
            {t.cookies.policy}
          </Link>
          .
        </p>
        <div className="cookie-banner__actions">
          <button type="button" className="btn btn-ghost" style={{ padding: "0.65rem 1rem", fontSize: "0.875rem" }} onClick={() => save("necessary")}>
            {t.cookies.necessary}
          </button>
          <button type="button" className="btn btn-primary" style={{ padding: "0.65rem 1rem", fontSize: "0.875rem" }} onClick={() => save("all")}>
            {t.cookies.acceptAll}
          </button>
        </div>
      </div>
    </div>
  );
}
