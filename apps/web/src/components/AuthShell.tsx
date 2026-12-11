"use client";

import Image from "next/image";
import Link from "next/link";
import { useLocale } from "@/i18n/LocaleProvider";

export function AuthShell({
  mode,
  googleEnabled,
  children,
}: {
  mode: "login" | "register";
  googleEnabled: boolean;
  children: React.ReactNode;
}) {
  const { t } = useLocale();
  const title = mode === "login" ? t.auth.loginTitle : t.auth.registerTitle;
  const lead =
    mode === "login" ? (googleEnabled ? t.auth.loginLeadGoogle : t.auth.loginLead) : t.auth.registerLead;

  return (
    <div className="page">
      <main className="section">
        <div className="section__inner" style={{ maxWidth: "26rem" }}>
          <Link href="/" style={{ display: "flex", justifyContent: "center", marginBottom: "1.75rem" }}>
            <Image
              src="/brand/adakeea-logo.jpg"
              alt="Adakeea Grill"
              width={72}
              height={72}
              className="site-header__logo"
              style={{ width: "4.5rem", height: "4.5rem" }}
              priority
            />
          </Link>
          <h1 className="display section__title" style={{ textAlign: "center" }}>
            {title}
          </h1>
          <p className="section__lead" style={{ textAlign: "center", marginInline: "auto" }}>
            {lead}
          </p>
          <div style={{ marginTop: "2rem" }}>{children}</div>
        </div>
      </main>
    </div>
  );
}
