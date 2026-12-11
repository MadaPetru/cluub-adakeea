"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useFeatures } from "@/components/FeaturesProvider";
import { useLocale } from "@/i18n/LocaleProvider";
import { ENTITLEMENTS } from "@/lib/rbac";
type Me = {
  username: string;
  name: string;
  role: string;
  entitlements: string[];
} | null;

export function SiteHeader() {
  const { t } = useLocale();
  const { loyaltyQr } = useFeatures();
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<Me>(null);
  const [loaded, setLoaded] = useState(false);

  const links = [
    { href: "/menu", label: t.nav.menu },
    { href: "/events", label: t.nav.events },
    { href: "/contact", label: t.nav.contact },
  ];

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        setUser(d.user ?? null);
        setLoaded(true);
      })
      .catch(() => setLoaded(true));
  }, []);

  const canAdmin = !!user?.entitlements?.includes(ENTITLEMENTS.ADMIN_PANEL);

  async function logout() {
    const { createClient } = await import("@/lib/supabase/client");
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.href = "/";
  }

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link href="/" className="site-header__brand" onClick={() => setOpen(false)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/icon-192.png"
            alt="Adakeea Grill"
            width={44}
            height={44}
            className="site-header__logo"
            decoding="async"
          />
          <span className="site-header__name">
            Adakeea
            <span className="site-header__tag">Grill</span>
          </span>
        </Link>

        <nav className="site-header__nav" aria-label="Principal">
          {links.map((l) => (
            <Link key={l.href} href={l.href}>
              {l.label}
            </Link>
          ))}
          {canAdmin ? <Link href="/admin">{t.nav.admin}</Link> : null}
        </nav>

        <div className="site-header__end">
          <div className="site-header__lang">
            <LanguageSwitcher compact />
          </div>
          <div className="site-header__actions">
            {loyaltyQr ? (
              <Link href="/club" className="btn btn-accent" style={{ padding: "0.55rem 1rem", fontSize: "0.875rem" }}>
                {t.nav.loyalty}
              </Link>
            ) : null}
            {loaded && user ? (
              <button type="button" className="btn btn-ghost" style={{ padding: "0.55rem 1rem", fontSize: "0.875rem" }} onClick={logout}>
                {t.nav.logout}
              </button>
            ) : loaded ? (
              <Link href="/login" className="btn btn-ghost" style={{ padding: "0.55rem 1rem", fontSize: "0.875rem" }}>
                {t.nav.login}
              </Link>
            ) : null}
          </div>
          <button
            type="button"
            className="btn btn-ghost site-header__toggle"
            style={{ padding: "0.55rem 0.9rem", fontSize: "0.875rem" }}
            aria-expanded={open}
            aria-controls="site-header-drawer"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? t.nav.closeMenu : t.nav.menuToggle}
          </button>
        </div>
      </div>

      {open ? (
        <div id="site-header-drawer" className="panel site-header__drawer">
          {links.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)}>
              {l.label}
            </Link>
          ))}
          {canAdmin ? (
            <Link href="/admin" onClick={() => setOpen(false)}>
              {t.nav.admin}
            </Link>
          ) : null}
          {loyaltyQr ? (
            <Link href="/club" className="btn btn-accent" style={{ textAlign: "center", marginTop: "0.35rem" }} onClick={() => setOpen(false)}>
              {t.nav.loyaltyFull}
            </Link>
          ) : null}
          {user ? (
            <button type="button" className="btn btn-ghost" style={{ width: "100%", marginTop: "0.25rem" }} onClick={logout}>
              {t.nav.logout} ({user.username || user.name})
            </button>
          ) : (
            <Link href="/login" className="btn btn-ghost" style={{ textAlign: "center", marginTop: "0.25rem" }} onClick={() => setOpen(false)}>
              {t.nav.loginRegister}
            </Link>
          )}
        </div>
      ) : null}
    </header>
  );
}
