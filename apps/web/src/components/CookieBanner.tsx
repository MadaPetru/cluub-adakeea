"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const KEY = "adakeea_cookie_consent";

export function CookieBanner() {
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
    <div className="fixed inset-x-0 bottom-0 z-50 p-4">
      <div className="panel mx-auto flex max-w-3xl flex-col gap-4 rounded-2xl p-5 shadow-2xl sm:flex-row sm:items-center">
        <p className="flex-1 text-sm text-[var(--ink-soft)]">
          Folosim cookie-uri necesare pentru autentificare și, opțional, pentru îmbunătățirea
          experienței. Detalii în{" "}
          <Link href="/cookies" className="font-semibold text-[var(--brand)] underline">
            Politica de cookie-uri
          </Link>
          .
        </p>
        <div className="flex shrink-0 flex-wrap gap-2">
          <button type="button" className="btn btn-ghost px-4 py-2 text-sm" onClick={() => save("necessary")}>
            Doar necesare
          </button>
          <button type="button" className="btn btn-primary px-4 py-2 text-sm" onClick={() => save("all")}>
            Accept toate
          </button>
        </div>
      </div>
    </div>
  );
}
